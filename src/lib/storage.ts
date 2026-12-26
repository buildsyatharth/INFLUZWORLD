/**
 * Supabase Storage & Realtime helper template for video deliverables and thumbnails.
 *
 * Setup steps when connecting Supabase:
 * 1. Create private bucket `deliverables` and public-read bucket `thumbnails`.
 * 2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel/env.
 * 3. Install `@supabase/supabase-js` and pass a client into your upload handler
 *    using the validation and path builders exported below.
 */

export type AssetKind = "video_deliverable" | "thumbnail";

export type AssetPolicy = {
  bucket: string;
  maxBytes: number;
  allowedMimeTypes: readonly string[];
  allowedExtensions: readonly string[];
};

export const STORAGE_POLICIES: Record<AssetKind, AssetPolicy> = {
  video_deliverable: {
    bucket: "deliverables",
    maxBytes: 250 * 1024 * 1024,
    allowedMimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
    allowedExtensions: [".mp4", ".mov", ".webm"],
  },
  thumbnail: {
    bucket: "thumbnails",
    maxBytes: 10 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
  },
} as const;

export type AssetDescriptor = {
  name: string;
  type: string;
  size: number;
};

export type AssetValidationResult =
  | { ok: true; sanitizedName: string; policy: AssetPolicy }
  | { ok: false; error: string };

/**
 * Strips path traversal segments and unsafe characters from uploaded file names.
 */
export function sanitizeFileName(rawName: string): string {
  const base = rawName.split(/[/\\]/).pop() ?? "file";
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned.length > 0 ? cleaned.slice(0, 120) : "asset";
}

function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : "";
}

/**
 * Validates file size, MIME type, and extension against the target asset policy.
 */
export function validateAssetFile(
  file: AssetDescriptor,
  kind: AssetKind
): AssetValidationResult {
  const policy = STORAGE_POLICIES[kind];
  if (file.size <= 0) {
    return { ok: false, error: "File appears to be empty." };
  }
  if (file.size > policy.maxBytes) {
    const maxMb = Math.round(policy.maxBytes / (1024 * 1024));
    return { ok: false, error: `File exceeds the ${maxMb} MB limit for ${kind}.` };
  }

  const sanitizedName = sanitizeFileName(file.name);
  const ext = getExtension(sanitizedName);

  if (!policy.allowedMimeTypes.includes(file.type)) {
    return {
      ok: false,
      error: `Unsupported MIME type "${file.type || "unknown"}". Allowed: ${policy.allowedMimeTypes.join(", ")}.`,
    };
  }
  if (!policy.allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: `Unsupported file extension "${ext || "none"}". Allowed: ${policy.allowedExtensions.join(", ")}.`,
    };
  }

  return { ok: true, sanitizedName, policy };
}

/**
 * Builds a deterministic, collision-resistant Supabase Storage object key scoped by assignment.
 */
export function buildStorageObjectPath(params: {
  assignmentId: string;
  uploaderId: string;
  fileName: string;
  timestampMs?: number;
}): string {
  const ts = params.timestampMs ?? Date.now();
  const safeAssignment = sanitizeFileName(params.assignmentId);
  const safeUploader = sanitizeFileName(params.uploaderId);
  const safeFile = sanitizeFileName(params.fileName);
  return `assignments/${safeAssignment}/${safeUploader}/${ts}-${safeFile}`;
}

/**
 * Canonical Supabase Realtime channel names for live brief & escrow updates.
 */
export const realtimeChannels = {
  assignment: (assignmentId: string) =>
    `assignment:${sanitizeFileName(assignmentId)}`,
  escrow: (assignmentId: string) =>
    `escrow:${sanitizeFileName(assignmentId)}`,
  deliverables: (assignmentId: string) =>
    `deliverables:${sanitizeFileName(assignmentId)}`,
} as const;

/**
 * Reads Supabase Storage configuration from environment variables when available.
 */
export function getSupabaseStorageConfig(): {
  url: string;
  anonKey: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}
