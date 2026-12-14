import mediaManifest from "../../public/media/manifest.json";
import type {
  Appointment,
  Category,
  GalleryItem,
  Offer,
  Review,
  Service,
  SiteSettings,
  Stylist,
} from "@/lib/types";

/**
 * SINGLE SOURCE OF TRUTH FOR CLIENT DETAILS & SEED DATA
 *
 * Confirmed Client Details:
 * - Name: GLOW LUSH SALON & MAKEOVER STUDIO
 *   (Logo artwork reads "Saloon and Make Over Studio"; site copy uses "Salon & Makeover Studio")
 * - Address: Siris Raju St, Brindavan Colony, Sriram Nagar, Benz Circle, Vijayawada, Andhra Pradesh 520010 (beside Sindhu Bhavan)
 * - Primary Phone / WhatsApp: 9963230751 (+91 99632 30751)
 * - Secondary Contact (INTERNAL ONLY — DO NOT DISPLAY PUBLICLY): 8522933008 (Santhosh)
 * - Primary Contact Person (from intake record): Molleti Jayastri
 * - Map Geo: lat 16.4978283, lng 80.6468011
 */
export const BRAND_CONFIG = {
  businessName: "GLOW LUSH SALON & MAKEOVER STUDIO",
  shortName: "Glow Lush",
  subtitle: "Salon & Makeover Studio",
  // Primary public contact
  phoneDisplay: "+91 99632 30751",
  phoneRaw: "9963230751",
  whatsappNumber: "919963230751",
  // Secondary contact stored for reference only — never rendered on public UI
  internalSecondaryContact: {
    name: "Santhosh", // TODO_CONFIRM
    phone: "8522933008",
  },
  primaryContactPerson: "Molleti Jayastri",
  address:
    "Siris Raju St, Brindavan Colony, Sriram Nagar, Benz Circle, Vijayawada, Andhra Pradesh 520010",
  landmark: "Beside Sindhu Bhavan",
  geo: {
    lat: 16.4978283,
    lng: 80.6468011,
  },
  googleMapsUrl:
    "https://www.google.com/maps/place/GLOW+LUSH+SALON+%26+MAKEOVER+STUDIO/@16.4978283,80.6468011,17z",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=16.4978283,80.6468011&z=17&output=embed",
  googleReviewUrl:
    "https://www.google.com/maps/place/GLOW+LUSH+SALON+%26+MAKEOVER+STUDIO/@16.4978283,80.6468011,17z",
  instagramUrl: "https://www.instagram.com/glowlushmakeoverstudio/",
  youtubeUrl: "https://www.youtube.com/@glowlushsaloonmakeoverstud4689/shorts",
  justdialUrl:
    "https://www.justdial.com/Vijayawada/Glow-Lush-Salon-Make-Over-Studio-Beside-Sindhu-Bhavan-Brindavan-Colony/0866PX866-X866-200310201554-Q3Y1_BZDET",
  footerCredit: "Website by Lichi Digital",
} as const;

export const DEFAULT_TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:30 PM",
  "03:00 PM",
  "04:30 PM",
  "06:00 PM",
  "07:30 PM",
] as const;

export const SEED_SETTINGS: SiteSettings = {
  businessName: BRAND_CONFIG.businessName,
  tagline: "Bridal Artistry, Hair Styling & Studio Makeovers in Vijayawada",
  // TODO_CONFIRM: Confirm exact salon opening hours and announcement copy with client
  announcementText:
    "Bridal & Festive Makeover Bookings Open • Benz Circle, Vijayawada • Call +91 99632 30751",
  phone: BRAND_CONFIG.phoneDisplay,
  whatsapp: BRAND_CONFIG.whatsappNumber,
  address: BRAND_CONFIG.address,
  landmark: BRAND_CONFIG.landmark,
  // TODO_CONFIRM: Confirm actual studio hours with client
  timings: "10:00 AM – 8:30 PM (Sample hours — confirm with studio)",
  heroHeadline: "Luminous Bridal Artistry & Signature Salon Care",
  heroSubheadline:
    "Bespoke bridal makeovers, saree & half-saree draping, luminous hair styling, and studio beauty rituals beside Sindhu Bhavan, Benz Circle.",
  instagramUrl: BRAND_CONFIG.instagramUrl,
  youtubeUrl: BRAND_CONFIG.youtubeUrl,
  justdialUrl: BRAND_CONFIG.justdialUrl,
  googleMapsUrl: BRAND_CONFIG.googleMapsUrl,
  googleReviewUrl: BRAND_CONFIG.googleReviewUrl,
};

