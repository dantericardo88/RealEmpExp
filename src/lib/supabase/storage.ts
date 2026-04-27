import { createClient } from "@/lib/supabase/client";

export async function uploadSupportAttachment(
  file: File,
  userId: string,
  ticketId: string
): Promise<{ url: string } | { error: string }> {
  const supabase = createClient();

  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${userId}/${ticketId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("support-attachments")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) return { error: error.message };

  // Private bucket — use signed URLs for access
  const { data: signedData, error: signedError } = await supabase.storage
    .from("support-attachments")
    .createSignedUrl(fileName, 3600);

  if (signedError || !signedData?.signedUrl) {
    return { error: signedError?.message ?? "Failed to generate URL" };
  }

  return { url: signedData.signedUrl };
}
