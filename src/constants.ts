export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description: string;
  category: "Culture" | "Nature" | "History" | "Community";
  image: string;
  ethicalHighlight: string;
}

export const locations: Location[] = [
  {
    id: "sigiriya",
    name: "Sigiriya Rock Fortress",
    lat: 7.957,
    lng: 80.7603,
    description: "An ancient rock fortress and palace ruin in the central Matale District.",
    category: "History",
    image: "https://picsum.photos/seed/sigiriya/800/600",
    ethicalHighlight: "Supports local archaeological preservation and community guides."
  },
  {
    id: "kandy-temple",
    name: "Temple of the Sacred Tooth Relic",
    lat: 7.2936,
    lng: 80.6413,
    description: "A Buddhist temple in the city of Kandy, which houses the relic of the tooth of the Buddha.",
    category: "Culture",
    image: "https://picsum.photos/seed/kandy/800/600",
    ethicalHighlight: "Strict adherence to traditional Buddhist customs and dress codes."
  },
  {
    id: "ella-nine-arch",
    name: "Nine Arch Bridge, Ella",
    lat: 6.8768,
    lng: 81.0608,
    description: "A massive bridge built with only bricks, stones, and cement without a single piece of steel.",
    category: "Nature",
    image: "https://picsum.photos/seed/ella/800/600",
    ethicalHighlight: "Promotes eco-friendly train travel and local hiking trails."
  },
  {
    id: "galle-fort",
    name: "Galle Dutch Fort",
    lat: 6.0263,
    lng: 80.2168,
    description: "A historical, archaeological and architectural heritage monument.",
    category: "History",
    image: "https://picsum.photos/seed/galle/800/600",
    ethicalHighlight: "Preserves colonial architecture while supporting local artisan shops."
  },
  {
    id: "udawalawe",
    name: "Udawalawe National Park",
    lat: 6.4741,
    lng: 80.8911,
    description: "A major eco-tourism destination in Sri Lanka, known for its wild elephants.",
    category: "Nature",
    image: "https://picsum.photos/seed/safari/800/600",
    ethicalHighlight: "Ethical wildlife viewing and support for the Elephant Transit Home."
  }
];

export const phrases = [
  { english: "Hello / May you live long", sinhala: "Ayubowan", tamil: "Vanakkam" },
  { english: "Thank you", sinhala: "Istuti", tamil: "Nandri" },
  { english: "Please", sinhala: "Karunakarala", tamil: "Thayavu seithu" },
  { english: "Yes", sinhala: "Ow", tamil: "Aamaam" },
  { english: "No", sinhala: "Nae", tamil: "Illai" },
  { english: "How are you?", sinhala: "Kohomada?", tamil: "Eppadi irukkinga?" },
];
