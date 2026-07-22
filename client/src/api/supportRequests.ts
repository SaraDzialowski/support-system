import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { SearchCriteria, SearchResult } from './types';

export function useYearRange() {
  return useQuery({
    queryKey: ['support-requests', 'year-range'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ min: number | null; max: number | null }>(
        '/support-requests/year-range',
      );
      return data;
    },
  });
}

export function useSearchSupportRequests() {
  return useMutation({
    mutationFn: async (criteria: SearchCriteria) => {
      const { data } = await apiClient.post<SearchResult>('/support-requests/search', criteria);
      return data;
    },
  });
}

export async function previewQuestion(criteria: SearchCriteria): Promise<string> {
  const { data } = await apiClient.post<{ question: string }>('/support-requests/preview-question', criteria);
  return data.question;
}
