// Static site constants + seeded schema carve-outs (names/keys only — content is queried live).
export const SITE = {
  name: "Latitude Zero Lodge",
  tagline: "Sleep with one foot in each hemisphere",
  email: "hello@latitudezerolodge.com",
  phone: "+593 2 234 5678",
  phoneHref: "+59322345678",
  address: "Km 78 Via Calacali-La Independencia, San Antonio de Pichincha, Ecuador",
  lat: 0.0,
  lng: -78.4558,
  coords: "0°00′00″ N · 78°27′W",
  instagram: "https://instagram.com/latitudezerolodge",
  facebook: "https://facebook.com/latitudezerolodge",
  x: "https://x.com/lat0lodge",
  headless: "https://www.wix.com/lp-en/headless",
};

// Seeded backend schema (structural — safe to bind; content stays live).
export const CONTACT_FORM_ID = "d59ec4d5-a8a6-43f6-9fa2-b37daeedce41";
export const BOOKING_APP_ID = "13d21c63-b5ec-5912-8397-c3a5ddb27a97";
export const STAFF_RESOURCE_TYPE_ID = "1cd44cf8-756f-41c3-bd90-3e2ffcaf1155";

export const NAV = [
  { label: "Rooms", href: "/rooms" },
  { label: "Experiences", href: "/experiences" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
