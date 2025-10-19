import { useEffect, useState } from 'react';
import { fetchPosts } from '../services/postsService';
import { Post } from '../types';

const usePosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters, setFilters] = useState<{ priceRange: [number, number]; type: string }>({
    priceRange: [0, 1000],
    type: '',
  });

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const fetchedPosts = await fetchPosts();
        setPosts(fetchedPosts);
      } catch (err) {
        setError('Failed to fetch posts');
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice = post.price >= filters.priceRange[0] && post.price <= filters.priceRange[1];
    const matchesType = filters.type ? post.type === filters.type : true;
    return matchesSearch && matchesPrice && matchesType;
  });

  return {
    posts: filteredPosts,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilters,
  };
};

export default usePosts;