import { assetObjectKey, uploadRequestSchema } from "../src/upload_intake.js";

const input = uploadRequestSchema.parse({
  creatorId: "studio_42",
  assetId: "8eec2704-8df5-4a15-9f71-1f90e9eb4a79",
  filename: "member-field-notes.pdf",
  contentType: "application/pdf",
  bytes: 840000,
  audience: "subscribers",
});

console.log({
  input,
  objectKey: assetObjectKey(input),
  nextState: "awaiting_upload",
});
