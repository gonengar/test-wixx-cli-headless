import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { media } from "@wix/sdk";

export const prerender = false;

function resolveImg(img: any, w = 200, h = 200): string {
  const v = img?.image ?? img?.url ?? img;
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

function normalize(cart: any) {
  const lineItems = cart?.lineItems ?? [];
  const items = lineItems.map((li: any) => {
    const options = (li?.descriptionLines ?? [])
      .map((d: any) => {
        const name = d?.name?.original ?? d?.name ?? "";
        const val = d?.plainText?.original ?? d?.colorInfo?.original ?? d?.plainText ?? "";
        return name && val ? `${name}: ${val}` : val || "";
      })
      .filter(Boolean);
    const price = li?.price?.amount ?? li?.fullPrice?.amount ?? "0";
    return {
      id: li?._id,
      name: li?.productName?.original ?? li?.productName ?? "Item",
      image: resolveImg(li?.image),
      price,
      quantity: li?.quantity ?? 1,
      options,
      url: li?.url?.relativePath ?? null,
    };
  });
  const count = items.reduce((n: number, i: any) => n + (i.quantity || 0), 0);
  const subtotal = items.reduce((s: number, i: any) => s + Number(i.price || 0) * (i.quantity || 0), 0);
  const currency = cart?.currency ?? "USD";
  return { count, items, subtotal: String(subtotal), currency };
}

export const GET: APIRoute = async () => {
  try {
    const cart = await currentCart.getCurrentCart();
    return new Response(JSON.stringify(normalize(cart)), {
      headers: { "content-type": "application/json" },
    });
  } catch (err: any) {
    // No cart yet (or empty) is not an error for the UI.
    return new Response(JSON.stringify({ count: 0, items: [], subtotal: "0", currency: "USD" }), {
      headers: { "content-type": "application/json" },
    });
  }
};
