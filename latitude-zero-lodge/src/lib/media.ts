// Standalone Wix Media URLs (decorative / hero / gallery imagery not tied to a CMS row).
const B = "https://static.wixstatic.com/media/";
export const MEDIA = {
  hero: B + "f38834_8eb3dfdd08bd4058b5b18614dade3f03~mv2.png",
  landscape: B + "f38834_6c80c69cb93043a583602baa3ae0115a~mv2.png",
  lineDetail: B + "f38834_2622d8ae80054cf99cd81614d0cdc272~mv2.png",
  lodgeExterior: B + "f38834_e6c4d219e39745fbbc178c178e4ff7f1~mv2.png",
  expYoga: B + "f38834_78a55ee4c0c14e71bcd881cfc9f9f988~mv2.png",
  expCanopy: B + "f38834_dcbdcb4165b74d0f869639207cfe2c60~mv2.png",
  expNightSky: B + "f38834_2f54f75945674f9eb9d594326bf8b959~mv2.png",
  expBirdsong: B + "f38834_611ce6248f824c5cb941f10f6fe98cda~mv2.png",
  roomLoft: B + "f38834_152c27c37cb44663bb663c4fbca239a8~mv2.png",
  roomNorth: B + "f38834_2e649ac190a3400fa9612469d7292570~mv2.png",
  roomSouth: B + "f38834_8f5a6755afb14affae29611114bb998c~mv2.png",
  roomCasita: B + "f38834_e689ebf7897046fc85312421c6088bfc~mv2.png",
  roomSolstice: B + "f38834_9b9c95317a384b54bc381a16ff0ccf6b~mv2.png",
  roomBungalow: B + "f38834_008f0be8cc664d39a2abfb2ed66cfa6a~mv2.png",
};

// A curated gallery set (min 6) — mixes property, rooms, forest, and guest moments.
export const GALLERY: { src: string; alt: string }[] = [
  { src: MEDIA.hero, alt: "The lodge at golden hour with the equator line crossing the property" },
  { src: MEDIA.landscape, alt: "Cloud forest valley wrapped in morning fog" },
  { src: MEDIA.expYoga, alt: "Sunrise yoga mats laid across the equator line" },
  { src: MEDIA.roomLoft, alt: "The Equator Loft with its gold stripe crossing the floor" },
  { src: MEDIA.expCanopy, alt: "The suspended canopy walkway through the cloud forest" },
  { src: MEDIA.lineDetail, alt: "The painted gold equator line and inlaid compass rose" },
  { src: MEDIA.roomBungalow, alt: "The Hemisphere Bungalow's plunge pool split across two hemispheres" },
  { src: MEDIA.expNightSky, alt: "Telescopes set up under the equatorial night sky" },
  { src: MEDIA.roomCasita, alt: "The Cloud Forest Casita nestled among the trees" },
  { src: MEDIA.lodgeExterior, alt: "Rammed-earth and reclaimed-timber lodge exterior" },
  { src: MEDIA.expBirdsong, alt: "A misty forest trail at dawn on the birdsong walk" },
  { src: MEDIA.roomSolstice, alt: "The Solstice Suite with its skylight and soaking tub" },
];
