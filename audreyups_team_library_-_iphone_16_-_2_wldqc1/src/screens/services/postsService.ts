import axios from 'axios';
import { Post } from '../types';

const API_URL = 'https://api.example.com/posts'; // Replace with your actual API URL

export const fetchPosts = async (): Promise<Post[]> => {
  const response = await axios.get<Post[]>(API_URL);
  return response.data;
};

export const filterPostsByType = (posts: Post[], type: string): Post[] => {
  return posts.filter(post => post.type === type);
};

export const filterPostsByPrice = (posts: Post[], maxPrice: number): Post[] => {
  return posts.filter(post => post.price <= maxPrice);
};

export const searchPosts = (posts: Post[], query: string): Post[] => {
  return posts.filter(post => post.title.toLowerCase().includes(query.toLowerCase()));
};