import { useEffect, useState } from "react";

type Item = {
  id: string;
  name: string;
  image: string;
  price: string;
  quantity: number;
  options: string[];
  url: string | null;
};
type Cart = { count: number; items: Item[]; subtotal: string; currency: string };

function money(a?: string | number | null) {
  if (a === null || a === undefined || a === "") return "";
  const n = Number(a);
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function CartView() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/cart", { headers: { accept: "application/json" } });
      setCart(await res.json());
    } catch {
      setCart({ count: 0, items: [], subtotal: "0", currency: "USD" });
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateQty(lineItemId: string, quantity: number) {
    setBusy(lineItemId);
    setError(null);
    try {
      const res = await fetch("/api/cart/update", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lineItemId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "update failed");
      window.dispatchEvent(new CustomEvent("cart:updated", { detail: { count: data?.count } }));
      await load();
    } catch (e: any) {
      setError("Could not update the cart. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function checkout() {
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ origin: window.location.origin }),
      });
      const data = await res.json();
      if (!res.ok || !data?.url) throw new Error(data?.detail || "checkout failed");
      window.location.href = data.url;
    } catch (e: any) {
      setError("Checkout could not start. Please try again.");
      setCheckingOut(false);
    }
  }

  if (cart === null) {
    return <p className="loading">Loading your cart…</p>;
  }

  if (!cart.items.length) {
    return (
      <div className="empty">
        <span className="empty-bolt" aria-hidden="true">⚡</span>
        <h2>Your cart is charged and empty</h2>
        <p>Time to add some voltage. Explore the lineup and build your ride.</p>
        <a href="/shop" className="btn btn-primary">Shop the lineup</a>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="lines">
        {cart.items.map((it) => (
          <div className="line" key={it.id}>
            <div className="line-media">
              {it.image ? (
                <img src={it.image} alt={it.name} />
              ) : (
                <span className="line-bolt" aria-hidden="true">⚡</span>
              )}
            </div>
            <div className="line-info">
              <div className="line-top">
                <h3>{it.url ? <a href={it.url}>{it.name}</a> : it.name}</h3>
                <span className="line-price">{money(it.price)}</span>
              </div>
              {it.options.length > 0 && (
                <div className="line-opts">
                  {it.options.map((o) => (
                    <span className="opt-tag" key={o}>{o}</span>
                  ))}
                </div>
              )}
              <div className="line-actions">
                <div className="qty">
                  <button
                    type="button"
                    disabled={busy === it.id}
                    onClick={() => updateQty(it.id, it.quantity - 1)}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span>{it.quantity}</span>
                  <button
                    type="button"
                    disabled={busy === it.id}
                    onClick={() => updateQty(it.id, it.quantity + 1)}
                    aria-label="Increase quantity"
                  >+</button>
                </div>
                <button
                  type="button"
                  className="remove"
                  disabled={busy === it.id}
                  onClick={() => updateQty(it.id, 0)}
                >Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="summary panel">
        <h3>Order summary</h3>
        <div className="sum-row">
          <span>Subtotal</span>
          <span>{money(cart.subtotal)}</span>
        </div>
        <div className="sum-row muted">
          <span>Shipping &amp; tax</span>
          <span>Calculated at checkout</span>
        </div>
        <div className="sum-divider" />
        <div className="sum-row total">
          <span>Total</span>
          <span>{money(cart.subtotal)}</span>
        </div>
        <button type="button" className="btn btn-primary co" disabled={checkingOut} onClick={checkout}>
          {checkingOut ? "Starting checkout…" : "Secure checkout"}
        </button>
        <p className="finance">
          Pay by card or split it into monthly payments with financing — chosen securely at checkout.
        </p>
        <a href="/shop" className="keep">← Keep shopping</a>
        {error && <p className="err">{error}</p>}
      </aside>

      <style>{`
        .cart-layout { display: grid; grid-template-columns: 1.6fr 1fr; gap: 32px; align-items: start; }
        .lines { display: flex; flex-direction: column; gap: 16px; }
        .line {
          display: grid;
          grid-template-columns: 104px 1fr;
          gap: 18px;
          padding: 16px;
          background: linear-gradient(180deg, var(--surface), var(--surface-2));
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .line-media {
          width: 104px; height: 104px;
          border-radius: 10px;
          overflow: hidden;
          background: radial-gradient(circle at 30% 25%, rgba(204,255,0,0.18), transparent 60%), linear-gradient(150deg,#16161f,#0d0d15);
          display: grid; place-items: center;
          border: 1px solid var(--border);
        }
        .line-media img { width: 100%; height: 100%; object-fit: cover; }
        .line-bolt { font-size: 2rem; color: rgba(204,255,0,0.35); }
        .line-info { display: flex; flex-direction: column; gap: 10px; }
        .line-top { display: flex; justify-content: space-between; gap: 12px; }
        .line-top h3 { font-size: 1.02rem; font-weight: 700; }
        .line-top h3 a:hover { color: var(--volt); }
        .line-price { font-weight: 800; color: var(--volt); white-space: nowrap; }
        .line-opts { display: flex; flex-wrap: wrap; gap: 8px; }
        .opt-tag {
          font-family: var(--mono); font-size: 0.68rem; letter-spacing: 0.04em;
          color: var(--muted); border: 1px solid var(--border); border-radius: 6px; padding: 3px 8px;
        }
        .line-actions { display: flex; align-items: center; gap: 16px; margin-top: auto; }
        .qty { display: inline-flex; align-items: center; border: 1px solid var(--border-strong); border-radius: 8px; overflow: hidden; }
        .qty button { width: 36px; height: 34px; background: var(--surface); border: none; color: var(--text); font-size: 1.1rem; cursor: pointer; }
        .qty button:hover:not(:disabled) { color: var(--volt); background: var(--surface-2); }
        .qty button:disabled { opacity: 0.5; cursor: default; }
        .qty span { min-width: 34px; text-align: center; font-family: var(--mono); font-weight: 700; }
        .remove { background: none; border: none; color: var(--muted); font-size: 0.82rem; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .remove:hover { color: var(--danger); }
        .summary { padding: 24px; position: sticky; top: 88px; display: flex; flex-direction: column; gap: 14px; }
        .summary h3 { font-size: 0.78rem; font-family: var(--mono); letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); }
        .sum-row { display: flex; justify-content: space-between; font-size: 0.95rem; }
        .sum-row.muted { color: var(--muted); font-size: 0.85rem; }
        .sum-divider { height: 1px; background: var(--border); margin: 4px 0; }
        .sum-row.total { font-size: 1.3rem; font-weight: 800; }
        .sum-row.total span:last-child { color: var(--volt); }
        .co { width: 100%; margin-top: 8px; }
        .finance { font-size: 0.78rem; color: var(--muted); margin: 0; line-height: 1.5; }
        .keep { font-size: 0.85rem; color: var(--muted); text-align: center; }
        .keep:hover { color: var(--volt); }
        .err { color: var(--danger); font-size: 0.85rem; margin: 0; }
        .loading { color: var(--muted); text-align: center; padding: 60px 0; }
        .empty { text-align: center; padding: 60px 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .empty-bolt { font-size: 3rem; filter: drop-shadow(0 0 14px rgba(204,255,0,0.5)); }
        .empty h2 { font-size: 1.5rem; }
        .empty p { color: var(--muted); max-width: 40ch; }
        .empty .btn { margin-top: 10px; }
        @media (max-width: 820px) {
          .cart-layout { grid-template-columns: 1fr; }
          .summary { position: static; }
        }
      `}</style>
    </div>
  );
}
