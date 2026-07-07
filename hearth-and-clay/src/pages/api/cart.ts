import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { STORES_APP_ID, imgSrc, gradientFor } from "../../lib/store";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

function variantLabel(li: any): string {
  const lines = li?.descriptionLines ?? [];
  return lines
    .map((d: any) => d?.colorInfo?.original ?? d?.plainText?.original ?? "")
    .filter(Boolean)
    .join(" · ");
}

function shape(cart: any) {
  const items = (cart?.lineItems ?? []).map((li: any) => {
    const name = li?.productName?.translated ?? li?.productName?.original ?? "Item";
    const unit = Number(li?.price?.amount ?? 0);
    const qty = li?.quantity ?? 1;
    return {
      id: li?._id,
      name,
      variant: variantLabel(li),
      quantity: qty,
      price: `$${unit.toFixed(2)}`,
      lineTotal: `$${(unit * qty).toFixed(2)}`,
      image: imgSrc(li?.image, 200, 200),
      gradient: gradientFor(name),
    };
  });
  const count = items.reduce((s: number, i: any) => s + (i.quantity || 0), 0);
  const subtotal = (cart?.lineItems ?? []).reduce(
    (s: number, li: any) => s + Number(li?.price?.amount ?? 0) * (li?.quantity ?? 1),
    0
  );
  return {
    items,
    count,
    subtotal: String(subtotal),
    currency: cart?.currency ?? "USD",
  };
}

// GET — the current visitor's cart, shaped for the frontend.
export const GET: APIRoute = async () => {
  try {
    const cart = await currentCart.getCurrentCart();
    return json(shape(cart));
  } catch {
    // No cart exists yet for this visitor — that's an empty cart, not an error.
    return json({ items: [], count: 0, subtotal: "0", currency: "USD" });
  }
};

// POST — add a resolved variant to the cart.
export const POST: APIRoute = async ({ request }) => {
  try {
    const { productId, variantId, quantity } = await request.json();
    if (!productId) return json({ ok: false, error: "missing productId" }, 400);
    await currentCart.addToCurrentCart({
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
    const cart = await currentCart.getCurrentCart();
    return json({ ok: true, ...shape(cart) });
  } catch (e: any) {
    return json({ ok: false, error: e?.message ?? "add failed" }, 500);
  }
};

// PATCH — change a line's quantity, or remove it when quantity <= 0.
export const PATCH: APIRoute = async ({ request }) => {
  try {
    const { lineItemId, quantity } = await request.json();
    if (!lineItemId) return json({ ok: false, error: "missing lineItemId" }, 400);
    if (Number(quantity) <= 0) {
      await currentCart.removeLineItemsFromCurrentCart([lineItemId]);
    } else {
      await currentCart.updateCurrentCartLineItemQuantity([
        { _id: lineItemId, quantity: Number(quantity) },
      ]);
    }
    const cart = await currentCart.getCurrentCart();
    return json({ ok: true, ...shape(cart) });
  } catch (e: any) {
    return json({ ok: false, error: e?.message ?? "update failed" }, 500);
  }
};
