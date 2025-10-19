import { useEffect, useState } from 'react';
import { fetchPosts } from '../services/postsService';
import { Post } from '../types';

const usePosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters, setFilters] = useState<{
    price: string;
    type: string;
    category: string; // ✅ new filter
  }>({
    price: '',
    type: '',
    category: '',
  });

  const fetchPostsInner = async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedPosts = await fetchPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      setError('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostsInner();
  }, []);

  const parsePriceRange = (range: string) => {
    if (!range) return null;
    if (range.endsWith('+')) {
      const min = Number(range.replace('+', ''));
      return { min, max: Number.POSITIVE_INFINITY };
    }
    const parts = range.split('-').map(p => Number(p));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return { min: parts[0], max: parts[1] };
    }
    return null;
  };

  const priceRange = parsePriceRange(filters.price || '');

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.type ? post.type === filters.type : true;
    const matchesCategory = filters.category ? post.category === filters.category : true;
    const matchesPrice = priceRange
      ? post.price >= (priceRange.min ?? 0) && post.price <= (priceRange.max ?? Number.POSITIVE_INFINITY)
      : true;
    return matchesSearch && matchesPrice && matchesType && matchesCategory;
  });

  return {
    posts: filteredPosts,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilters,
    fetchPosts: fetchPostsInner,
  };
};

export default usePosts;