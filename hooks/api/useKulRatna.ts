import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  kulRatnaService,
  AddKulRatnaRequest,
  UpdateKulRatnaRequest,
  BiopicRequest,
  VerifyBiopicPaymentRequest,
} from "@/services/api/kulRatna.service";
import { toast } from "sonner";

export const useKulRatnas = () => {
  return useQuery({
    queryKey: ["kulRatnas"],
    queryFn: () => kulRatnaService.getAll(),
    staleTime: 1000 * 15,
  });
};

export const useAddKulRatna = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddKulRatnaRequest) => kulRatnaService.add(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["kulRatnas"] });
      if (res.status === "pending") toast.info("कुल रत्न भेज दिया गया — परिवार के एडमिन की मंज़ूरी का इंतज़ार है।");
      else toast.success("कुल रत्न जुड़ गया! 🌟");
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to add Kul Ratna.";
      toast.error(message);
    },
  });
};

export const useRequestKulRatnaBiopic = () => {
  return useMutation({
    mutationFn: (data: BiopicRequest) => kulRatnaService.requestBiopic(data),
  });
};

export const useVerifyKulRatnaBiopicPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VerifyBiopicPaymentRequest) =>
      kulRatnaService.verifyBiopicPayment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kulRatnas"] });
    },
  });
};

const errMsg = (error: any, fallback: string) =>
  error?.response?.data?.message || error?.message || fallback;

export const useUpdateKulRatna = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateKulRatnaRequest) => kulRatnaService.update(data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["kulRatnas"] });
      if (res.message.toLowerCase().includes("waiting"))
        toast.info("बदलाव भेज दिया गया — एडमिन की मंज़ूरी का इंतज़ार है।");
      else toast.success("कुल रत्न अपडेट हो गया।");
    },
    onError: (e: any) => toast.error(errMsg(e, "अपडेट नहीं हो सका।")),
  });
};

export const useDeleteKulRatna = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => kulRatnaService.remove(id),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["kulRatnas"] });
      if (res.deleted) toast.success("कुल रत्न हटा दिया गया।");
      else toast.info("हटाने का अनुरोध भेज दिया गया — एडमिन की मंज़ूरी का इंतज़ार है।");
    },
    onError: (e: any) => toast.error(errMsg(e, "हटाया नहीं जा सका।")),
  });
};

export const useReviewKulRatna = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: number; decision: "approve" | "reject"; note?: string }) =>
      kulRatnaService.review(data),
    onSuccess: (_r, v) => {
      qc.invalidateQueries({ queryKey: ["kulRatnas"] });
      toast.success(v.decision === "approve" ? "मंज़ूर कर दिया गया।" : "अस्वीकार कर दिया गया।");
    },
    onError: (e: any) => toast.error(errMsg(e, "कार्रवाई नहीं हो सकी।")),
  });
};