// TODO_CONFIRM: Confirm exact service categories with client
export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-bridal",
    name: "Bridal & Occasion Makeup",
    slug: "bridal-makeup",
    description:
      "Traditional South Indian bridal, Christian white-gown bridal, engagement, and party makeovers.",
    imageUrl: "/media/photos/bridal-saree-2.webp",
    accent: "gold",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "cat-hair",
    name: "Haircut, Styling & Colour",
    slug: "hair-styling",
    description:
      "Precision cuts, glossy curls, blowouts, hair colour, and occasion hairstyling.",
    imageUrl: "/media/photos/hair-curls.webp",
    accent: "blush",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "cat-draping",
    name: "Saree & Half-Saree Draping",
    slug: "saree-draping",
    description:
      "Box-folded Kanjeevaram pleats, Langa Voni draping, floral hair adornment, and jewel pinning.",
    imageUrl: "/media/photos/saree-half-saree.webp",
    accent: "teal",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "cat-skin",
    name: "Skin, Facials & Beauty Rituals",
    slug: "skin-facials",
    description:
      "Glow facials, clean-ups, threading, waxing, and bridal Mehandi styling.",
    imageUrl: "/media/photos/bridal-gown-1.webp",
    accent: "yellow",
    sortOrder: 4,
    isActive: true,
  },
];

// TODO_CONFIRM: Sample service menu. Every price is intentionally null ("Ask for price") until client provides final rate card.
export const SEED_SERVICES: Service[] = [
  {
    id: "srv-bridal-makeup",
    categoryId: "cat-bridal",
    name: "Bridal Makeup",
    description:
      "Full bridal complexion prep, long-wear HD/airbrush finish, lash & eye artistry, and touch-up guidance (Sample description — confirm details).",
    imageUrl: "/media/photos/bridal-saree-2.webp",
    price: null,
    duration: "150 – 180 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "srv-christian-bridal",
    categoryId: "cat-bridal",
    name: "White Gown & Reception Makeover",
    description:
      "Soft luminous skin finish, sculpted eyes, veil & tiara placement for church weddings and evening receptions.",
    imageUrl: "/media/photos/bridal-gown-1.webp",
    price: null,
    duration: "120 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "srv-party-makeup",
    categoryId: "cat-bridal",
    name: "Party & Engagement Makeup",
    description:
      "Camera-ready occasion makeup tailored to your outfit, lighting, and skin tone.",
    imageUrl: "/media/photos/bridal-gown-2.webp",
    price: null,
    duration: "75 – 90 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "srv-hair-styling",
    categoryId: "cat-hair",
    name: "Hair Styling & Bouncy Curls",
    description:
      "Glossy soft waves, voluminous curls, bridal buns, or traditional jada styling.",
    imageUrl: "/media/photos/hair-curls.webp",
    price: null,
    duration: "45 – 60 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "srv-haircut",
    categoryId: "cat-hair",
    name: "Haircut & Finish",
    description:
      "Customised layers, textured short crops, trims, and blow-dry finish tailored to face shape.",
    imageUrl: "/media/photos/haircut-neon-wall.webp",
    price: null,
    duration: "45 mins",
    isPopular: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "srv-hair-colour",
    categoryId: "cat-hair",
    name: "Hair Colour & Highlights",
    description:
      "Global colour, root touch-ups, balayage, and glossy tones after a personalised strand consultation.",
    price: null,
    duration: "90 – 150 mins",
    isPopular: false,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "srv-saree-draping",
    categoryId: "cat-draping",
    name: "Saree & Half-Saree Draping",
    description:
      "Crisp pre-pleating, Kanjeevaram & Langa Voni draping, and secure jewellery setting.",
    imageUrl: "/media/photos/saree-half-saree.webp",
    price: null,
    duration: "45 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "srv-facial",
    categoryId: "cat-skin",
    name: "Facial & Radiance Clean-Up",
    description:
      "Refreshing skin ritual customised to hydration, brightening, or pre-event glow needs.",
    price: null,
    duration: "60 mins",
    isPopular: true,
    isActive: true,
    sortOrder: 8,
  },
  {
    id: "srv-waxing",
    categoryId: "cat-skin",
    name: "Waxing",
    description:
      "Hygienic studio waxing services with gentle soothing post-care.",
    price: null,
    duration: "30 – 60 mins",
    isPopular: false,
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "srv-threading",
    categoryId: "cat-skin",
    name: "Threading & Brow Shaping",
    description:
      "Clean, balanced brow shaping and upper-lip/facial threading.",
    price: null,
    duration: "15 mins",
    isPopular: false,
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "srv-mehandi",
    categoryId: "cat-skin",
    name: "Mehandi Art",
    description:
      "Bridal and festive henna designs coordinated upon prior booking.",
    imageUrl: "/media/photos/bridal-saree-1.webp",
    price: null,
    duration: "By design",
    isPopular: false,
    isActive: true,
    sortOrder: 11,
  },
];

