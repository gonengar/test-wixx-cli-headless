import { productsV3, readOnlyVariantsV3 } from "@wix/stores";
import { categories } from "@wix/categories";
import { media } from "@wix/sdk";

// The Wix Stores app id — the constant the cart's catalogReference needs.
export const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";

export type ProductCard = {
  _id: string;
  slug: string;
  name: string;
  price: string;
  compareAt: string;
  inStock: boolean;
  categoryIds: string[];
  plainDescription: string;
  image: string;
};

export type VariantOption = {
  variantId: string;
  choiceName: string | null;
  colorCode: string | null;
  inStock: boolean;
  price: string;
};

// Resolve a Wix media value to a usable URL. Products seeded text-only have no
// media, so this returns "" and callers render the themed placeholder instead.
export function imgSrc(mediaMain: any, w = 800, h = 800): string {
  const v = mediaMain?.image ?? mediaMain?.url ?? mediaMain;
  if (!v) return "";
  if (typeof v === "string" && v.startsWith("wix:image://"))
    return media.getScaledToFillImageUrl(v, w, h, {});
  return typeof v === "string" ? v : (v.url ?? "");
}

export function formatPrice(amount?: string | null): string {
  if (amount == null || amount === "") return "";
  const n = Number(amount);
  if (Number.isNaN(n)) return "";
  return `$${n.toFixed(2)}`;
}

function toCard(p: any): ProductCard {
  return {
    _id: p._id,
    slug: p.slug,
    name: p.name,
    price: formatPrice(p?.actualPriceRange?.minValue?.amount),
    compareAt: formatPrice(p?.compareAtPriceRange?.minValue?.amount),
    inStock: p?.inventory?.availabilityStatus !== "OUT_OF_STOCK",
    categoryIds: (p?.directCategoriesInfo?.categories ?? [])
      .map((c: any) => c?.id ?? c?._id)
      .filter(Boolean),
    plainDescription: p?.plainDescription ?? "",
    image: imgSrc(p?.media?.main, 800, 800),
  };
}

// Live query of the whole catalog (small enough to list in one call). Owner-added
// products flow through with no code change. Guarded so a failure never white-screens.
export async function listProducts(): Promise<ProductCard[]> {
  try {
    const res = await productsV3.queryProducts().limit(100).find();
    return (res.items ?? []).map(toCard);
  } catch (e) {
    console.error("listProducts failed", e);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<any | null> {
  try {
    const res = await productsV3.queryProducts().eq("slug", slug).limit(1).find();
    if (res.items && res.items.length) return res.items[0];
    // Fallback: resolve from the full listing if slug isn't filterable.
    const all = await productsV3.queryProducts().limit(100).find();
    return (all.items ?? []).find((p: any) => p.slug === slug) ?? null;
  } catch (e) {
    console.error("getProductBySlug failed", e);
    return null;
  }
}

// Products in a category — server-side filter keyed on the live categoryId, so
// products the owner adds to a category later appear with no code change.
export async function productsInCategory(categoryId: string): Promise<ProductCard[]> {
  try {
    const res = await productsV3.searchProducts({
      filter: { "directCategoriesInfo.categories": { $matchItems: [{ id: categoryId }] } },
    });
    return (res.items ?? []).map(toCard);
  } catch (e) {
    console.error("productsInCategory failed", e);
    return [];
  }
}

export type Category = { _id: string; name: string; slug: string };

// Live category list for the nav. Query unfiltered — `visible` is not a
// declared filter and adding it silently returns empty.
export async function listCategories(): Promise<Category[]> {
  try {
    const res = await categories
      .queryCategories({ treeReference: { appNamespace: "@wix/stores" } })
      .find();
    return (res.items ?? [])
      .map((c: any) => ({ _id: c._id, name: c.name, slug: c.slug }))
      .filter((c: Category) => c._id && c.slug);
  } catch (e) {
    console.error("listCategories failed", e);
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const res = await categories.getCategoryBySlug(slug, { appNamespace: "@wix/stores" });
    const c: any = (res as any)?.category ?? res;
    if (!c?._id) return null;
    return { _id: c._id, name: c.name, slug: c.slug };
  } catch (e) {
    console.error("getCategoryBySlug failed", e);
    return null;
  }
}

// The buyable variants of a product, with per-choice stock — feeds the
// add-to-cart selector. Variants are a separate resource from the product.
export async function variantOptions(product: any): Promise<VariantOption[]> {
  try {
    const res = await readOnlyVariantsV3
      .queryVariants()
      .eq("productData.productId", product._id)
      .find();
    const choices = product?.options?.[0]?.choicesSettings?.choices ?? [];
    return (res.items ?? []).map((v: any) => {
      const choiceName = v?.optionChoices?.[0]?.optionChoiceNames?.choiceName ?? null;
      const match = choices.find((c: any) => c?.name === choiceName);
      return {
        variantId: v?.variantId ?? v?._id,
        choiceName,
        colorCode: match?.colorCode ?? null,
        inStock: v?.inventoryStatus?.inStock !== false,
        price: formatPrice(v?.price?.actualPrice?.amount),
      };
    });
  } catch (e) {
    console.error("variantOptions failed", e);
    return [];
  }
}

// A deterministic warm gradient for the themed placeholder blocks (imagery off).
const GRADIENTS = [
  "linear-gradient(135deg,#e7dcc8,#c0714a)",
  "linear-gradient(135deg,#eee4d4,#8e9a7c)",
  "linear-gradient(135deg,#e9d9c4,#a15738)",
  "linear-gradient(135deg,#efe7d8,#7d8a6a)",
  "linear-gradient(135deg,#e6d6bf,#b5744f)",
  "linear-gradient(135deg,#f0e8da,#9c8a70)",
];
export function gradientFor(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}
