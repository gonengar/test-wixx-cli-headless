import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { redirects } from "@wix/redirects";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

// POST — turn the current cart into a hosted checkout and hand back the redirect URL.
// `origin` MUST be the client's https window.location.origin (never the request URL,
// which resolves to http:// behind Wix's proxy and 403s on return).
export const POST: APIRoute = async ({ request }) => {
  try {
    const { origin } = await request.json();
    const base = typeof origin === "string" && origin.startsWith("https://") ? origin : null;
    if (!base) return json({ error: "missing https origin" }, 400);

    const checkout = await currentCart.createCheckoutFromCurrentCart({
      channelType: currentCart.ChannelType.WEB,
    });
    const session = await redirects.createRedirectSession({
      ecomCheckout: { checkoutId: checkout.checkoutId },
      callbacks: { postFlowUrl: `${base}/cart`, thankYouPageUrl: `${base}/thank-you` },
    });
    return json({ url: session.redirectSession?.fullUrl });
  } catch (e: any) {
    return json({ error: e?.message ?? "checkout failed" }, 500);
  }
};
