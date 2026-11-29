import { getAdmin } from "@/lib/admin-auth";
import { getMessageFile } from "@/lib/admin-messages";
import { cloudinaryReady, downloadUrl } from "@/lib/cloudinary";

/**
 * Downloads a client's attachment: signed-in team members only. Sends the
 * browser to a signed Cloudinary link that expires after a few minutes, so a
 * copied link stops working.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return new Response("Not signed in.", { status: 401 });
  if (!cloudinaryReady) return new Response("File storage is not configured.", { status: 503 });

  const { id } = await params;
  const file = await getMessageFile(id);
  if (!file) return new Response("File not found.", { status: 404 });

  const url = downloadUrl({ publicId: file.public_id, resourceType: file.resource_type, format: file.format });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
}
