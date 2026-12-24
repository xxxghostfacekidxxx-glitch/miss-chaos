export const MAX_OWNER_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_OWNER_IMAGE_ANALYSIS_BYTES = 4 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/json",
  "text/plain",
  "text/markdown",
  "text/csv",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function normalizeOwnerUpload({ name, type, size } = {}) {
  if (typeof name !== "string" || !name.trim()) {
    return { ok: false, error: "Choose a file with a name." };
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_OWNER_FILE_BYTES) {
    return { ok: false, error: "Files must be between 1 byte and 10 MB." };
  }
  const contentType = typeof type === "string" ? type.toLowerCase().split(";")[0].trim() : "";
  if (!ALLOWED_TYPES.has(contentType)) {
    return { ok: false, error: "This file type is not supported. Use PDF, text, CSV, JSON, JPEG, PNG, WebP or GIF." };
  }
  const cleanName = name.normalize("NFKC").replace(/[^A-Za-z0-9._ -]/g, "_").trim().slice(0, 120);
  if (!cleanName || cleanName === "." || cleanName === "..") {
    return { ok: false, error: "The file name is not valid." };
  }
  return { ok: true, name: cleanName, contentType, size };
}

export function ownerFileObjectKey(id) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) {
    throw new TypeError("Invalid owner file identifier.");
  }
  return "owner-files/" + id;
}

export function isAnalyzableOwnerImage({ contentType, size } = {}) {
  return ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(contentType)
    && Number.isSafeInteger(size)
    && size > 0
    && size <= MAX_OWNER_IMAGE_ANALYSIS_BYTES;
}
