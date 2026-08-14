import { z } from "zod";
import { infrai } from "./infrai_storage.js";

export const uploadRequestSchema = z.object({
  creatorId: z.string().regex(/^[a-z0-9_-]{3,40}$/),
  assetId: z.string().uuid(),
  filename: z.string().min(1).max(120),
  contentType: z.enum(["application/pdf", "audio/mpeg", "video/mp4"]),
  bytes: z.number().int().positive().max(250_000_000),
  audience: z.enum(["customers", "subscribers"]),
});

export type UploadRequest = z.infer<typeof uploadRequestSchema>;

export type UploadTicket = {
  assetId: string;
  objectKey: string;
  upload: { url: string; method: "PUT"; contentType: string };
  processingState: "awaiting_upload";
  deliveryAudience: UploadRequest["audience"];
};

const extensionByType: Record<UploadRequest["contentType"], string> = {
  "application/pdf": "pdf",
  "audio/mpeg": "mp3",
  "video/mp4": "mp4",
};

export function assetObjectKey(input: UploadRequest): string {
  const extension = extensionByType[input.contentType];
  return `creators/${input.creatorId}/assets/${input.assetId}.${extension}`;
}

export async function mintUploadTicket(
  bucket: string,
  input: UploadRequest,
): Promise<UploadTicket> {
  const objectKey = assetObjectKey(input);
  const signed = await infrai.storage.object.presign(bucket, objectKey, {
    op: "put",
    expires_seconds: 600,
    content_type: input.contentType,
    max_bytes: input.bytes,
    idempotency_key: `asset-upload-${input.assetId}`,
  });

  return {
    assetId: input.assetId,
    objectKey,
    upload: { url: signed.url, method: "PUT", contentType: input.contentType },
    processingState: "awaiting_upload",
    deliveryAudience: input.audience,
  };
}
