import { SITE } from "./site";

export const FAQ = [
  {
    q: "How do I get to the lodge from Quito?",
    a: "We arrange private shuttle transfers from Quito's Mariscal Sucre Airport or any city hotel. The drive is about 2.5 hours through the highlands. Transfer cost is included with stays of 3 nights or more.",
  },
  {
    q: "Is the equator line real or symbolic?",
    a: "The line on our property was GPS-surveyed to sub-meter accuracy. It is the actual equatorial parallel, not the tourist marker 200 meters away on the highway. Your certificate is stamped at the real coordinates.",
  },
  {
    q: "What should I pack?",
    a: "Layers. At 2,800 meters the mornings are cool and the midday sun is strong. Bring a rain jacket, sturdy walking shoes for the forest trails, and sunscreen. We provide yoga mats and binoculars.",
  },
  {
    q: "Can I book just an experience without staying?",
    a: "Day visitors can book individual experiences like the canopy walk or sunrise yoga through our Experiences page. The Solar Noon Certificate Ceremony is included free with any overnight stay.",
  },
  {
    q: "Is the lodge family-friendly?",
    a: "Children of all ages are welcome. The North Wing family cabin sleeps four, and the canopy walk has a lower-height option for children under 10. We do not have a dedicated kids program, but the forest and the equator line tend to keep them busy.",
  },
  {
    q: "What is your cancellation policy?",
    a: "Free cancellation up to 7 days before your arrival date. Cancellations within 7 days are charged one night's rate. Experiences can be rescheduled up to 24 hours in advance at no cost.",
  },
];

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function lodgingJsonLd(url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE.name,
    description:
      "An eco-lodge straddling the GPS-surveyed equator line in Ecuador's cloud forest, with rooms in both hemispheres and a solar-noon certificate ceremony.",
    url,
    email: SITE.email,
    telephone: SITE.phone,
    priceRange: "$$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Km 78 Via Calacali-La Independencia",
      addressLocality: "San Antonio de Pichincha",
      addressRegion: "Pichincha",
      addressCountry: "EC",
    },
    geo: { "@type": "GeoCoordinates", latitude: 0.0, longitude: SITE.lng },
    sameAs: [SITE.instagram, SITE.facebook, SITE.x],
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "GPS-surveyed equator line" },
      { "@type": "LocationFeatureSpecification", name: "Cloud forest conservation corridor" },
      { "@type": "LocationFeatureSpecification", name: "Sunrise yoga on the equator" },
    ],
  };
}
