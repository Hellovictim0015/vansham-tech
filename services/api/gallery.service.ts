import { apiClient } from "@/lib/api/client";
import { GalleryItem } from "@/types/gallery";

export const galleryService = {
  uploadMemory: async (data: {
    title: string;
    description: string;
    purpose: string;
    photo: File;
    visibility: string;
    member_ids: number[];
  }): Promise<GalleryItem> => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("purpose", data.purpose);
    formData.append("photo", data.photo);
    formData.append("visibility", data.visibility);
    formData.append("member_ids", JSON.stringify(data.member_ids));
    const response = await apiClient.post<any>("/gallery", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  getGallery: async (): Promise<GalleryItem[]> => {
    const response = await apiClient.get<any>("/gallery/my");
    return response.data.data || response.data;
  },

  updateAccess: async (id: number, data: { visibility: string; member_ids: number[] }) =>
    (await apiClient.patch(`/gallery/${id}`, data)).data,

  remove: async (id: number) => (await apiClient.delete(`/gallery/${id}`)).data,

  /** Private photos need the auth header, so they are fetched as a blob. */
  imageBlob: async (id: number): Promise<Blob> =>
    (await apiClient.get(`/gallery/${id}/image`, { responseType: "blob" })).data,
};
