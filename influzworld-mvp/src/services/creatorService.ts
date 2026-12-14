/**
 * src/services/creatorService.ts — Service layer.
 * Layer rule: hooks -> services -> apiClient.
 */

import { http } from "@/lib/apiClient";
import type {
  CreatorListQuery,
  CreatorProfile,
  CreatorProfileCreateInput,
} from "@/lib/schemas";

const BASE = "/api/creators";

export const creatorService = {
  listCreators: (query: CreatorListQuery) => {
    const params = new URLSearchParams();
    if (query.page !== undefined) params.set("page", String(query.page));
    if (query.limit !== undefined) params.set("limit", String(query.limit));
    if (query.category) params.set("category", query.category);
    if (query.availableOnly !== undefined)
      params.set("availableOnly", String(query.availableOnly));
    return http.get<CreatorProfile[]>(`${BASE}?${params.toString()}`);
  },
  getCreator: (id: string) => http.get<CreatorProfile>(`${BASE}/${id}`),
  createCreator: (input: CreatorProfileCreateInput) =>
    http.post<CreatorProfile>(BASE, input),
};