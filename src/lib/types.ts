export type PropertyType = "appartement" | "maison" | "terrain" | "bureau";

export type TransactionType = "location" | "vente";

export interface Agency {
  id: string;
  name: string;
  slug: string;
  city: string;
  verified: boolean;
  phone: string;
  whatsapp?: string;
  responseTime: string;
  listingsCount: number;
}

export interface Listing {
  id: string;
  tenantId: string;
  title: string;
  type: PropertyType;
  transactionType: TransactionType;
  city: string;
  neighborhood: string;
  address: string;
  price: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  surface: number;
  furnished: boolean;
  description: string;
  amenities: string[];
  lat: number;
  lng: number;
  featured: boolean;
  createdAt: string;
  imageSeed: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  rating: number;
  imageUrl: string;
}

export interface ListingFilters {
  query?: string;
  city?: string;
  neighborhood?: string;
  type?: PropertyType;
  transactionType?: TransactionType;
  minPrice?: number;
  maxPrice?: number;
  rooms?: number;
  furnished?: boolean;
}

export interface VisitorUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}
