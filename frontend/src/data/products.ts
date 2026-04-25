import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import product5 from "@/assets/product-5.jpg";
import product6 from "@/assets/product-6.jpg";

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "t-shirts" | "shirts" | "jeans-cargo";
  price: number;
  discountPrice?: number;
  sizes: string[];
  images: string[];
  description: string;
  fabricDetails: string;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
}

export const products: Product[] = [
  {
    id: "1",
    name: "Royal Navy Polo",
    slug: "royal-navy-polo",
    category: "t-shirts",
    price: 1899,
    discountPrice: 1499,
    sizes: ["S", "M", "L", "XL"],
    images: [product1],
    description: "A regal navy polo crafted from premium cotton with a smooth finish. Perfect for both casual outings and semi-formal gatherings.",
    fabricDetails: "100% Pima Cotton, 220 GSM, Pre-shrunk, Bio-washed",
    featured: true,
    bestSeller: true,
    newArrival: false,
    rating: 4.8,
    reviewCount: 124,
    stock: 45,
  },
  {
    id: "2",
    name: "Heritage White Linen Shirt",
    slug: "heritage-white-linen-shirt",
    category: "shirts",
    price: 2499,
    discountPrice: 1999,
    sizes: ["S", "M", "L", "XL", "XXL"],
    images: [product2],
    description: "An elegant white linen shirt that embodies timeless sophistication. Breathable fabric with a luxurious drape.",
    fabricDetails: "100% Pure Linen, Breathable, Button-down collar, French cuffs",
    featured: true,
    bestSeller: false,
    newArrival: true,
    rating: 4.9,
    reviewCount: 87,
    stock: 30,
  },
  {
    id: "3",
    name: "Military Olive Cargo",
    slug: "military-olive-cargo",
    category: "jeans-cargo",
    price: 2799,
    discountPrice: 2299,
    sizes: ["M", "L", "XL", "XXL"],
    images: [product3],
    description: "Premium olive cargo pants with utility pockets. Rugged yet refined for the modern gentleman.",
    fabricDetails: "Cotton Twill, 280 GSM, Enzyme washed, Reinforced stitching",
    featured: true,
    bestSeller: true,
    newArrival: false,
    rating: 4.7,
    reviewCount: 96,
    stock: 25,
  },
  {
    id: "4",
    name: "Classic Maroon Round Neck",
    slug: "classic-maroon-round-neck",
    category: "t-shirts",
    price: 1299,
    discountPrice: 999,
    sizes: ["S", "M", "L", "XL"],
    images: [product4],
    description: "A signature maroon tee in our brand's iconic color. Soft, breathable, and perfect for everyday royalty.",
    fabricDetails: "100% Combed Cotton, 180 GSM, Bio-washed, Anti-pilling",
    featured: false,
    bestSeller: true,
    newArrival: true,
    rating: 4.6,
    reviewCount: 203,
    stock: 60,
  },
  {
    id: "5",
    name: "Golden Beige Formal Shirt",
    slug: "golden-beige-formal-shirt",
    category: "shirts",
    price: 2299,
    sizes: ["S", "M", "L", "XL"],
    images: [product5],
    description: "A sophisticated beige formal shirt with subtle golden undertones. Perfect for office and festive occasions.",
    fabricDetails: "Cotton Satin, 140 GSM, Wrinkle-resistant, Pearl buttons",
    featured: true,
    bestSeller: false,
    newArrival: true,
    rating: 4.5,
    reviewCount: 58,
    stock: 35,
  },
  {
    id: "6",
    name: "Indigo Slim Fit Jeans",
    slug: "indigo-slim-fit-jeans",
    category: "jeans-cargo",
    price: 2999,
    discountPrice: 2499,
    sizes: ["M", "L", "XL"],
    images: [product6],
    description: "Premium indigo denim with a modern slim fit. Crafted for comfort and style that lasts.",
    fabricDetails: "98% Cotton, 2% Elastane, 12oz Denim, Sanforized",
    featured: false,
    bestSeller: true,
    newArrival: false,
    rating: 4.8,
    reviewCount: 156,
    stock: 40,
  },
];

export const getProductBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const getFeaturedProducts = () => products.filter((p) => p.featured);
export const getBestSellers = () => products.filter((p) => p.bestSeller);
export const getNewArrivals = () => products.filter((p) => p.newArrival);
export const getProductsByCategory = (category: string) => products.filter((p) => p.category === category);
