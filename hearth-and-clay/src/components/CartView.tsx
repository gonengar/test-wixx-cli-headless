import { useEffect, useState } from "react";

type Line = {
  id: string;
  name: string;
  variant: string;
  quantity: number;
  price: string;
  lineTotal: string;
  image: string;
  gradient: string;
};

type Cart = { items: Line[]; count: number; subtotal: string; currency: string };

function money(n: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}

export default function CartView() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/cart", { headers: { accept: "application/json" } });
      setCart(await res.json());
    } catch {
      setCart({ items: [], count: 0, subtotal: "0", currency: "USD" });
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function change(id: string, quantity: number) {
    setBusy(true);
    setError("");
    try {
      await fetch("/api/cart", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lineItemId: id, quantity }),
      });
      await load();
      window.dispatchEvent(new CustomEvent("cart:updated"));
    } catch {
      setError("Could not update the cart.");
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setCheckingOut(true);
    setError("");
    try {
      const res = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ origin: window.location.origin }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error("checkout failed");
      window.location.href = data.url;
    } catch {
      setError("Could not start checkout. Please try again.");
      setCheckingOut(false);
    }
  }

  if (!cart) return <p className="cart-loading">Loading your cart…</p>;

  if (!cart.items.length)
    return (
      <div className="cart-empty">
        <p>Your cart is empty.</p>
        <a href="/shop" className="btn">Browse the collection</a>
      </div>
    );

  const subtotal = Number(cart.subtotal || 0);

  return (
    <div className="cart-grid">
      <ul className="cart-lines">
        {cart.items.map((li) => (
          <li className="cart-line" key={li.id}>
            <div className="cart-thumb" style={{ background: li.image ? undefined : li.gradient }}>
              {li.image ? <img src={li.image} alt={li.name} /> : <span className="cart-thumb-mark" aria-hidden="true" />}
            </div>
            <div className="cart-line-main">
              <div className="cart-line-name">{li.name}</div>
              {li.variant && <div className="cart-line-variant">{li.variant}</div>}
              <div className="qty small">
                <button type="button" disabled={busy} onClick={() => change(li.id, li.quantity - 1)} aria-label="Decrease">–</button>
                <span>{li.quantity}</span>
                <button type="button" disabled={busy} onClick={() => change(li.id, li.quantity + 1)} aria-label="Increase">+</button>
                <button type="button" className="remove" disabled={busy} onClick={() => change(li.id, 0)}>Remove</button>
              </div>
            </div>
            <div className="cart-line-price">{li.lineTotal}</div>
          </li>
        ))}
      </ul>

      <aside className="cart-summary">
        <h2>Summary</h2>
        <div className="cart-summary-row">
          <span>Subtotal</span>
          <span>{money(subtotal, cart.currency)}</span>
        </div>
        <p class="cart-summary-note">Shipping &amp; taxes calculated at checkout.</p>
        <button className="btn btn--block" onClick={checkout} disabled={checkingOut || busy}>
          {checkingOut ? "Starting checkout…" : "Checkout"}
        </button>
        {error && <p className="cart-error">{error}</p>}
        <a href="/shop" className="cart-continue">← Continue shopping</a>
      </aside>

      <style>{`
        .cart-grid { display: grid; grid-template-columns: 1fr 340px; gap: 40px; align-items: start; }
        .cart-lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
        .cart-line { display: grid; grid-template-columns: 84px 1fr auto; gap: 18px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--line); }
        .cart-thumb { width: 84px; height: 84px; border-radius: var(--radius-sm); overflow: hidden; position: relative; display: flex; align-items: center; justify-content: center; }
        .cart-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .cart-thumb-mark { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 4px rgba(255,255,255,.35); }
        .cart-line-name { font-family: var(--font-display); font-size: 1.08rem; color: var(--charcoal); }
        .cart-line-variant { color: var(--muted); font-size: 0.9rem; margin-top: 2px; }
        .cart-line-price { font-weight: 500; white-space: nowrap; }
        .qty.small { margin-top: 10px; border: 1px solid var(--line); border-radius: 999px; width: max-content; background: var(--paper); }
        .qty.small button { width: 34px; height: 36px; border: none; background: none; cursor: pointer; font-size: 1rem; color: var(--charcoal); }
        .qty.small span { min-width: 22px; text-align: center; }
        .qty.small .remove { width: auto; padding: 0 14px; font-size: 0.82rem; color: var(--muted); border-left: 1px solid var(--line); }
        .qty.small .remove:hover { color: var(--clay-dark); }
        .cart-summary { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); padding: 26px; position: sticky; top: 88px; }
        .cart-summary h2 { font-size: 1.2rem; margin-bottom: 16px; }
        .cart-summary-row { display: flex; justify-content: space-between; font-size: 1.05rem; }
        .cart-summary-note { color: var(--muted); font-size: 0.85rem; margin: 8px 0 20px; }
        .cart-continue { display: inline-block; margin-top: 16px; color: var(--muted); font-size: 0.9rem; }
        .cart-continue:hover { color: var(--clay-dark); }
        .cart-error { color: var(--clay-dark); font-size: 0.9rem; margin-top: 12px; }
        .cart-empty { text-align: center; padding: 40px 0 20px; display: flex; flex-direction: column; gap: 18px; align-items: center; }
        .cart-loading { color: var(--muted); }
        @media (max-width: 820px) { .cart-grid { grid-template-columns: 1fr; } .cart-summary { position: static; } }
      `}</style>
    </div>
  );
}
