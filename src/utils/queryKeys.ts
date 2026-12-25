// Shared query keys so SSR seeds and client queries can't drift apart.
// Coords/ids are stringified because SSR sends strings where redux holds numbers.

const str = (value: unknown) =>
  value == null || value === "" ? null : String(value);

export const homeLayoutKey = ({
  latitude,
  longitude,
  categoryId,
  shopMode,
}: {
  latitude?: unknown;
  longitude?: unknown;
  categoryId?: unknown;
  shopMode?: unknown;
}) => ["home-layout", str(latitude), str(longitude), str(categoryId), shopMode] as const;

export const productsKey = ({
  filter,
  categoryIds,
  latitude,
  longitude,
  shopMode,
}: {
  filter: unknown;
  categoryIds: unknown;
  latitude?: unknown;
  longitude?: unknown;
  shopMode?: unknown;
}) =>
  [
    "products",
    filter,
    categoryIds,
    str(latitude),
    str(longitude),
    shopMode,
  ] as const;

export const productKey = ({
  slug,
  latitude,
  longitude,
  shopMode,
}: {
  slug?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  shopMode?: unknown;
}) => ["product", str(slug), str(latitude), str(longitude), shopMode] as const;

export const categoriesKey = ({
  page,
  slug,
  latitude,
  longitude,
}: {
  page?: unknown;
  slug?: unknown;
  latitude?: unknown;
  longitude?: unknown;
}) => ["categories", page ?? 1, str(slug), str(latitude), str(longitude)] as const;

export const pageBuilderKey = ({
  slug,
  latitude,
  longitude,
}: {
  slug?: unknown;
  latitude?: unknown;
  longitude?: unknown;
}) => ["page-builder", str(slug), str(latitude), str(longitude)] as const;

// Pre-hydration values of the redux-backed browse filters in ProductsList.
export const SSR_PRODUCT_FILTER_DEFAULTS = {
  listing_source: "all",
  category_slug: "",
  data_source: "",
  manual_product_ids: "",
  block_source_id: "",
};

// grid_view is presentation only, so it never belongs in the key.
export const productsFilterKeyPart = (filter: any, search: unknown) => ({
  ...filter,
  grid_view: undefined,
  search,
});

// Prefixes invalidated when the language changes, since locale left the keys.
export const LOCALE_SENSITIVE_KEYS = [
  ["home-layout"],
  ["products"],
  ["product"],
  ["categories"],
  ["page-builder"],
  ["subCategories"],
] as const;
