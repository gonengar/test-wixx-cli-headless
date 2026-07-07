import { useEffect, useState } from "react";

// Cart badge. Reads browser-scoped cart state from the backend API route, and
// live-updates when any island dispatches `cart:updated`. client:only — never SSR.
export default function CartButton() {
  const [count, setCount] = useState<number | null>(null);

  async function refresh() {
    try {
      const res = await fetch("/api/cart", { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const data = await res.json();
      setCount(data?.count ?? 0);
    } catch {
      /* leave prior count */
    }
  }

  useEffect(() => {
    refresh();
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.count === "number") setCount(detail.count);
      else refresh();
    };
    window.addEventListener("cart:updated", onUpdate);
    return () => window.removeEventListener("cart:updated", onUpdate);
  }, []);

  return (
    <span className="cart-btn">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 4h2l2.4 12.2a1 1 0 0 0 1 .8h8.5a1 1 0 0 0 1-.8L21 8H6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="20" r="1.4" fill="currentColor" />
        <circle cx="18" cy="20" r="1.4" fill="currentColor" />
      </svg>
      <span className="cart-label">Cart</span>
      {count !== null && count > 0 && <span className="cart-count">{count}</span>}
      <style>{`
        .cart-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border: 1px solid var(--border-strong);
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.82rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text);
          transition: border-color 0.15s ease, color 0.15s ease;
        }
        .cart-btn:hover { border-color: var(--volt); color: var(--volt); }
        .cart-count {
          display: inline-grid;
          place-items: center;
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          border-radius: 999px;
          background: var(--volt);
          color: #0a0a0a;
          font-family: var(--mono);
          font-size: 0.72rem;
          font-weight: 800;
        }
        @media (max-width: 640px) { .cart-label { display: none; } }
      `}</style>
    </span>
  );
}
