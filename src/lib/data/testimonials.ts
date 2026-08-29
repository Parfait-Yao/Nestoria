import type { Testimonial } from "@/lib/types";
import { getTestimonialPhoto } from "@/lib/data/photos";

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "tm-01",
    name: "Aya Kouassi",
    role: "Locataire à Cocody",
    city: "Abidjan",
    quote:
      "J'ai trouvé mon appartement en moins d'une semaine grâce à l'assistant IA. J'ai juste décrit ce que je cherchais et les résultats étaient étonnamment pertinents.",
    rating: 5,
    imageUrl: getTestimonialPhoto(0),
  },
  {
    id: "tm-02",
    name: "Moussa Diabaté",
    role: "Propriétaire, Riviera",
    city: "Abidjan",
    quote:
      "La plateforme centralise plusieurs agences sérieuses, ça m'a évité de démarcher chaque agence une par une. Contact direct et rapide.",
    rating: 5,
    imageUrl: getTestimonialPhoto(1),
  },
  {
    id: "tm-03",
    name: "Fatou Bamba",
    role: "Locataire à Yamoussoukro",
    city: "Yamoussoukro",
    quote:
      "Interface simple, filtres précis et carte interactive très pratique pour visualiser les quartiers avant de me déplacer.",
    rating: 4,
    imageUrl: getTestimonialPhoto(2),
  },
  {
    id: "tm-04",
    name: "Ibrahim Coulibaly",
    role: "Chef d'entreprise, Plateau",
    city: "Abidjan",
    quote:
      "J'ai loué un plateau de bureaux en quelques jours. L'agence a répondu très vite via la messagerie intégrée.",
    rating: 5,
    imageUrl: getTestimonialPhoto(3),
  },
  {
    id: "tm-05",
    name: "Nadège Kacou",
    role: "Locataire à Grand-Bassam",
    city: "Grand-Bassam",
    quote:
      "J'ai pu comparer plusieurs villas balnéaires de différentes agences au même endroit, un vrai gain de temps.",
    rating: 4,
    imageUrl: getTestimonialPhoto(4),
  },
];
