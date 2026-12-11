import { exec, query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureGallerySchema } from "@/lib/server/schema";
import { resolveTree, treePeople } from "@/lib/server/tree-access";
import { GALLERY_VISIBILITIES, PURPOSES, type GalleryVisibility } from "@/lib/server/gallery";
import { uploadFile, savePrivateFile, MAX_UPLOAD_BYTES, DOC_TYPES } from "@/lib/server/storage";

/**
 * Add a photo. multipart: title, description, purpose, photo, visibility (family|selected|universal), member_ids (JSON)
 * 'universal' photos are stored publicly (they appear on the landing page); the rest are kept private
 * and are only served through the authenticated image route.
 */
export const POST = protect(async (req, user) => {
  await ensureGallerySchema();
  const uid = user.userId as number;
  const form = await req.formData();
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const purpose = String(form.get("purpose") ?? "");
  const visibility = String(form.get("visibility") ?? "family") as GalleryVisibility;
  const file = form.get("photo");
  let memberIds: number[] = [];
  try {
    memberIds = JSON.parse(String(form.get("member_ids") ?? "[]")).map(Number).filter(Boolean);
  } catch {
    return json({ message: "member_ids is invalid" }, 400);
  }

  if (!PURPOSES.includes(purpose)) return json({ message: `purpose must be one of: ${PURPOSES.join(", ")}` }, 400);
  if (!GALLERY_VISIBILITIES.includes(visibility)) return json({ message: "Invalid visibility" }, 400);
  if (!(file instanceof File) || file.size === 0) return json({ message: "Image is required" }, 400);
  if (file.size > MAX_UPLOAD_BYTES) return json({ message: "Image exceeds 5 MB" }, 400);
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (ext === "pdf" || !DOC_TYPES[ext] || !file.type.startsWith("image/"))
    return json({ message: "Only JPG, PNG or WEBP images are allowed" }, 400);

  const users = await query("SELECT id FROM users WHERE id = ?", [uid]);
  if (!users.length) return json({ message: "Invalid user" }, 400);

  const access = await resolveTree(uid);
  if (visibility !== "universal" && !access)
    return json({ message: "Join or create a family tree first to share photos with family" }, 400);

  let allowed: number[] = [];
  if (visibility === "selected") {
    const people = (await treePeople(access!)).map((p) => p.id);
    const wanted = [...new Set(memberIds)].filter((i) => i !== uid);
    allowed = wanted.filter((i) => people.includes(i));
    if (allowed.length !== wanted.length) return json({ message: "Some selected people are not in your family" }, 400);
    if (allowed.length === 0) return json({ message: "Choose at least one member" }, 400);
  }

  const stored = visibility === "universal" ? await uploadFile(file, "gallery") : await savePrivateFile(file);
  const result = await exec(
    "INSERT INTO gallery (user_id, tree_id, title, description, photo, purpose, visibility, moderation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    // universal photos go public only after the main admin approves them
    [uid, access?.treeId ?? null, title, description, stored, purpose, visibility, visibility === "universal" ? "pending" : "approved"],
  );
  for (const m of allowed)
    await exec("INSERT IGNORE INTO gallery_access (gallery_id, user_id) VALUES (?, ?)", [result.insertId, m]);
  return json({
    message: visibility === "universal" ? "Photo submitted — it will appear publicly after admin approval" : "Gallery added successfully",
    id: result.insertId,
    moderation: visibility === "universal" ? "pending" : "approved",
  });
});
