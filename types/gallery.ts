export type GalleryVisibility = "family" | "selected" | "universal";

export interface GalleryItem {
  id: number;
  title: string;
  description: string;
  purpose: string;
  /** public url (universal / old photos); null for private files → use <AuthImage id> */
  photo: string | null;
  needs_auth_image?: boolean;
  visibility: GalleryVisibility;
  /** mine | family | selected | universal */
  relation: "mine" | "family" | "selected" | "universal";
  uploader_name: string;
  /** universal photos: approved | pending (waiting for admin) | removed */
  moderation?: "approved" | "pending" | "removed";
  moderation_note?: string | null;
  access_user_ids?: number[];
  created_at: string;
}

export interface UploadMemoryRequest {
  title: string;
  description: string;
  purpose: string;
  photo: File;
  visibility: GalleryVisibility;
  member_ids: number[];
}
