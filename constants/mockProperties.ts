export interface Property {
  id: string;
  price: number;
  originalPrice: number;
  address: string;
  city: string;
  neighborhood: string;
  type?: string;
  rooms?: number;
  beds: number;
  baths: number;
  sqft: number;
  image: any;
  isNew: boolean;
  isFavorite: boolean;
  latitude?: number;
  longitude?: number;
  description?: string;
}

export const MOCK_PROPERTIES: Property[] = [
  {
    id: "1",
    price: 875000,
    originalPrice: 875000,
    address: "409 E 139th St",
    city: "Bronx, NY",
    neighborhood: "Mott Haven",
    type: "Townhouse",
    rooms: 5,
    beds: 3,
    baths: 3,
    sqft: 2406,
    image: require("@/assets/images/houses/propertyImage.png"),
    isNew: true,
    isFavorite: false,
    latitude: 40.8164,
    longitude: -73.9184,
    description: "Beautiful townhouse in the heart of Mott Haven.",
  },
  {
    id: "2",
    price: 1200000,
    originalPrice: 1250000,
    address: "123 Main St",
    city: "New York, NY",
    neighborhood: "Manhattan",
    type: "Condo",
    rooms: 4,
    beds: 2,
    baths: 2,
    sqft: 1800,
    image: require("@/assets/images/houses/propertyImage.png"),
    isNew: true,
    isFavorite: true,
    latitude: 40.7128,
    longitude: -74.006,
    description: "Modern condo with stunning city views.",
  },
  {
    id: "3",
    price: 650000,
    originalPrice: 650000,
    address: "456 Oak Ave",
    city: "Brooklyn, NY",
    neighborhood: "Williamsburg",
    type: "Multi-family",
    rooms: 3,
    beds: 1,
    baths: 1,
    sqft: 900,
    image: require("@/assets/images/houses/propertyImage.png"),
    isNew: false,
    isFavorite: false,
    latitude: 40.7145,
    longitude: -73.9554,
    description: "Great investment opportunity in Williamsburg.",
  },
];
