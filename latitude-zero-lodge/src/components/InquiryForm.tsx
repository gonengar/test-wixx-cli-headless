import { useEffect, useState } from "react";

type Status = "idle" | "sending" | "ok" | "error";

export default function InquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [prefill, setPrefill] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const room = p.get("room");
    const exp = p.get("experience");
    if (room) setPrefill(`I'd like to inquire about the ${room}. `);
    else if (exp) setPrefill(`I'd like to reserve a spot for ${exp}. `);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await res.text());
      setStatus("ok");
      form.reset();
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <div className="inquiry-success" role="status">
        <div className="inquiry-success__mark" aria-hidden="true">✓</div>
        <h3>Your inquiry is on its way.</h3>
        <p>We will reply within 24 hours with availability and transfer details from Quito.</p>
        <button className="btn btn--ghost" onClick={() => setStatus("idle")}>Send another</button>
      </div>
    );
  }

  return (
    <form className="inquiry" onSubmit={onSubmit} noValidate>
      <div className="inquiry__row">
        <label className="field">
          <span>Name</span>
          <input name="name" type="text" required autoComplete="name" />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <div className="inquiry__row">
        <label className="field">
          <span>Arrival date</span>
          <input name="arrival_date" type="date" required />
        </label>
        <label className="field">
          <span>Departure date</span>
          <input name="departure_date" type="date" required />
        </label>
      </div>
      <label className="field">
        <span>Number of guests</span>
        <select name="number_of_guests" defaultValue="2">
          {["1", "2", "3", "4", "5", "6+"].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" rows={4} defaultValue={prefill}
          placeholder="Tell us about your trip — which room caught your eye, any experiences you'd like, questions about transfers…" />
      </label>
      {status === "error" && (
        <p className="inquiry__error" role="alert">Something went wrong sending your inquiry. Please try again, or email us at hello@latitudezerolodge.com.</p>
      )}
      <button className="btn btn--primary inquiry__submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send inquiry"}
      </button>
      <p className="inquiry__reassure muted">No deposit required to inquire. We hold rooms for 48 hours after confirmation.</p>

      <style>{`
        .inquiry { display: flex; flex-direction: column; gap: 1.1rem; }
        .inquiry__row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; }
        @media (max-width: 560px) { .inquiry__row { grid-template-columns: 1fr; } }
        .field { display: flex; flex-direction: column; gap: 0.4rem; }
        .field > span { font-size: 0.85rem; font-weight: 600; color: var(--color-text); letter-spacing: 0.02em; }
        .field input, .field select, .field textarea {
          font-family: var(--font-body); font-size: 1rem; color: var(--color-text);
          background: #fff; border: 1.5px solid var(--color-border); border-radius: 12px;
          padding: 0.75rem 0.9rem; width: 100%; transition: border-color 0.2s, box-shadow 0.2s;
        }
        .field textarea { resize: vertical; }
        .field input:focus, .field select:focus, .field textarea:focus {
          outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(0,95,115,0.14);
        }
        .inquiry__submit { min-height: 52px; margin-top: 0.3rem; }
        .inquiry__reassure { font-size: 0.85rem; margin: 0; }
        .inquiry__error { color: #a13b1e; font-size: 0.9rem; margin: 0; }
        .inquiry-success { text-align: center; padding: 2rem 1rem; display: flex; flex-direction: column; gap: 0.6rem; align-items: center; }
        .inquiry-success__mark { width: 60px; height: 60px; border-radius: 999px; background: var(--color-primary); color: #fff; font-size: 2rem; display: flex; align-items: center; justify-content: center; }
        .inquiry-success h3 { margin: 0.5rem 0 0; }
        .inquiry-success p { max-width: 44ch; color: var(--color-text-muted); }
      `}</style>
    </form>
  );
}
