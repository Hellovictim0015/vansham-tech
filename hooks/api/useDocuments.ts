import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { documentsService, type AccessInput } from "@/services/api/documents.service";

const msg = (e: any, fb: string) => e?.response?.data?.message || e?.message || fb;

export const useDocuments = () =>
  useQuery({ queryKey: ["documents"], queryFn: documentsService.list, staleTime: 15_000 });

export const useDocPeople = () =>
  useQuery({ queryKey: ["documentPeople"], queryFn: documentsService.people, staleTime: 60_000 });

export const useUploadDocument = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentsService.upload,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast.success("दस्तावेज़ सुरक्षित जुड़ गया।");
    },
    onError: (e: any) => toast.error(msg(e, "दस्तावेज़ अपलोड नहीं हो सका।")),
  });
};

export const useUpdateDocAccess = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...d }: AccessInput & { id: number }) => documentsService.updateAccess(id, d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast.success("पहुँच अपडेट हो गई।");
    },
    onError: (e: any) => toast.error(msg(e, "अपडेट नहीं हो सका।")),
  });
};

export const useDeleteDocument = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentsService.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast.success("दस्तावेज़ हटा दिया गया।");
    },
    onError: (e: any) => toast.error(msg(e, "हटाया नहीं जा सका।")),
  });
};
