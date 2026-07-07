import { useEffect, useState } from "react";

export default function CartBadge() {
  const [count, setCount] = useState<number | null>(null);

  async function refresh() {
    try {
      const res = await fetch("/api/cart", { headers: { accept: "application/json" } });
      const data = await res.json();
      setCount(data?.count ?? 0);
    } catch {
      setCount(0);
    }
  }

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener("cart:updated", handler);
    return () => window.removeEventListener("cart:updated", handler);
  }, []);

  if (!count) return null;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 18,
        height: 18,
        padding: "0 5px",
        borderRadius: 999,
        background: "var(--clay-dark)",
        color: "#fff",
        fontSize: "0.72rem",
        fontWeight: 600,
        fontFamily: "var(--font-body)",
        lineHeight: 1,
      }}
    >
      {count}
    </span>
  );
}
