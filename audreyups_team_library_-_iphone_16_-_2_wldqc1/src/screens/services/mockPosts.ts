import { Post } from '../types';

export const MOCK_POSTS: Post[] = [
  {
    id: '1',
    title: 'Used Laptop - MacBook Pro 2017',
    description: 'Well-maintained MacBook Pro, 16GB RAM, 512GB SSD, some light scratches.',
    price: 450,
    sellerUsername: 'alice',
    photo: undefined,
    type: 'used',
    createdAt: '2025-10-01T12:00:00Z',
  },
  {
    id: '2',
    title: 'Textbook: Calculus (5th edition)',
    description: 'Includes solutions manual, barely used.',
    price: 30,
    sellerUsername: 'bob',
    type: 'used',
    createdAt: '2025-09-28T09:30:00Z',
  },
  {
    id: '3',
    title: 'Brand New Phone Case',
    description: 'Silicone protective case for latest iPhone models.',
    price: 12,
    sellerUsername: 'carol',
    type: 'new',
    createdAt: '2025-10-10T08:00:00Z',
  },
  {
    id: '4',
    title: 'Bike - Hybrid',
    description: 'Lightweight hybrid bike, great for commuting.',
    price: 200,
    sellerUsername: 'dan',
    type: 'used',
    createdAt: '2025-09-15T15:45:00Z',
  },
  {
    id: '5',
    title: 'Studio Headphones',
    description: 'Over-ear headphones, like-new condition.',
    price: 80,
    sellerUsername: 'erin',
    photo: undefined,
    type: 'used',
    createdAt: '2025-10-12T11:20:00Z',
  },
];

export const addMockPost = (post: Post) => {
  MOCK_POSTS.unshift(post);
  try {
    if (typeof window !== 'undefined') {
      const key = 'mock_posts';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      stored.unshift(post);
      localStorage.setItem(key, JSON.stringify(stored));
    }
  } catch (e) {
    // ignore localStorage errors in non-browser environments
  }
};

export const deleteMockPost = (id: string) => {
  const idx = MOCK_POSTS.findIndex(p => p.id === id);
  if (idx !== -1) MOCK_POSTS.splice(idx, 1);
  try {
    if (typeof window !== 'undefined') {
      const key = 'mock_posts';
      const stored = JSON.parse(localStorage.getItem(key) || '[]') as Post[];
      const updated = stored.filter(p => p.id !== id);
      localStorage.setItem(key, JSON.stringify(updated));
    }
  } catch (e) {
    // ignore
  }
};

// Seed localStorage with mock posts if running in a browser and no stored posts exist
try {
  if (typeof window !== 'undefined') {
    const key = 'mock_posts';
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(MOCK_POSTS));
    }
  }
} catch (e) {
  // ignore
}
