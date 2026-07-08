// Wix Media URLs for AI-generated lodge imagery (permanent wixstatic.com URLs).
export const IMG: Record<string, string> = {
  hero: "https://static.wixstatic.com/media/f38834_e8d961cabcf841d8ac52a627637ee856~mv2.png",
  loft: "https://static.wixstatic.com/media/f38834_dd794abe4d8f471492e9fe59a270ca03~mv2.png",
  suite: "https://static.wixstatic.com/media/f38834_c4dd937821bd4ce49849dbc21647461c~mv2.png",
  cabin: "https://static.wixstatic.com/media/f38834_c595d26270fa4933bf7540d33d36b889~mv2.png",
  canopy: "https://static.wixstatic.com/media/f38834_318ea47b21c44ac2819f1111e50f810d~mv2.png",
  yoga: "https://static.wixstatic.com/media/f38834_9c6db214d9e04098a9e311a9578f0247~mv2.png",
  nightsky: "https://static.wixstatic.com/media/f38834_d64769ee4fb8444a9fb255e23ea8610f~mv2.png",
  path: "https://static.wixstatic.com/media/f38834_0d9a82fb0f514bf3864e4af358500c30~mv2.png",
  detail: "https://static.wixstatic.com/media/f38834_1372095066244e169d0189993cdcd0fc~mv2.png",
  ceremony: "https://static.wixstatic.com/media/f38834_63c4a1b3163443ffaf82da4feebe7ed7~mv2.png",
  hammock: "https://static.wixstatic.com/media/f38834_84afc874c70b4bffaa05428f7dca47e4~mv2.png",
  trail: "https://static.wixstatic.com/media/f38834_34fce36d7cee4c38a714d5b6dcf6551b~mv2.png",
};

// Fit a Wix Media URL to a requested box via the static CDN transform.
export function fit(url: string, w: number, h: number): string {
  if (!url) return "";
  if (url.includes("static.wixstatic.com/media/")) {
    return `${url}/v1/fill/w_${w},h_${h},al_c,q_85,usm_0.66_1.00_0.01,enc_auto/photo.png`;
  }
  return url;
}

// Gallery: at least 6 images across property / rooms / forest / guest moments.
export const GALLERY = [
  { key: "hero", alt: "Latitude Zero Lodge at golden hour with the equator line crossing the property" },
  { key: "canopy", alt: "Guests on the cloud forest canopy walkway among tall misty trees" },
  { key: "loft", alt: "The Equator Loft interior with a gold line running across the floor" },
  { key: "yoga", alt: "Sunrise yoga mats laid across the equator line on the outdoor deck" },
  { key: "path", alt: "A garden path and hemisphere marker post with the painted gold equator line" },
  { key: "nightsky", alt: "The night sky and Milky Way over the observatory deck" },
  { key: "suite", alt: "North Wing Suite terrace looking over the misty valley at dawn" },
  { key: "trail", alt: "A misty cloud forest trail at dawn with a colourful tanager" },
  { key: "hammock", alt: "A hammock on a timber terrace overlooking the cloud forest" },
  { key: "cabin", alt: "A cosy timber cabin interior with a wood-burning stove" },
  { key: "ceremony", alt: "The brass survey marker and Solar Noon certificate ceremony table" },
  { key: "detail", alt: "A compass rose inlaid in the entryway tile" },
];

// Experience slug -> image key (stable mapping; images are decorative).
export const EXP_IMG: Record<string, string> = {
  "equator-sunrise-yoga": "yoga",
  "solar-noon-certificate-ceremony": "ceremony",
  "cloud-forest-canopy-walk": "canopy",
  "equatorial-night-sky-session": "nightsky",
  "cloud-forest-dawn-bird-walk": "trail",
  "rammed-earth-conservation-tour": "path",
};

// Room name -> fallback image key (used if the CMS item has no image).
export const ROOM_IMG: Record<string, string> = {
  "Equator Loft": "loft",
  "North Wing Suite": "suite",
  "South Wing Cabin": "cabin",
  "North Wing Family Cabin": "hammock",
  "Equator Wing Cabana": "path",
  "South Wing Loft": "loft",
  "North Wing Valley Room": "suite",
  "Equator Wing Observatory Suite": "nightsky",
};
