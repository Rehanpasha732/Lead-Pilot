import { useQuery } from "@tanstack/react-query";
import {
  businessApi,
  leadsApi,
  meetingsApi,
  documentsApi,
  channelsApi,
  usageApi,
} from "./api.js";

// Shared React Query hooks — one query key per resource so mutations
// can invalidate precisely.

export const useBusiness = (options = {}) =>
  useQuery({
    queryKey: ["business"],
    queryFn: businessApi.me,
    // 404 just means "no business yet" (fresh signup) — don't retry it.
    retry: (count, error) =>
      error?.response?.status !== 404 && error?.response?.status !== 401 && count < 2,
    // A component mounting must never re-trigger this query while it's
    // in the "no business yet" error state — AppLayout's loader/guard
    // toggles the tree on this query, so a mount-refetch would loop
    // forever. Updates flow through invalidateQueries after mutations.
    refetchOnMount: false,
    ...options,
  });

export const useDocuments = () =>
  useQuery({ queryKey: ["documents"], queryFn: documentsApi.list });

export const useChannels = () =>
  useQuery({ queryKey: ["channels"], queryFn: channelsApi.list });

export const useUsage = () =>
  useQuery({ queryKey: ["usage"], queryFn: usageApi.get });

export const useStats = () =>
  useQuery({ queryKey: ["stats"], queryFn: leadsApi.stats });

export const useLeads = (status) =>
  useQuery({
    queryKey: ["leads", status ?? "all"],
    queryFn: () => leadsApi.list(status),
  });

export const useLead = (id) =>
  useQuery({
    queryKey: ["lead", id],
    queryFn: () => leadsApi.get(id),
    enabled: Boolean(id),
  });

export const useSlots = (enabled = true) =>
  useQuery({
    queryKey: ["slots"],
    queryFn: meetingsApi.slots,
    enabled,
  });
