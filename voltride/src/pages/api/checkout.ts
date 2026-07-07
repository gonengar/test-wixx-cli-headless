import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { redirects } from "@wix/redirects";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json().catch(() => ({}));
    // The origin MUST be the https:// published host from the client — deriving it
    // from request.url yields http:// behind Wix's proxy and 403s the return redirect.
    let origin: string = body?.origin || "";
    if (!origin) return new Response(JSON.stringify({ error: "origin required" }), { status: 400 });
    origin = origin.replace(/^http:\/\//, "https://");

    const checkout = await currentCart.createCheckoutFromCurrentCart({
      channelType: currentCart.ChannelType.WEB,
    });
    const checkoutId = (checkout as any)?.checkoutId;
    if (!checkoutId) throw new Error("no checkoutId");

    const session = await redirects.createRedirectSession({
      ecomCheckout: { checkoutId },
      callbacks: { postFlowUrl: `${origin}/`, thankYouPageUrl: `${origin}/?order=complete` },
    });
    const url = (session as any)?.redirectSession?.fullUrl;
    if (!url) throw new Error("no redirect url");

    return new Response(JSON.stringify({ url }), { headers: { "content-type": "application/json" } });
  } catch (err: any) {
    console.error("checkout failed", err);
    return new Response(JSON.stringify({ error: "checkout_failed", detail: String(err?.message ?? err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
