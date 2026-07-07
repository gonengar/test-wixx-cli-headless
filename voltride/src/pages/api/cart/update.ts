import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";

export const prerender = false;

function countOf(cart: any): number {
  return (cart?.lineItems ?? []).reduce((n: number, li: any) => n + (li?.quantity ?? 0), 0);
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const { lineItemId, quantity } = await request.json();
    if (!lineItemId) {
      return new Response(JSON.stringify({ error: "lineItemId required" }), { status: 400 });
    }
    const q = Number(quantity);
    let cart: any;
    if (!q || q <= 0) {
      const res = await currentCart.removeLineItemsFromCurrentCart([lineItemId]);
      cart = (res as any)?.cart ?? res;
    } else {
      const res = await currentCart.updateCurrentCartLineItemQuantity([{ _id: lineItemId, quantity: q }]);
      cart = (res as any)?.cart ?? res;
    }
    return new Response(JSON.stringify({ ok: true, count: countOf(cart) }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err: any) {
    console.error("cart/update failed", err);
    return new Response(JSON.stringify({ error: "update_failed", detail: String(err?.message ?? err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
