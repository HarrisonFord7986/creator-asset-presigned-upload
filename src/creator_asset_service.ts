import { createServer } from "node:http";
import { ZodError } from "zod";
import { InfraiError, infrai } from "./infrai_storage.js";
import { mintUploadTicket, uploadRequestSchema } from "./upload_intake.js";

const bucket = process.env.CREATOR_ASSET_BUCKET ?? "creator-commerce-assets";
const port = Number(process.env.PORT ?? 3000);

function send(response: import("node:http").ServerResponse, status: number, value: unknown) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(value));
}

async function readJson(request: import("node:http").IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const server = createServer(async (request, response) => {
  if (request.method !== "POST" || request.url !== "/asset-uploads") {
    send(response, 404, { error: "route_not_found" });
    return;
  }

  try {
    const input = uploadRequestSchema.parse(await readJson(request));
    send(response, 201, await mintUploadTicket(bucket, input));
  } catch (error) {
    if (error instanceof ZodError || error instanceof SyntaxError) {
      send(response, 400, { error: "invalid_upload_request" });
      return;
    }
    if (error instanceof InfraiError) {
      const status = error.status >= 400 && error.status < 500 ? error.status : 502;
      send(response, status, { error: error.code, message: error.message });
      return;
    }
    send(response, 500, { error: "service_error" });
  }
});

server.listen(port, () => {
  console.log(`Creator asset intake listening on http://localhost:${port}`);
});
