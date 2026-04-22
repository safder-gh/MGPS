/**
 * Server-side paged result contract.
 * API may return PascalCase (Items, TotalCount, PageNumber, PageSize);
 * normalize to this shape in the HTTP layer so the rest of the app uses a single contract.
 */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

/** Raw API response shape (PascalCase) for normalization. */
export interface PagedResultRaw<T> {
  Items?: T[];
  items?: T[];
  TotalCount?: number;
  totalCount?: number;
  PageNumber?: number;
  pageNumber?: number;
  PageSize?: number;
  pageSize?: number;
}

export function normalizePagedResult<T>(raw: PagedResultRaw<T> | null | undefined): PagedResult<T> {
  if (!raw) {
    return { items: [], totalCount: 0, pageNumber: 1, pageSize: 10 };
  }
  return {
    items: raw.Items ?? raw.items ?? [],
    totalCount: raw.TotalCount ?? raw.totalCount ?? 0,
    pageNumber: raw.PageNumber ?? raw.pageNumber ?? 1,
    pageSize: raw.PageSize ?? raw.pageSize ?? 10,
  };
}

/** State shape for a paged list component. */
export interface PagedListState<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

/** Apply a paged API response to component state. Use in loadPage() subscribe next. Handles both camelCase and PascalCase and wrapped (data/Data) or unwrapped response. */
export function applyPagedResponse<T>(
  state: PagedListState<T>,
  res: { data?: PagedResultRaw<T> | PagedResult<T> | null; Data?: PagedResultRaw<T> | PagedResult<T> | null } | PagedResultRaw<T> | PagedResult<T>
): void {
  const raw =
    (res as any).data ??
    (res as any).Data ??
    (res && typeof res === 'object' && ('items' in res || 'Items' in res) ? res : null);
  if (!raw) return;
  const paged = normalizePagedResult(raw as PagedResultRaw<T>);
  state.data = paged.items;
  state.totalCount = paged.totalCount;
  state.pageNumber = paged.pageNumber;
  state.pageSize = paged.pageSize;
}
