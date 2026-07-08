import { items } from "@wix/data";
import { media } from "@wix/sdk";

/**
 * Resolve a CMS image field to a usable URL.
 * - `wix:image://` identifiers are converted via the SDK media module.
 * - Absolute https URLs (our seeded Wix Media URLs) pass straight through.
 */
export function imgSrc(v: unknown, w = 1200, h = 800): string {
  if (!v) return "";
  if (typeof v === "string") {
    if (v.startsWith("wix:image://")) return media.getScaledToFillImageUrl(v, w, h, {});
    return v;
  }
  const anyV = v as { url?: string };
  return anyV?.url ?? "";
}

export type Room = {
  _id: string; name: string; wing: string; nightlyRate: number;
  maxGuests: number; amenities: string; description: string; photo?: string; order?: number;
};
export type Experience = {
  _id: string; name: string; duration: string; price: string; description: string; photo?: string; order?: number;
};
export type Testimonial = {
  _id: string; name: string; country: string; quote: string; detail: string; rating?: number; order?: number;
};
export type Origin = { _id: string; heading: string; body: string; photo?: string };

async function query<T>(collectionId: string, order?: string): Promise<T[]> {
  try {
    let q = items.query(collectionId);
    if (order) q = q.ascending(order);
    const res = await q.limit(100).find();
    return (res.items ?? []) as T[];
  } catch (e) {
    console.error(`[data] query failed for ${collectionId}:`, (e as Error)?.message);
    return [];
  }
}

export const getRooms = () => query<Room>("Rooms", "order");
export const getExperiences = () => query<Experience>("Experiences", "order");
export const getTestimonials = () => query<Testimonial>("Testimonials", "order");

export async function getOrigin(): Promise<Origin | null> {
  const rows = await query<Origin>("OriginStory");
  return rows[0] ?? null;
}
