import { apiClient } from "@/lib/api/client";

// Types
export interface KulRatna {
  id: number;
  tree_id: number;
  member_id: number;
  title: string;
  description: string;
  created_at: string;
  full_name: string;
  // approval workflow
  created_by?: number | null;
  created_by_name?: string | null;
  status: "approved" | "pending" | "rejected";
  pending_action?: "update" | "delete" | null;
  pending_member_id?: number | null;
  pending_member_name?: string | null;
  pending_title?: string | null;
  pending_description?: string | null;
  review_note?: string | null;
  is_owner: boolean;
  mine: boolean;
  can_modify: boolean;
}

export interface UpdateKulRatnaRequest {
  id: number;
  member_id: number;
  title: string;
  description: string;
}

export interface KulRatnaActionResponse {
  message: string;
  status?: string;
  deleted?: boolean;
  pending_action?: string;
}

export interface AddKulRatnaRequest {
  member_id: number;
  title: string;
  description: string;
}

export interface AddKulRatnaResponse {
  message: string;
  id: number;
  status?: string;
}

export interface BiopicRequest {
  member_id: string;
  title: string;
  bio: string;
  photo: File;
}

export interface BiopicResponse {
  success: boolean;
  message: string;
  request_id: number;
  order_id: string;
  amount: number;
}

export interface VerifyBiopicPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  request_id: number;
}

// Service
export const kulRatnaService = {
  getAll: async (): Promise<KulRatna[]> => {
    const response = await apiClient.get<KulRatna[]>("/kul-ratna/my");
    return response.data;
  },

  update: async (data: UpdateKulRatnaRequest): Promise<KulRatnaActionResponse> => {
    const response = await apiClient.patch<KulRatnaActionResponse>("/kul-ratna", data);
    return response.data;
  },

  remove: async (id: number): Promise<KulRatnaActionResponse> => {
    const response = await apiClient.delete<KulRatnaActionResponse>("/kul-ratna", {
      params: { id },
    });
    return response.data;
  },

  review: async (data: {
    id: number;
    decision: "approve" | "reject";
    note?: string;
  }): Promise<KulRatnaActionResponse> => {
    const response = await apiClient.post<KulRatnaActionResponse>("/kul-ratna/review", data);
    return response.data;
  },

  add: async (data: AddKulRatnaRequest): Promise<AddKulRatnaResponse> => {
    const response = await apiClient.post<AddKulRatnaResponse>(
      "/kul-ratna",
      data,
    );
    return response.data;
  },

  requestBiopic: async (data: BiopicRequest): Promise<BiopicResponse> => {
    const formData = new FormData();
    formData.append("member_id", data.member_id);
    formData.append("title", data.title);
    formData.append("bio", data.bio);
    formData.append("photo", data.photo);

    const response = await apiClient.post<any>(
      "/kul-ratna-request",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data.data || response.data;
  },

  verifyBiopicPayment: async (data: VerifyBiopicPaymentRequest) => {
    const response = await apiClient.post("/verify-kul-ratna-payment", data);
    return response.data;
  },
};
