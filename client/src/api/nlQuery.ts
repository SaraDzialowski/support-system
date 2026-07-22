import { useMutation } from '@tanstack/react-query';
import { apiClient } from './client';
import type { NlQueryResult } from './types';

export function useParseNlQuery() {
  return useMutation({
    mutationFn: async (text: string) => {
      const { data } = await apiClient.post<NlQueryResult>('/nl-query/parse', { text });
      return data;
    },
  });
}
