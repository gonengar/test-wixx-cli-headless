import { useEffect, useMemo, useState } from "react";
import { services, availabilityTimeSlots, bookings } from "@wix/bookings";
import { createCart, calculateCart, placeOrder } from "@wix/auto_sdk_ecom_cart-v-2";
import { redirects } from "@wix/redirects";
import { forms } from "@wix/forms";

const BOOKING_APP_ID = "13d21c63-b5ec-5912-8397-c3a5ddb27a97";
const STAFF_RESOURCE_TYPE_ID = "1cd44cf8-756f-41c3-bd90-3e2ffcaf1155";
const TZ = "America/Guayaquil";

type Field = { target: string; label: string; type: string };
type Slot = { localStartDate: string; localEndDate: string; scheduleId: string };

function localStr(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
function dayLabel(iso: string): string {
  const d = new Date(iso.replace(/Z?$/, ""));
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
function timeLabel(iso: string): string {
  const d = new Date(iso.replace(/Z?$/, ""));
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function BookingWidget({ slug }: { slug: string }) {
  const [phase, setPhase] = useState<"loading" | "slots" | "form" | "working" | "done" | "error">("loading");
  const [msg, setMsg] = useState("");
  const [service, setService] = useState<any>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const { items } = await services
          .queryServices({ conditionalFields: ["STAFF_MEMBER_DETAILS"] })
          .eq("mainSlug.name", slug)
          .eq("appId", BOOKING_APP_ID)
          .limit(1)
          .find();
        const svc = items?.[0];
        if (!svc) { setPhase("error"); setMsg("This experience is not available right now."); return; }
        setService(svc);

        // form fields (schema-driven)
        let f: Field[] = [];
        try {
          const formId = svc.form?._id;
          if (formId) {
            const { formSummary } = await forms.getFormSummary(formId);
            f = (formSummary?.fields ?? [])
              .filter((x: any) => !x.deleted)
              .filter((x: any) => ["STRING", "EMAIL", "PHONE", "NUMBER", "URL"].includes(x.type))
              .map((x: any) => ({ target: x.target, label: x.label || x.target, type: x.type }));
          }
        } catch { /* fall through to defaults */ }
        if (!f.length) {
          f = [
            { target: "first_name", label: "First name", type: "STRING" },
            { target: "last_name", label: "Last name", type: "STRING" },
            { target: "email", label: "Email", type: "EMAIL" },
          ];
        }
        setFields(f);

        // availability — next 21 days
        const from = new Date();
        const to = new Date(Date.now() + 21 * 86400000);
        const { timeSlots } = await availabilityTimeSlots.listAvailabilityTimeSlots({
          serviceId: svc._id,
          fromLocalDate: localStr(from),
          toLocalDate: localStr(to),
          timeZone: TZ,
          bookable: true,
          cursorPaging: { limit: 60 },
        } as any);
        const s: Slot[] = (timeSlots ?? [])
          .filter((t: any) => t.localStartDate)
          .map((t: any) => ({ localStartDate: t.localStartDate, localEndDate: t.localEndDate, scheduleId: t.scheduleId }));
        setSlots(s);
        setPhase("slots");
      } catch (e: any) {
        console.error(e);
        setPhase("error");
        setMsg("We could not load availability. Please send us an inquiry and we'll arrange it.");
      }
    })();
  }, [slug]);

  const grouped = useMemo(() => {
    const g: Record<string, Slot[]> = {};
    for (const s of slots) {
      const day = s.localStartDate.slice(0, 10);
      (g[day] ||= []).push(s);
    }
    return Object.entries(g).slice(0, 7);
  }, [slots]);

  function paymentOption(svc: any): string {
    const o = svc?.payment?.options || {};
    if (o.online && !o.inPerson) return "ONLINE";
    if (!o.online && o.inPerson) return "OFFLINE";
    return "ONLINE";
  }

  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !service) return;
    setPhase("working");
    setMsg("");
    try {
      const selectedPaymentOption = paymentOption(service);
      const created = await bookings.createBooking(
        {
          selectedPaymentOption,
          totalParticipants: 1,
          bookedEntity: {
            slot: {
              serviceId: service._id,
              scheduleId: selected.scheduleId,
              startDate: selected.localStartDate,
              endDate: selected.localEndDate,
              timezone: TZ,
              resourceSelections: [{ resourceTypeId: STAFF_RESOURCE_TYPE_ID, selectionMethod: "ANY_RESOURCE" }],
              location: { locationType: "OWNER_BUSINESS" },
            },
          },
        } as any,
        { formSubmission: values } as any
      );
      const bookingId = (created as any).booking._id;

      const cart = await createCart({
        catalogItems: [{ quantity: 1, catalogReference: { catalogItemId: bookingId, appId: BOOKING_APP_ID } }],
        cart: { source: { channelType: "WEB" } },
      } as any);
      const cartId = (cart as any)._id;
      const { summary } = await calculateCart(cartId);
      const total = Number((summary as any)?.priceSummary?.total?.amount ?? 0);

      const checkoutRequired = selectedPaymentOption === "ONLINE" && total > 0;
      if (checkoutRequired) {
        const origin = window.location.origin;
        const { redirectSession } = await redirects.createRedirectSession({
          ecomCheckout: { checkoutId: cartId },
          callbacks: { postFlowUrl: `${origin}/experiences` },
        } as any);
        window.location.href = (redirectSession as any).fullUrl;
        return;
      } else {
        await placeOrder(cartId);
        setPhase("done");
      }
    } catch (err: any) {
      console.error(err);
      setPhase("form");
      setMsg("That time may have just been taken. Try another slot, or send us an inquiry.");
    }
  }

  if (phase === "loading") return <div className="booking-box"><p className="muted">Loading available times…</p></div>;
  if (phase === "error") return <div className="booking-box"><div className="alert alert--err">{msg}</div><a className="btn btn--ghost" href="/contact">Send an inquiry</a></div>;
  if (phase === "done")
    return (
      <div className="booking-box">
        <div className="alert alert--ok"><strong>You're on the list.</strong><p style={{ margin: ".4rem 0 0" }}>Your spot is reserved. We'll confirm by email with everything you need to bring.</p></div>
      </div>
    );

  return (
    <div className="booking-box">
      {msg && <div className="alert alert--err">{msg}</div>}
      <h3 style={{ marginTop: 0 }}>Reserve a spot</h3>

      {slots.length === 0 && (
        <div>
          <p className="muted">No open times in the next three weeks. Day visitors can request a session directly.</p>
          <a className="btn btn--primary" href="/contact">Send an inquiry</a>
        </div>
      )}

      {slots.length > 0 && (
        <>
          <p className="muted" style={{ fontSize: ".9rem" }}>Pick a time (lodge local time):</p>
          <div className="slot-days">
            {grouped.map(([day, list]) => (
              <div key={day} className="slot-day">
                <div className="slot-day__label">{dayLabel(day + "T00:00:00")}</div>
                <div className="slot-times">
                  {list.slice(0, 8).map((s) => (
                    <button
                      key={s.localStartDate}
                      type="button"
                      className={`slot-btn${selected?.localStartDate === s.localStartDate ? " is-selected" : ""}`}
                      onClick={() => { setSelected(s); setPhase("form"); }}
                    >
                      {timeLabel(s.localStartDate)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {selected && (
            <form onSubmit={book} style={{ marginTop: "1.3rem", borderTop: "1px solid var(--border)", paddingTop: "1.2rem" }}>
              <p style={{ fontWeight: 500, margin: "0 0 .8rem" }}>
                {dayLabel(selected.localStartDate)} · {timeLabel(selected.localStartDate)}
              </p>
              {fields.map((f) => (
                <div className="field" key={f.target}>
                  <label htmlFor={`bk-${f.target}`}>{f.label}</label>
                  <input
                    id={`bk-${f.target}`}
                    name={f.target}
                    type={f.type === "EMAIL" ? "email" : f.type === "PHONE" ? "tel" : f.type === "NUMBER" ? "number" : "text"}
                    required={["first_name", "last_name", "email"].includes(f.target)}
                    value={values[f.target] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [f.target]: e.target.value }))}
                  />
                </div>
              ))}
              <button className="btn btn--primary btn--block" type="submit" disabled={phase === "working"}>
                {phase === "working" ? "Reserving…" : "Confirm reservation"}
              </button>
              <p className="form-note" style={{ marginTop: ".7rem" }}>Experiences can be rescheduled up to 24 hours in advance at no cost.</p>
            </form>
          )}
        </>
      )}
    </div>
  );
}
