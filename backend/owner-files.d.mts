export const MAX_OWNER_FILE_BYTES: number;
export const MAX_OWNER_IMAGE_ANALYSIS_BYTES: number;

export type OwnerUploadInput = {
  name?: unknown;
  type?: unknown;
  size?: unknown;
};

export type OwnerUploadResult =
  | { ok: true; name: string; contentType: string; size: number }
  | { ok: false; error: string };

export function normalizeOwnerUpload(input?: OwnerUploadInput): OwnerUploadResult;
export function ownerFileObjectKey(id: string): string;
export function isAnalyzableOwnerImage(input?: {
  contentType?: string;
  size?: number;
}): boolean;
