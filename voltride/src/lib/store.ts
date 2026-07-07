// Shared Wix Stores data-access helpers (Catalog V3 + eCommerce).
// Managed-Astro auto-authenticates: no client, no OAuthStrategy — import and call.
import { productsV3, readOnlyVariantsV3 } from "@wix/stores";
import { categories } from "@wix/categories";
import { media } from "@wix/sdk";

export const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";
const ALL_PRODUCTS_SLUG = "all-products";

// ---------- formatting helpers (pure) ----------

export function money(amount?: string | number | null): string {
  if (amount === null || amount === undefined || amount === "") return "";
  const n = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(n)) return "";
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

// A product's display price. Variants can span a range (battery tiers), so show
// the low end (with "From" when the range is wide).
export function priceInfo(product: any) {
  const min = product?.actualPriceRange?.minValue?.amount;
  const max = product?.actualPriceRange?.maxValue?.amount;
  const cmpMin = product?.compareAtPriceRange?.minValue?.amount;
  const ranged = min && max && Number(min) !== Number(max);
  return {
    amount: min,
    max,
    ranged,
    display: ranged ? `From ${money(min)}` : money(min),
    compareAt: cmpMin && Number(cmpMin) > Number(min) ? cmpMin : null,
  };
}

// Resolve a media field to a usable <img src>. Handles both an absolute https URL
// (placeholder imagery) and a wix:image:// identifier (Wix Media). Returns "" when
// there is no image — callers render the themed block instead.
export function imgSrc(mediaMain: any, w = 800, h = 800): string {
  const v = mediaMain?.image ?? mediaMain?.url ?? mediaMain;
  if (!v) return "";
  if (typeof v === "string" && v.startsWith("wix:image://")) {
    try {
      return media.getScaledToFillImageUrl(v, w, h, {});
    } catch {
      return "";
    }
  }
  return typeof v === "string" ? v : v?.url ?? "";
}

// Extract paragraphs of plain text from a Ricos rich-content description, for
// rendering a formatted (multi-paragraph) spec description without raw nodes.
export function richParagraphs(description: any): string[] {
  const nodes = description?.nodes;
  if (!Array.isArray(nodes)) return [];
  const out: string[] = [];
  for (const node of nodes) {
    if (node?.type === "PARAGRAPH" && Array.isArray(node.nodes)) {
      const text = node.nodes
        .map((n: any) => n?.textData?.text ?? "")
        .join("")
        .trim();
      if (text) out.push(text);
    }
  }
  return out;
}

// ---------- queries (server-side; call inside guarded frontmatter) ----------

export async function listProducts(limit = 100): Promise<any[]> {
  const res = await productsV3.queryProducts().limit(limit).find();
  return res?.items ?? [];
}

export async function getProductBySlug(slug: string): Promise<any | null> {
  const res = await productsV3.getProductBySlug(slug, {
    fields: ["DESCRIPTION", "DIRECT_CATEGORIES_INFO"],
  });
  return res?.product ?? null;
}

export async function getVariants(productId: string): Promise<any[]> {
  const res = await readOnlyVariantsV3
    .queryVariants()
    .eq("productData.productId", productId)
    .find();
  return res?.items ?? [];
}

// Products in a category — server-side filter on the live categoryId (survives
// owner edits). Category filtering MUST use searchProducts + $matchItems, with
// the filter at the TOP level of the request (returns `products`).
export async function productsInCategory(categoryId: string): Promise<any[]> {
  const res = await productsV3.searchProducts({
    filter: { "directCategoriesInfo.categories": { $matchItems: [{ id: categoryId }] } },
  } as any);
  return (res as any)?.products ?? (res as any)?.items ?? [];
}

// The navigable categories (excludes the auto "All Products" root). Non-fatal:
// callers wrap in try/catch and render without the nav if it throws.
// queryCategories(...).find() with no condition errors ("empty condition"), so
// add an always-true `.ne` and filter the root out client-side.
export async function navCategories(): Promise<Array<{ _id: string; name: string; slug: string }>> {
  const res = await categories
    .queryCategories({ treeReference: { appNamespace: "@wix/stores" } })
    .ne("slug", "__none__")
    .find();
  return (res?.items ?? [])
    .filter((c: any) => c?.slug && c.slug !== ALL_PRODUCTS_SLUG)
    .map((c: any) => ({ _id: c._id, name: c.name, slug: c.slug }));
}

export async function getCategoryBySlug(slug: string): Promise<any | null> {
  const res = await categories.getCategoryBySlug(slug, { appNamespace: "@wix/stores" });
  return res?.category ?? res ?? null;
}

// Related products: siblings in the same named category, excluding this product.
export async function relatedProducts(product: any, navIds: Set<string>, limit = 4): Promise<any[]> {
  const cats: string[] = (product?.directCategoriesInfo?.categories ?? [])
    .map((c: any) => c?._id ?? c?.id)
    .filter(Boolean);
  const catId = cats.find((id) => navIds.has(id));
  if (!catId) return [];
  const siblings = await productsInCategory(catId);
  return siblings.filter((p) => p._id !== product._id).slice(0, limit);
}
