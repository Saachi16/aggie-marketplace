export interface Post {
  id: string;
  title: string;
  description: string;
  price: number;
  sellerUsername: string;
  photo?: string;
  type: string;
  category: string; // ✅ Add this line
  createdAt: string;
}

export interface FilterOptions {
  priceRange: [number, number];
  types: string[];
}

export interface SearchQuery {
  keyword: string;
}