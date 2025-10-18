import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosts } from '../../hooks/usePosts';
import PostCard from './components/PostCard';
import SearchBar from './components/SearchBar';
import Filters from './components/Filters';

const BuyersList = (): JSX.Element => {
  const navigate = useNavigate();
  const { posts, fetchPosts } = usePosts();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ price: '', type: '' });

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice = filters.price ? post.price <= Number(filters.price) : true;
    const matchesType = filters.type ? post.type === filters.type : true;
    return matchesSearch && matchesPrice && matchesType;
  });

  return (
    <main className="bg-[#f0f0f0] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <h1 className="text-[#500000] font-bold text-4xl mb-6">Available Posts</h1>
      <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <Filters filters={filters} setFilters={setFilters} />
      <div className="w-full max-w-[800px] grid grid-cols-1 gap-4">
        {filteredPosts.map(post => (
          <PostCard key={post.id} post={post} onClick={() => navigate(`/buyers/${post.id}`)} />
        ))}
      </div>
    </main>
  );
};

export default BuyersList;