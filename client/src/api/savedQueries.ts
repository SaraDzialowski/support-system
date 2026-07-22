import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { SavedQuery, SearchCriteria, SearchResult } from './types';

export interface CreateSavedQueryInput {
  name: string;
  description?: string;
  filterCriteria: SearchCriteria;
  sourceNlText?: string;
}

export interface UpdateSavedQueryInput {
  id: string;
  name?: string;
  description?: string;
  filterCriteria?: SearchCriteria;
}

const SAVED_QUERIES_KEY = ['saved-queries'];

export function useSavedQueries() {
  return useQuery({
    queryKey: SAVED_QUERIES_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<SavedQuery[]>('/saved-queries');
      return data;
    },
  });
}

export function useCreateSavedQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateSavedQueryInput) => {
      const { data } = await apiClient.post<SavedQuery>('/saved-queries', input);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SAVED_QUERIES_KEY }),
  });
}

export function useUpdateSavedQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: UpdateSavedQueryInput) => {
      const { data } = await apiClient.patch<SavedQuery>(`/saved-queries/${id}`, input);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SAVED_QUERIES_KEY }),
  });
}

export function useDeleteSavedQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/saved-queries/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SAVED_QUERIES_KEY }),
  });
}

export function useRunSavedQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<SearchResult>(`/saved-queries/${id}/run`);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SAVED_QUERIES_KEY }),
  });
}
