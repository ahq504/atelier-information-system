import { useMutation, useQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { api, type ApiResponse } from "../../common/api";
import type { Payload, Resource, Row } from "./model";

export const listOptions = (path: Resource) => queryOptions({
  queryKey: ["atelier", path, "list"],
  queryFn: async ({ signal }) => (await api.get<ApiResponse<Row[]>>(`/${path}`, { signal })).data.data,
});

export function useRecords(path: Resource) {
  return useQuery(listOptions(path));
}

export function useRecord(path: Resource, id: string) {
  return useQuery({
    queryKey: ["atelier", path, "detail", id],
    queryFn: async ({ signal }) => (await api.get<ApiResponse<Row>>(`/${path}/${id}`, { signal })).data.data,
  });
}

export function useRecordMutations(path: Resource) {
  const cache = useQueryClient();
  // Related names are embedded in API DTOs, so edits can affect other resource lists.
  const refresh = () => cache.invalidateQueries({ queryKey: ["atelier"] });
  const save = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: Payload }) => {
      const response = id
        ? await api.patch<ApiResponse<Row>>(`/${path}/${id}`, data)
        : await api.post<ApiResponse<Row>>(`/${path}`, data);
      return response.data.data;
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/${path}/${id}`); },
    onSuccess: async (_, id) => {
      cache.removeQueries({ queryKey: ["atelier", path, "detail", id] });
      await refresh();
    },
  });
  return { save, remove };
}
