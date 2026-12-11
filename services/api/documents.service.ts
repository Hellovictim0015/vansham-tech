import { apiClient } from "@/lib/api/client";

export type DocVisibility = "public" | "selected" | "private";

export interface DocumentItem {
  id: number;
  title: string;
  description: string | null;
  visibility: DocVisibility;
  file_name: string | null;
  created_at: string;
  uploader_name: string;
  /** mine | public (family-wide) | selected (picked for me) | shared (private, needs password) */
  relation: "mine" | "public" | "selected" | "shared";
  needs_password: boolean;
  access_user_ids?: number[];
}

export interface DocPerson {
  id: number;
  name: string;
  role: "owner" | "member";
}

export interface AccessInput {
  visibility: DocVisibility;
  password?: string;
  member_ids: number[];
}

export const documentsService = {
  list: async (): Promise<DocumentItem[]> =>
    (await apiClient.get<{ data: DocumentItem[] }>("/documents")).data.data,

  people: async (): Promise<{ hasTree: boolean; people: DocPerson[] }> =>
    (await apiClient.get("/documents/people")).data,

  upload: async (d: AccessInput & { title: string; description: string; file: File }) => {
    const f = new FormData();
    f.append("title", d.title);
    f.append("description", d.description);
    f.append("visibility", d.visibility);
    f.append("password", d.password ?? "");
    f.append("member_ids", JSON.stringify(d.member_ids));
    f.append("file", d.file);
    return (await apiClient.post("/documents", f, { headers: { "Content-Type": "multipart/form-data" } })).data;
  },

  updateAccess: async (id: number, d: AccessInput) =>
    (await apiClient.patch(`/documents/${id}`, d)).data,

  remove: async (id: number) => (await apiClient.delete(`/documents/${id}`)).data,

  /** Fetches the file (with the password for shared-private docs) and returns it as a blob. */
  open: async (id: number, password?: string): Promise<Blob> =>
    (await apiClient.post(`/documents/${id}/file`, { password }, { responseType: "blob" })).data,
};
