export interface Review {
  id: string;
  rating: number;
  text: string;
  createdAt: string;
  author: { name: string };
}
