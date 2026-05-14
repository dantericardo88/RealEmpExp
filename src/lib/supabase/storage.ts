import { createClient } from "@/lib/supabase/client";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp"]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function uploadSupportAttachment(
  file: File,
  userId: string,
  ticketId: string
): Promise<{ url: string } | { error: string }> {
  // Server-side validation: MIME type, extension, and size.
  // The browser accept= attribute is advisory only — these checks are the real gate.
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { error: "Only JPEG, PNG, GIF, and WebP images are allowed." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { error: "Invalid file extension." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { error: "File exceeds the 10 MB size limit." };
  }

  const supabase = createClient();
  const safeFileName = `${userId}/${ticketId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("support-attachments")
    .upload(safeFileName, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) return { error: error.message };

  // Private bucket — use signed URLs so attachments are not publicly guessable.
  const { data: signedData, error: signedError } = await supabase.storage
    .from("support-attachments")
    .createSignedUrl(safeFileName, 3600);

  if (signedError || !signedData?.signedUrl) {
    return { error: signedError?.message ?? "Failed to generate URL" };
  }

  return { url: signedData.signedUrl };
}
