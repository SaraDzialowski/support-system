import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { LookupItem } from './types';

async function fetchLookup(path: string): Promise<LookupItem[]> {
  const { data } = await apiClient.get<LookupItem[]>(`/lookups/${path}`);
  return data;
}

export function useDistricts() {
  return useQuery({ queryKey: ['lookups', 'districts'], queryFn: () => fetchLookup('districts') });
}

export function useOrganizationTypes() {
  return useQuery({
    queryKey: ['lookups', 'organization-types'],
    queryFn: () => fetchLookup('organization-types'),
  });
}

export function useRequestStatuses() {
  return useQuery({
    queryKey: ['lookups', 'request-statuses'],
    queryFn: () => fetchLookup('request-statuses'),
  });
}

export function useSupportDomains() {
  return useQuery({
    queryKey: ['lookups', 'support-domains'],
    queryFn: () => fetchLookup('support-domains'),
  });
}
