// Pure URL query helpers for product listing filter parsing and serialization.

// URL param name for each filter field.
export const FILTER_PARAMS = {
  search: "q",
  brand_ids: "brand",
  category_id: "category",
  sort_filter: "sort",
  attribute_value_ids: "attr",
  seller_id: "seller",
  country_id: "country",
};

// Owned query keys used for filter URL management.
export const OWNED_QUERY_KEYS = [
  "q",
  "brand",
  "category",
  "price_min",
  "price_max",
  "sort",
  "attr",
  "seller",
  "country",
];

// Query object parameter types.
type QueryValue = string | string[] | undefined;
type QueryObject = Record<string, QueryValue>;

const toStr = (v: QueryValue): string | undefined => (Array.isArray(v) ? v[0] : v);

const parseCsvInts = (v: QueryValue): number[] => {
  const s = toStr(v);
  if (!s) return [];
  return String(s)
    .split(",")
    .map((x) => parseInt(x, 10))
    .filter((n) => !Number.isNaN(n));
};

export interface PriceFilter {
  min_price: number;
  max_price: number;
}

export interface ParsedProductFilter {
  search: string | null;
  brand_ids: number[];
  category_id: string | null;
  price_filter: PriceFilter | null;
  sort_filter: string;
  attribute_value_ids: number[];
  seller_id: string;
  country_id: string;
}

// Parse raw query object into structured product filter state.
export function parseFilterFromQuery(query: QueryObject = {}): ParsedProductFilter {
  const search = toStr(query.q) || null;
  const brand_ids = parseCsvInts(query.brand);
  const category_id = toStr(query.category) || null;
  const sort_filter = toStr(query.sort) || "";
  const attribute_value_ids = parseCsvInts(query.attr);
  const seller_id = toStr(query.seller) || "";
  const country_id = toStr(query.country) || "";

  const minRaw = toStr(query.price_min);
  const maxRaw = toStr(query.price_max);
  const min = minRaw != null ? Number(minRaw) : NaN;
  const max = maxRaw != null ? Number(maxRaw) : NaN;
  const price_filter =
    !Number.isNaN(min) && !Number.isNaN(max)
      ? { min_price: min, max_price: max }
      : null;

  return {
    search,
    brand_ids,
    category_id,
    price_filter,
    sort_filter,
    attribute_value_ids,
    seller_id,
    country_id,
  };
}

// Check if query object contains no active filter parameters.
export function hasNoFilterParams(query: QueryObject = {}): boolean {
  return !OWNED_QUERY_KEYS.some((k) => query[k] != null && query[k] !== "");
}

// Merge partial filter patch into existing query object.
export interface ProductFilterPatch {
  search?: string | null;
  brand_ids?: (number | string)[] | null;
  category_id?: string | number | null;
  sort_filter?: string | null;
  attribute_value_ids?: (number | string)[] | null;
  seller_id?: string | number | null;
  country_id?: string | number | null;
  price_filter?: { min_price: number | string; max_price: number | string } | null;
}

export function serializeFilterPatch(
  currentQuery: Record<string, any> = {},
  patch: ProductFilterPatch = {},
): Record<string, any> {
  const next: Record<string, any> = { ...currentQuery };

  const setOrDelete = (key: string, value: any): void => {
    if (value == null || value === "") {
      delete next[key];
    } else {
      next[key] = String(value);
    }
  };

  if ("search" in patch) setOrDelete(FILTER_PARAMS.search, patch.search);
  if ("brand_ids" in patch) {
    const v = patch.brand_ids;
    setOrDelete(FILTER_PARAMS.brand_ids, v?.length ? v.join(",") : null);
  }
  if ("category_id" in patch) {
    setOrDelete(FILTER_PARAMS.category_id, patch.category_id);
  }
  if ("sort_filter" in patch) {
    const v = patch.sort_filter;
    setOrDelete(FILTER_PARAMS.sort_filter, v && v !== "default" ? v : null);
  }
  if ("attribute_value_ids" in patch) {
    const v = patch.attribute_value_ids;
    setOrDelete(
      FILTER_PARAMS.attribute_value_ids,
      v?.length ? v.join(",") : null,
    );
  }
  if ("seller_id" in patch) setOrDelete(FILTER_PARAMS.seller_id, patch.seller_id);
  if ("country_id" in patch)
    setOrDelete(FILTER_PARAMS.country_id, patch.country_id);
  if ("price_filter" in patch) {
    const v = patch.price_filter;
    if (v == null || v.min_price == null || v.max_price == null) {
      delete next.price_min;
      delete next.price_max;
    } else {
      next.price_min = String(v.min_price);
      next.price_max = String(v.max_price);
    }
  }

  return next;
}

// Clear all owned filter query parameters from current query.
export function clearFilterQuery(
  currentQuery: Record<string, any> = {},
  { preserveCategory = false }: { preserveCategory?: boolean } = {},
): Record<string, any> {
  const next: Record<string, any> = { ...currentQuery };
  for (const key of OWNED_QUERY_KEYS) {
    if (preserveCategory && key === "category") continue;
    delete next[key];
  }
  // "cat" drives the category listing (title/breadcrumb); leaving it re-seeds
  // the cleared category from sessionStorage.
  if (!preserveCategory) delete next.cat;
  return next;
}

// Build API-compatible parameter object from parsed product filters.
export function buildFilterApiParams(
  filter: any,
  { search }: { search?: string } = {},
): Record<string, any> {
  const params: Record<string, any> = {
    min_price: filter?.price_filter?.min_price,
    max_price: filter?.price_filter?.max_price,
    ...(filter?.category_id && { category_id: filter.category_id }),
    brand_ids: (filter?.brand_ids ?? []).join(","),
    ...(filter?.attribute_value_ids?.length > 0 && {
      attribute_value_ids: filter.attribute_value_ids.join(","),
    }),
    sort: filter?.sort_filter,
    search: search !== undefined ? search : filter?.search,
    seller_id: filter?.seller_id,
    country_id: filter?.country_id,
  };
  return params;
}

