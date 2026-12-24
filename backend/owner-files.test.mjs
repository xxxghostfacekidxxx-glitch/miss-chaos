import test from "node:test";
import assert from "node:assert/strict";
import { MAX_OWNER_FILE_BYTES, MAX_OWNER_IMAGE_ANALYSIS_BYTES, normalizeOwnerUpload, ownerFileObjectKey, isAnalyzableOwnerImage } from "./owner-files.mjs";

test("accepts supported private document and image types", () => {
  for (const type of ["application/pdf", "text/plain", "text/markdown", "text/csv", "application/json", "image/jpeg", "image/png", "image/webp", "image/gif"]) {
    assert.equal(normalizeOwnerUpload({ name: "notes.txt", type, size: 10 }).ok, true, type);
  }
});

test("rejects empty, oversized, and unsupported files", () => {
  assert.equal(normalizeOwnerUpload({ name: "empty.txt", type: "text/plain", size: 0 }).ok, false);
  assert.equal(normalizeOwnerUpload({ name: "large.pdf", type: "application/pdf", size: MAX_OWNER_FILE_BYTES + 1 }).ok, false);
  assert.equal(normalizeOwnerUpload({ name: "page.html", type: "text/html", size: 10 }).ok, false);
  assert.equal(normalizeOwnerUpload({ name: "script.js", type: "application/javascript", size: 10 }).ok, false);
});

test("normalizes filenames and strips path/control characters", () => {
  const result = normalizeOwnerUpload({ name: "../../private\\notes?.txt", type: "text/plain", size: 10 });
  assert.equal(result.ok, true);
  assert.equal(result.name.includes("/"), false);
  assert.equal(result.name.includes("\\"), false);
  assert.doesNotMatch(result.name, /[?]/);
});

test("object keys are owner scoped and require UUID identifiers", () => {
  assert.equal(ownerFileObjectKey("123e4567-e89b-12d3-a456-426614174000"), "owner-files/123e4567-e89b-12d3-a456-426614174000");
  assert.throws(() => ownerFileObjectKey("../private"));
});

test("image analysis accepts only supported image MIME types under its smaller limit", () => {
  for (const contentType of ["image/jpeg", "image/png", "image/webp", "image/gif"]) {
    assert.equal(isAnalyzableOwnerImage({ contentType, size: 1024 }), true);
  }
  assert.equal(isAnalyzableOwnerImage({ contentType: "application/pdf", size: 1024 }), false);
  assert.equal(isAnalyzableOwnerImage({ contentType: "image/png", size: MAX_OWNER_IMAGE_ANALYSIS_BYTES + 1 }), false);
  assert.equal(isAnalyzableOwnerImage({ contentType: "image/png", size: 0 }), false);
});
