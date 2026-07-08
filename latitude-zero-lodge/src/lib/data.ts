// SSR data access — Wix CMS (Wix Data) + Bookings. Managed-Astro auto-authenticates:
// no client, no OAuthStrategy. Every call is guarded so a backend hiccup degrades gracefully.
import { items } from "@wix/data";
import { services } from "@wix/bookings";
import { media } from "@wix/sdk";
import { BOOKING_APP_ID } from "./site";

export type Room = {
  _id: string;
  name: string;
  wing: string;
  nightlyRate: number;
  maxGuests: number;
  description: string;
  amenities: string[];
  image?: string;
  order?: number;
};

export type Testimonial = {
  _id: string;
  name: string;
  country: string;
  quote: string;
  detail: string;
  rating: number;
};

export type Experience = {
  _id: string;
  name: string;
  description: string;
  tagLine: string;
  slug: string;
  durationMinutes: number;
  price: string | null; // null => free
  currency: string;
};

// Resolve a Wix image field to a usable URL (handles wix:image:// and plain https).
export function imgUrl(v: any, w = 1000, h = 750): string {
  if (!v) return "";
  if (typeof v === "string") {
    if (v.startsWith("wix:image://")) return media.getScaledToFillImageUrl(v, w, h, {});
    return v;
  }
  return v?.url ?? "";
}

let _rooms: Room[] | null = null;
export async function getRooms(): Promise<Room[]> {
  if (_rooms) return _rooms;
  try {
    const { items: rows } = await items.query("Rooms").ascending("order").limit(50).find();
    _rooms = rows.map((r: any) => ({
      _id: r._id,
      name: r.name,
      wing: r.wing,
      nightlyRate: r.nightlyRate,
      maxGuests: r.maxGuests,
      description: r.description,
      amenities: Array.isArray(r.amenities) ? r.amenities : [],
      image: r.image,
      order: r.order,
    }));
    return _rooms;
  } catch (e) {
    console.error("getRooms failed", e);
    return [];
  }
}

let _testimonials: Testimonial[] | null = null;
export async function getTestimonials(): Promise<Testimonial[]> {
  if (_testimonials) return _testimonials;
  try {
    const { items: rows } = await items.query("Testimonials").ascending("order").limit(20).find();
    _testimonials = rows.map((r: any) => ({
      _id: r._id,
      name: r.name,
      country: r.country,
      quote: r.quote,
      detail: r.detail,
      rating: r.rating ?? 5,
    }));
    return _testimonials;
  } catch (e) {
    console.error("getTestimonials failed", e);
    return [];
  }
}

let _origin: { heading: string; body: string } | null = null;
export async function getOriginStory(): Promise<{ heading: string; body: string } | null> {
  if (_origin) return _origin;
  try {
    const { items: rows } = await items.query("OriginStory").limit(1).find();
    if (!rows.length) return null;
    _origin = { heading: rows[0].heading, body: rows[0].body };
    return _origin;
  } catch (e) {
    console.error("getOriginStory failed", e);
    return null;
  }
}

function slugOf(s: any): string {
  const ms = s.mainSlug?.name || s.supportedSlugs?.[0]?.name;
  if (ms) return ms;
  return String(s.name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

let _experiences: Experience[] | null = null;
export async function getExperiences(): Promise<Experience[]> {
  if (_experiences) return _experiences;
  try {
    const { items: rows } = await services
      .queryServices({ conditionalFields: ["STAFF_MEMBER_DETAILS"] })
      .eq("appId", BOOKING_APP_ID)
      .limit(100)
      .find();
    _experiences = rows
      .filter((s: any) => !s.hidden)
      .map((s: any) => {
        const price = s.payment?.fixed?.price?.value ?? null;
        return {
          _id: s._id,
          name: s.name,
          description: s.description ?? "",
          tagLine: s.tagLine ?? "",
          slug: slugOf(s),
          durationMinutes: s.schedule?.availabilityConstraints?.sessionDurations?.[0] ?? 60,
          price: price,
          currency: s.payment?.fixed?.price?.currency ?? "USD",
        };
      });
    return _experiences;
  } catch (e) {
    console.error("getExperiences failed", e);
    return [];
  }
}

export async function getExperienceBySlug(slug: string): Promise<Experience | null> {
  const all = await getExperiences();
  return all.find((e) => e.slug === slug) ?? null;
}

export function fmtDuration(min: number): string {
  if (min >= 60) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m ? `${h} hr ${m} min` : `${h} hr`;
  }
  return `${min} min`;
}

export function fmtPrice(price: string | null, currency = "USD"): string {
  if (price == null) return "Free with stay";
  const n = Number(price);
  const sym = currency === "USD" ? "$" : "";
  return `${sym}${n % 1 === 0 ? n.toFixed(0) : n.toFixed(2)}`;
}
