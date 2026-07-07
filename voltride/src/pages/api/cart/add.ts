import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";

export const prerender = false;

const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";

function countOf(cart: any): number {
  return (cart?.lineItems ?? []).reduce((n: number, li: any) => n + (li?.quantity ?? 0), 0);
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const { productId, variantId, quantity } = await request.json();
    if (!productId) {
      return new Response(JSON.stringify({ error: "productId required" }), { status: 400 });
    }
    const options: Record<string, string> = {};
    if (variantId) options.variantId = variantId;

    const result = await currentCart.addToCurrentCart({
      lineItems: [
        {
          quantity: Math.max(1, Number(quantity) || 1),
          catalogReference: {
            catalogItemId: productId,
            appId: STORES_APP_ID,
            ...(variantId ? { options: { variantId } } : {}),
          },
        },
      ],
    });
    const cart = (result as any)?.cart ?? result;
    return new Response(JSON.stringify({ ok: true, count: countOf(cart) }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err: any) {
    console.error("cart/add failed", err);
    return new Response(JSON.stringify({ error: "add_failed", detail: String(err?.message ?? err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