// TODO_CONFIRM: Sample packages with price = null ("Ask for price") until client provides actual package rates
export const SEED_OFFERS: Offer[] = [
  {
    id: "off-muhurtham",
    title: "Signature Bridal Makeover Suite",
    subtitle: "Sample Package — Confirm inclusions & pricing with studio",
    description:
      "Complete bridal makeup, hairstyling, saree or gown draping, and accessory placement tailored for Muhurtham or church wedding ceremonies.",
    price: null,
    validity: "By prior appointment",
    imageUrl: "/media/photos/bridal-saree-1.webp",
    badge: "Sample Package",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "off-half-saree",
    title: "Half-Saree & Reception Glow",
    subtitle: "Sample Package — Confirm inclusions & pricing with studio",
    description:
      "Radiant occasion makeup paired with glossy waves or floral hair styling and crisp Langa Voni or saree draping.",
    price: null,
    validity: "Festive & ceremony bookings",
    imageUrl: "/media/photos/saree-half-saree.webp",
    badge: "Sample Package",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "off-hair-refresh",
    title: "Studio Haircut & Glossy Styling",
    subtitle: "Sample Package — Confirm inclusions & pricing with studio",
    description:
      "Consultation-led haircut or trim finished with signature bouncy curls or smooth blowout in our Benz Circle studio.",
    price: null,
    validity: "Walk-in & booked visits",
    imageUrl: "/media/photos/hair-curls.webp",
    badge: "Sample Package",
    isActive: true,
    sortOrder: 3,
  },
];

// TODO_CONFIRM: Confirm stylist names, titles, photos and bios with client
export const SEED_STYLISTS: Stylist[] = [
  {
    id: "sty-jayastri",
    name: "Molleti Jayastri",
    role: "Studio Lead & Makeover Artist (Sample Profile)",
    bio: "Primary studio contact leading bridal consultations, traditional saree & white-gown transformations, and personalised salon appointments at Benz Circle.",
    specialties: ["Bridal Makeup", "Saree Draping", "Hair Styling"],
    photoUrl: "/media/photos/bridal-saree-2.webp",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "sty-hair-team",
    name: "Senior Hair & Styling Specialist",
    role: "Sample Stylist Profile",
    bio: "Placeholder profile for the salon's hair cutting, colouring, and curl styling specialist. Update name, photo, and bio directly in the Admin panel.",
    specialties: ["Haircut", "Bouncy Curls", "Hair Colour"],
    photoUrl: "/media/photos/hair-curls.webp",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "sty-skin-team",
    name: "Skin & Beauty Specialist",
    role: "Sample Stylist Profile",
    bio: "Placeholder profile for facials, pre-bridal skin prep, threading, and studio beauty care. Editable anytime in the Admin panel.",
    specialties: ["Facials", "Pre-Bridal Prep", "Threading & Waxing"],
    photoUrl: "/media/photos/haircut-neon-wall.webp",
    isActive: true,
    sortOrder: 3,
  },
];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: "gal-bridal-saree-2",
    mediaType: "photo",
    url: "/media/photos/bridal-saree-2.webp",
    blurDataUrl: mediaManifest.photos["bridal-saree-2"].blurDataURL,
    caption: "South Indian Bridal Makeover & Traditional Silk Drape",
    category: "Bridal",
    objectPosition: "center 18%",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "gal-bridal-gown-1",
    mediaType: "photo",
    url: "/media/photos/bridal-gown-1.webp",
    blurDataUrl: mediaManifest.photos["bridal-gown-1"].blurDataURL,
    caption: "Luminous White-Gown Bridal Makeup & Soft Updo",
    category: "Bridal",
    objectPosition: "center 20%",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "gal-saree-half",
    mediaType: "photo",
    url: "/media/photos/saree-half-saree.webp",
    blurDataUrl: mediaManifest.photos["saree-half-saree"].blurDataURL,
    caption: "Festive Half-Saree Glam & Traditional Jewellery Styling",
    category: "Saree & Draping",
    objectPosition: "center 18%",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "gal-bridal-saree-1",
    mediaType: "photo",
    url: "/media/photos/bridal-saree-1.webp",
    blurDataUrl: mediaManifest.photos["bridal-saree-1"].blurDataURL,
    caption: "Kanjeevaram Muhurtham Bride — Soft Glow & Crisp Pleats",
    category: "Bridal",
    objectPosition: "center 18%",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "gal-hair-curls",
    mediaType: "photo",
    url: "/media/photos/hair-curls.webp",
    blurDataUrl: mediaManifest.photos["hair-curls"].blurDataURL,
    caption: "Glossy Bouncy Curls against our Signature Flower Wall",
    category: "Hair Styling",
    objectPosition: "center 25%",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "gal-bridal-gown-2",
    mediaType: "photo",
    url: "/media/photos/bridal-gown-2.webp",
    blurDataUrl: mediaManifest.photos["bridal-gown-2"].blurDataURL,
    caption: "Christian Bridal Portrait — Natural Radiance & Tiara Setting",
    category: "Bridal",
    objectPosition: "center 18%",
    sortOrder: 6,
    isActive: true,
  },
  {
    id: "gal-haircut-wall",
    mediaType: "photo",
    url: "/media/photos/haircut-neon-wall.webp",
    blurDataUrl: mediaManifest.photos["haircut-neon-wall"].blurDataURL,
    caption: "Precision Short Haircut in Studio — Neon & Floral Backdrop",
    category: "Haircut",
    objectPosition: "center 30%",
    sortOrder: 7,
    isActive: true,
  },
  {
    id: "gal-reel-1",
    mediaType: "video",
    url: "/media/videos/reel-bridal-feature.mp4",
    webmUrl: null,
    posterUrl: "/media/videos/reel-bridal-feature-poster.webp",
    caption: "Studio Tour — Beside Sindhu Bhavan, Benz Circle",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 8,
    isActive: true,
  },
  {
    id: "gal-reel-2",
    mediaType: "video",
    url: "/media/videos/reel-glam-look-1.mp4",
    webmUrl: "/media/videos/reel-glam-look-1.webm",
    posterUrl: "/media/videos/reel-glam-look-1-poster.webp",
    caption: "Layered Haircut & Soft Wave Styling",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 9,
    isActive: true,
  },
  {
    id: "gal-reel-3",
    mediaType: "video",
    url: "/media/videos/reel-glam-look-2.mp4",
    webmUrl: "/media/videos/reel-glam-look-2.webm",
    posterUrl: "/media/videos/reel-glam-look-2-poster.webp",
    caption: "Warm Chestnut Hair Colour & Blowout",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 10,
    isActive: true,
  },
  {
    id: "gal-reel-4",
    mediaType: "video",
    url: "/media/videos/reel-glam-look-3.mp4",
    webmUrl: "/media/videos/reel-glam-look-3.webm",
    posterUrl: "/media/videos/reel-glam-look-3-poster.webp",
    caption: "Voluminous Layers & Studio Finish",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 11,
    isActive: true,
  },
  {
    id: "gal-reel-5",
    mediaType: "video",
    url: "/media/videos/reel-glam-look-4.mp4",
    webmUrl: "/media/videos/reel-glam-look-4.webm",
    posterUrl: "/media/videos/reel-glam-look-4-poster.webp",
    caption: "Fresh Haircut & Natural Bounce",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 12,
    isActive: true,
  },
  {
    id: "gal-reel-6",
    mediaType: "video",
    url: "/media/videos/reel-studio-highlight.mp4",
    webmUrl: "/media/videos/reel-studio-highlight.webm",
    posterUrl: "/media/videos/reel-studio-highlight-poster.webp",
    caption: "Behind the Scenes — South Indian Bridal Makeover",
    category: "Reels",
    objectPosition: "center 20%",
    sortOrder: 13,
    isActive: true,
  },
];

