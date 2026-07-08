import { useState } from "react";

type Status = "idle" | "sending" | "ok" | "error";

export default function InquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed");
      setStatus("ok");
      form.reset();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <div className="alert alert--ok" role="status">
        <strong>Your inquiry is on its way.</strong>
        <p style={{ margin: ".4rem 0 0" }}>
          We will reply within 24 hours with availability and transfer details from Quito.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {status === "error" && (
        <div className="alert alert--err" role="alert">{error}</div>
      )}
      <div className="field">
        <label htmlFor="name">Full name <span aria-hidden="true" style={{ color: "var(--accent-deep)" }}>*</span></label>
        <input id="name" name="name" type="text" required autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="email">Email <span aria-hidden="true" style={{ color: "var(--accent-deep)" }}>*</span></label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="arrival_date">Arrival date</label>
          <input id="arrival_date" name="arrival_date" type="date" />
        </div>
        <div className="field">
          <label htmlFor="departure_date">Departure date</label>
          <input id="departure_date" name="departure_date" type="date" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="number_of_guests">Number of guests</label>
        <input id="number_of_guests" name="number_of_guests" type="number" min="1" max="12" defaultValue="2" />
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" placeholder="Which room or experience are you interested in? Any questions about transfers or the equator ceremony?"></textarea>
      </div>
      <button className="btn btn--primary btn--block" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send inquiry"}
      </button>
      <p className="form-note" style={{ marginTop: ".8rem" }}>
        No deposit required to inquire. We hold rooms for 48 hours after confirmation.
      </p>
    </form>
  );
}
