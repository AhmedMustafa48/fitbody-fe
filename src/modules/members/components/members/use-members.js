import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@lib/api-client";

const KEY = "members";

export const useMembers = (params = {}) =>
  useQuery({
    queryKey: [KEY, params],
    queryFn: () => apiClient.get("/members", { params }).then((r) => r.data),
  });

export const useCreateMember = () => {
  const qc = useQueryClient();
  return useMutation({
    // A failed payment doesn't reject: the member is already saved, so
    // submitting the form again would add them twice
    mutationFn: async ({ data, payment }) => {
      const { member } = await apiClient.post("/members", data).then((r) => r.data);
      if (!payment) return { member, paymentFailed: false };
      try {
        await apiClient.post("/fees/collect", { memberId: member._id, ...payment });
        return { member, paymentFailed: false };
      } catch {
        return { member, paymentFailed: true };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY] });
      qc.invalidateQueries({ queryKey: ["fees"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const useUpdateMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) =>
      apiClient.put(`/members/${id}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
};

export const useDeleteMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiClient.delete(`/members/${id}`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
};