// Seed 0 real reviews per specification. Sample placeholder cards are rendered cleanly when empty.
export const SEED_REVIEWS: Review[] = [];

// Sample placeholder preview cards (never counted as real reviews; shown clearly badged as Sample until admin adds real reviews)
export const SAMPLE_REVIEW_PLACEHOLDERS: Review[] = [
  {
    id: "sample-rev-1",
    authorName: "Sample Client Review Card",
    rating: 5,
    text: "This is a sample preview layout. Verified client testimonials added from Google or Justdial via the Admin panel will appear here.",
    source: "Sample Preview",
    isSample: true,
    isVisible: true,
    createdAt: "2026-12-12T00:00:00.000Z",
  },
  {
    id: "sample-rev-2",
    authorName: "Sample Bridal Review Card",
    rating: 5,
    text: "No fabricated ratings or reviews are published here. Tap 'Review us on Google' or publish approved customer feedback in Admin.",
    source: "Sample Preview",
    isSample: true,
    isVisible: true,
    createdAt: "2026-12-12T00:00:00.000Z",
  },
];

// Demo appointment seed (used ONLY in Demo Mode admin dashboard preview; clearly marked)
export const SEED_DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: "demo-apt-1",
    referenceCode: "GL-DEMO01",
    serviceId: "srv-bridal-makeup",
    serviceName: "Bridal Makeup",
    stylistId: "sty-jayastri",
    stylistName: "Molleti Jayastri",
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    preferredTime: "10:00 AM",
    customerName: "Sample Enquiry (Demo)",
    customerPhone: "9876543210",
    notes: "Sample demo booking request — manage status or reply on WhatsApp.",
    status: "pending",
    createdAt: new Date().toISOString(),
  },
];
