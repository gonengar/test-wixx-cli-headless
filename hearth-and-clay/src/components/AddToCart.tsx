import { useMemo, useState } from "react";

type VariantOption = {
  variantId: string;
  choiceName: string | null;
  colorCode: string | null;
  inStock: boolean;
  price: string;
};

type Props = {
  productId: string;
  optionName: string | null;
  variants: VariantOption[];
};

export default function AddToCart({ productId, optionName, variants }: Props) {
  const firstAvailable = useMemo(
    () => variants.find((v) => v.inStock) ?? variants[0],
    [variants]
  );
  const [selected, setSelected] = useState<VariantOption | undefined>(firstAvailable);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "adding" | "added" | "error">("idle");

  const hasChoices = variants.length > 1 && variants.some((v) => v.choiceName);
  const active = selected ?? firstAvailable;
  const soldOut = !active || !active.inStock;

  async function add() {
    if (!active || soldOut) return;
    setStatus("adding");
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, variantId: active.variantId, quantity: qty }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error || "add failed");
      setStatus("added");
      window.dispatchEvent(new CustomEvent("cart:updated"));
      setTimeout(() => setStatus("idle"), 1800);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  return (
    <div className="atc">
      {hasChoices && (
        <div className="atc-field">
          <span className="atc-label">
            {optionName || "Option"}
            {active?.choiceName ? <em> — {active.choiceName}</em> : null}
          </span>
          <div className="atc-choices">
            {variants.map((v) => {
              const isSel = active?.variantId === v.variantId;
              return (
                <button
                  key={v.variantId}
                  type="button"
                  className={`chip${isSel ? " chip--on" : ""}${v.inStock ? "" : " chip--oos"}`}
                  onClick={() => setSelected(v)}
                  disabled={!v.inStock}
                  title={v.inStock ? v.choiceName || "" : `${v.choiceName || ""} — sold out`}
                >
                  {v.colorCode && (
                    <span className="chip-dot" style={{ background: v.colorCode }} aria-hidden="true" />
                  )}
                  {v.choiceName || "Default"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="atc-row">
        <div className="qty" role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">–</button>
          <span aria-live="polite">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase">+</button>
        </div>
        <button className="btn btn--block" onClick={add} disabled={soldOut || status === "adding"}>
          {soldOut
            ? "Sold out"
            : status === "adding"
              ? "Adding…"
              : status === "added"
                ? "Added ✓"
                : "Add to cart"}
        </button>
      </div>
      {status === "error" && <p className="atc-error">Something went wrong — please try again.</p>}

      <style>{`
        .atc { display: flex; flex-direction: column; gap: 18px; }
        .atc-label { display:block; font-size: 0.82rem; color: var(--muted); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.1em; }
        .atc-label em { color: var(--charcoal); font-style: normal; text-transform: none; letter-spacing: 0; font-weight: 500; }
        .atc-choices { display: flex; flex-wrap: wrap; gap: 8px; }
        .chip {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: var(--font-body); font-size: 0.9rem;
          padding: 8px 14px; border-radius: 999px;
          border: 1.5px solid var(--line); background: var(--paper); color: var(--ink);
          cursor: pointer; transition: border-color .15s, background .15s;
        }
        .chip:hover { border-color: var(--clay); }
        .chip--on { border-color: var(--charcoal); background: var(--sand); }
        .chip--oos { opacity: .45; cursor: not-allowed; text-decoration: line-through; }
        .chip-dot { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.15); }
        .atc-row { display: flex; gap: 12px; align-items: stretch; }
        .qty { display: inline-flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; background: var(--paper); }
        .qty button { width: 40px; height: 44px; border: none; background: none; font-size: 1.15rem; cursor: pointer; color: var(--charcoal); }
        .qty span { min-width: 28px; text-align: center; font-weight: 500; }
        .atc-row .btn { flex: 1; height: 44px; }
        .atc-error { color: var(--clay-dark); font-size: 0.9rem; margin: 0; }
      `}</style>
    </div>
  );
}
