import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

/** Files are stored in <project root>/uploads (not in /public) and served via /api/uploads/... */
export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function uploadFile(file: File, folder: string) {
  const ext = (file.name.split(".").pop() || "bin").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const name = `${crypto.randomUUID()}.${ext || "bin"}`;
  const dir = path.join(UPLOAD_ROOT, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${folder}/${name}`;
}

/**
 * Private documents live OUTSIDE the public /api/uploads route: they can only be read through
 * the authenticated documents API, which checks visibility / password first.
 */
export const PRIVATE_ROOT = path.join(process.cwd(), "private-uploads");
export const DOC_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function savePrivateFile(file: File) {
  const ext = (file.name.split(".").pop() || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const name = `${crypto.randomUUID()}.${ext}`;
  await fs.mkdir(PRIVATE_ROOT, { recursive: true });
  await fs.writeFile(path.join(PRIVATE_ROOT, name), Buffer.from(await file.arrayBuffer()));
  return `private:${name}`;
}

/** Reads a stored document: "private:<name>" (new) or a legacy "/api/uploads/..." url. */
export async function readStoredDocument(fileUrl: string) {
  let abs: string;
  if (fileUrl.startsWith("private:")) abs = path.resolve(PRIVATE_ROOT, fileUrl.slice(8));
  else abs = path.resolve(UPLOAD_ROOT, fileUrl.replace(/^\/api\/uploads\//, ""));
  const root = fileUrl.startsWith("private:") ? PRIVATE_ROOT : UPLOAD_ROOT;
  if (!abs.startsWith(root + path.sep)) throw new Error("bad path");
  const ext = path.extname(abs).slice(1).toLowerCase();
  return { data: await fs.readFile(abs), type: DOC_TYPES[ext] || "application/octet-stream" };
}

export async function deleteStoredDocument(fileUrl: string) {
  if (!fileUrl.startsWith("private:")) return;
  const abs = path.resolve(PRIVATE_ROOT, fileUrl.slice(8));
  if (abs.startsWith(PRIVATE_ROOT + path.sep)) await fs.rm(abs, { force: true });
}
