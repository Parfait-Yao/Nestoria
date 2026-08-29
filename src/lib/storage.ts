import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

/**
 * Local-disk storage under public/uploads — zero-config for local dev and
 * demos. Swapping to S3/Cloudinary later means changing this one module
 * (write to the bucket, return its URL) — nothing above it needs to change.
 * Non-goal here: cloud storage, image resizing/optimization.
 */
const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function safeExt(filename: string): string {
  const ext = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, "");
  return ext.length > 1 && ext.length <= 10 ? ext : "";
}

export async function saveUploadedFile(file: File, subdir: string): Promise<string> {
  if (file.size === 0) throw new Error("Fichier vide.");
  if (file.size > MAX_FILE_BYTES) throw new Error("Fichier trop volumineux (max 8 Mo).");

  const dir = path.join(UPLOAD_ROOT, subdir);
  await mkdir(dir, { recursive: true });

  const filename = `${randomUUID()}${safeExt(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/${subdir}/${filename}`;
}

export async function saveUploadedFiles(files: File[], subdir: string): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    urls.push(await saveUploadedFile(file, subdir));
  }
  return urls;
}
