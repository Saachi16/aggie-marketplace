import { Post } from '../types';
import { MOCK_POSTS, addMockPost, deleteMockPost } from './mockPosts.ts';

const STORAGE_KEY = 'mock_posts';

const readStored = (): Post[] => {
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Post[];
    }
  } catch (e) {
    // ignore
  }
  return MOCK_POSTS;
};

export const fetchPosts = async (): Promise<Post[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(readStored()), 150));
};

export const addPost = async (post: Post): Promise<void> => {
  return new Promise((resolve) => setTimeout(() => {
    addMockPost(post);
    resolve();
  }, 150));
};

export const deletePost = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(() => {
    deleteMockPost(id);
    resolve();
  }, 150));
};

export const filterPostsByType = (posts: Post[], type: string): Post[] => {
  return posts.filter(post => post.type === type);
};

export const filterPostsByPrice = (posts: Post[], maxPrice: number): Post[] => {
  return posts.filter(post => post.price <= maxPrice);
};

export const filterPostsByCategory = (posts: Post[], category: string): Post[] => {
  return posts.filter(post => post.category === category);
};

export const searchPosts = (posts: Post[], query: string): Post[] => {
  return posts.filter(post => post.title.toLowerCase().includes(query.toLowerCase()));
};