import assert from "node:assert/strict";
import test from "node:test";
import { assetObjectKey, uploadRequestSchema } from "../src/upload_intake.js";

test("subscriber PDF is isolated under its creator and normalized by media type", () => {
  const request = uploadRequestSchema.parse({
    creatorId: "maker_17",
    assetId: "80e2c7f6-f50d-43d4-b433-23c33b711f65",
    filename: "launch-notes.exe",
    contentType: "application/pdf",
    bytes: 12000,
    audience: "subscribers",
  });

  assert.equal(
    assetObjectKey(request),
    "creators/maker_17/assets/80e2c7f6-f50d-43d4-b433-23c33b711f65.pdf",
  );
});

test("oversized creator media is rejected before signing", () => {
  const result = uploadRequestSchema.safeParse({
    creatorId: "maker_17",
    assetId: "80e2c7f6-f50d-43d4-b433-23c33b711f65",
    filename: "course.mp4",
    contentType: "video/mp4",
    bytes: 250_000_001,
    audience: "customers",
  });

  assert.equal(result.success, false);
});
