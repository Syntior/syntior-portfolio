import "server-only";
import { v2 as cloudinary } from "cloudinary";

/*
 * File storage for client attachments (consultation form) on Cloudinary.
 *
 * Configuration: CLOUDINARY_URL ("cloudinary://<key>:<secret>@<cloud name>",
 * copied from the Cloudinary dashboard). Without it, attachments are not
 * stored anywhere except the notification email, as before.
 *
 * Files are uploaded as "authenticated" assets: they have no public link.
 * The admin panel hands out signed download links that expire after a few
 * minutes (see downloadUrl), because clients may send confidential files.
 */

export const cloudinaryReady = Boolean(process.env.CLOUDINARY_URL);
if (cloudinaryReady) cloudinary.config({ secure: true });

/** Inside the existing "Syntior" folder in the Cloudinary Media Library (names are case-sensitive). */
const FOLDER = "Syntior/client-files";
const DOWNLOAD_LINK_SECONDS = 5 * 60;

export type StoredFile = {
  originalName: string;
  bytes: number;
  publicId: string;
  resourceType: string;
  format: string;
};

/** Uploads one file privately. Throws if Cloudinary rejects it. */
export function uploadPrivateFile(file: { filename: string; content: Buffer }): Promise<StoredFile> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto", // images and PDFs as "image", documents as "raw"
        type: "authenticated",
        folder: FOLDER,
        use_filename: false,
        unique_filename: true,
        filename_override: file.filename,
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Cloudinary returned no result."));
        resolve({
          originalName: file.filename,
          bytes: result.bytes,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format ?? "",
        });
      },
    );
    stream.end(file.content);
  });
}

/**
 * A signed link to the file that stops working after a few minutes. By default
 * the browser downloads it; with `view: true` it opens in the browser instead
 * (only useful for the types in `viewableInBrowser`).
 */
export function downloadUrl(
  file: { publicId: string; resourceType: string; format: string },
  { view = false }: { view?: boolean } = {},
) {
  return cloudinary.utils.private_download_url(file.publicId, file.format, {
    resource_type: file.resourceType as "image" | "raw" | "video",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + DOWNLOAD_LINK_SECONDS,
    attachment: !view,
  });
}

/** File types every modern browser can show on its own (PDF viewer, images, plain text). */
const VIEWABLE_EXTENSIONS = new Set(["pdf", "png", "jpg", "jpeg", "gif", "webp", "avif", "txt"]);

/** Whether a "View" button makes sense for this file name. Word, Excel and zips only download. */
export function viewableInBrowser(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  return VIEWABLE_EXTENSIONS.has(extension);
}

/** Deletes files from Cloudinary (e.g. when old messages are cleaned up). */
export async function deletePrivateFiles(files: { publicId: string; resourceType: string }[]) {
  if (!cloudinaryReady || files.length === 0) return;
  const byType = new Map<string, string[]>();
  for (const file of files) {
    byType.set(file.resourceType, [...(byType.get(file.resourceType) ?? []), file.publicId]);
  }
  for (const [resourceType, ids] of byType) {
    // The Admin API deletes up to 100 at a time.
    for (let i = 0; i < ids.length; i += 100) {
      await cloudinary.api.delete_resources(ids.slice(i, i + 100), {
        resource_type: resourceType as "image" | "raw" | "video",
        type: "authenticated",
      });
    }
  }
}

export type CloudinaryUsage = {
  plan: string;
  /** Monthly credits used and allowed. On Cloudinary, 1 credit = 1 GB stored, 1 GB delivered or 1,000 transformations. */
  creditsUsed: number;
  creditsLimit: number;
  /** Everything stored in the whole Cloudinary account (all folders), in bytes. */
  storageBytes: number;
  /** Largest single document or image Cloudinary accepts on this plan. */
  maxFileBytes: number;
  /** Cloudinary refreshes these numbers about once a day. */
  lastUpdated: string;
};

/** Plan usage from Cloudinary's Admin API, or null if it is not configured or the call fails. */
export async function cloudinaryUsage(): Promise<CloudinaryUsage | null> {
  if (!cloudinaryReady) return null;
  try {
    const usage = await cloudinary.api.usage();
    return {
      plan: String(usage.plan ?? ""),
      creditsUsed: Number(usage.credits?.usage ?? 0),
      creditsLimit: Number(usage.credits?.limit ?? 0),
      storageBytes: Number(usage.storage?.usage ?? 0),
      maxFileBytes: Number(usage.media_limits?.raw_max_size_bytes ?? 0),
      lastUpdated: String(usage.last_updated ?? ""),
    };
  } catch (error) {
    console.error("[cloudinary] Could not read usage:", error);
    return null;
  }
}
