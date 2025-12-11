import { put } from "@vercel/blob";

export async function uploadPDF(file: File, projectId: string): Promise<string> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  
  if (!token) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set");
  }

  const filename = `${Date.now()}-${file.name}`;
  const path = `projects/${projectId}/bid-sets/${filename}`;

  const blob = await put(path, file, {
    access: "public",
    contentType: file.type,
    token,
  });

  return blob.url;
}

export function getPDFUrl(blobKey: string): string {
  // Vercel Blob URLs are already public URLs
  return blobKey;
}

