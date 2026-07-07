import { useMemo, useState } from "react";

type Variant = {
  variantId: string;
  choices: Record<string, string>;
  price: string;
  compareAt: string | null;
  inStock: boolean;
};
type Option = { name: string; choices: string[] };

function money(a?: string | null) {
  if (!a) return "";
  const n = Number(a);
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function AddToCart({
  productId,
  productName,
  options,
  variants,
}: {
  productId: string;
  productName: string;
  options: Option[];
  variants: Variant[];
}) {
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(options.map((o) => [o.name, o.choices[0]]))
  );
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "adding" | "added" | "error">("idle");

  const variant = useMemo(() => {
    if (!options.length) return variants[0];
    return (
      variants.find((v) => options.every((o) => v.choices[o.name] === selected[o.name])) ??
      variants[0]
    );
  }, [selected, options, variants]);

  const inStock = variant?.inStock ?? false;

  async function add() {
    if (!variant || !inStock) return;
    setStatus("adding");
    try {
      const res = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, variantId: variant.variantId, quantity: qty }),
      });
      if (!res.ok) throw new Error("add failed");
      const data = await res.json();
      window.dispatchEvent(new CustomEvent("cart:updated", { detail: { count: data?.count } }));
      setStatus("added");
      setTimeout(() => setStatus("idle"), 2200);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2600);
    }
  }

  return (
    <div className="atc">
      {options.map((o) => (
        <div className="opt" key={o.name}>
          <div className="opt-head">
            <span className="opt-name">{o.name}</span>
            <span className="opt-val">{selected[o.name]}</span>
          </div>
          <div className="opt-choices">
            {o.choices.map((c) => {
              const trial = { ...selected, [o.name]: c };
              const match = variants.find((v) =>
                options.every((oo) => v.choices[oo.name] === trial[oo.name])
              );
              const soldOut = match ? !match.inStock : false;
              return (
                <button
                  key={c}
                  type="button"
                  className={`chip ${selected[o.name] === c ? "on" : ""} ${soldOut ? "so" : ""}`}
                  onClick={() => setSelected(trial)}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="price-row">
        <div className="price">
          {money(variant?.price)}
          {variant?.compareAt && <span className="strike">{money(variant.compareAt)}</span>}
        </div>
        <span className={`pill ${inStock ? "in-stock" : "out"}`}>{inStock ? "In stock" : "Sold out"}</span>
      </div>

      <div className="buy-row">
        <div className="qty" role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
          <span>{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase">+</button>
        </div>
        <button
          type="button"
          className="btn btn-primary add"
          disabled={!inStock || status === "adding"}
          onClick={add}
        >
          {status === "adding" ? "Adding…" : status === "added" ? "Added ✓" : inStock ? "Add to cart" : "Sold out"}
        </button>
      </div>

      {status === "error" && <p className="err">Something went wrong. Please try again.</p>}
      {status === "added" && (
        <p className="ok">
          Added to cart. <a href="/cart">View cart →</a>
        </p>
      )}

      <style>{`
        .atc { display: flex; flex-direction: column; gap: 22px; }
        .opt { display: flex; flex-direction: column; gap: 10px; }
        .opt-head { display: flex; justify-content: space-between; align-items: baseline; }
        .opt-name { font-family: var(--mono); font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }
        .opt-val { font-weight: 700; font-size: 0.9rem; }
        .opt-choices { display: flex; flex-wrap: wrap; gap: 10px; }
        .chip {
          font-family: var(--mono);
          font-size: 0.82rem;
          font-weight: 600;
          padding: 0.6em 1em;
          border-radius: 10px;
          border: 1px solid var(--border-strong);
          background: var(--surface);
          color: var(--text);
          cursor: pointer;
          transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
        }
        .chip:hover { border-color: var(--volt); }
        .chip.on { border-color: var(--volt); background: rgba(204, 255, 0, 0.12); color: var(--volt); }
        .chip.so { opacity: 0.45; text-decoration: line-through; }
        .price-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
        .price { font-size: 1.9rem; font-weight: 800; color: var(--volt); display: flex; align-items: baseline; gap: 12px; }
        .price .strike { font-size: 1.05rem; }
        .buy-row { display: flex; gap: 14px; align-items: stretch; }
        .qty {
          display: inline-flex;
          align-items: center;
          border: 1px solid var(--border-strong);
          border-radius: var(--radius-sm);
          overflow: hidden;
        }
        .qty button {
          width: 44px;
          height: 100%;
          background: var(--surface);
          border: none;
          color: var(--text);
          font-size: 1.2rem;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .qty button:hover { background: var(--surface-2); color: var(--volt); }
        .qty span { min-width: 40px; text-align: center; font-family: var(--mono); font-weight: 700; }
        .add { flex: 1; }
        .err { color: var(--danger); font-size: 0.88rem; margin: 0; }
        .ok { color: var(--volt); font-size: 0.88rem; margin: 0; }
        .ok a { text-decoration: underline; }
      `}</style>
    </div>
  );
}
