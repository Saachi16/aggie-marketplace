import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usePosts from '../hooks/usePosts';
import PostCard from './components/PostCard';
import SearchBar from './components/SearchBar';
import Filters from './components/Filters';

const BuyersList = (): JSX.Element => {
  const navigate = useNavigate();
  const { posts, fetchPosts, searchTerm, setSearchTerm, filters, setFilters } = usePosts();
  const [localSearch, setLocalSearch] = useState('');

  useEffect(() => {
    setSearchTerm(localSearch);
  }, [localSearch, setSearchTerm]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ ...filters, category: e.target.value });
  };

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[800px]">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-white font-bold text-4xl">Available Listings</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-white rounded text-[#500000] font-semibold"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="mb-4 space-y-4">
          <SearchBar searchTerm={localSearch} setSearchTerm={setLocalSearch} />
          <Filters filters={filters} setFilters={setFilters} />

          {/* ✅ Category Filter Dropdown */}
          <div className="flex items-center gap-2">
            <label className="text-white font-medium">Category:</label>
            <select
              value={filters.category || ''}
              onChange={handleCategoryChange}
              className="border p-2 rounded w-full max-w-xs"
            >
              <option value="">All Categories</option>
              <option value="Tech">Tech</option>
              <option value="Books">Books</option>
              <option value="Furniture">Furniture</option>
              <option value="Aggie Gear">Aggie Gear</option>
              <option value="Dorm Essentials">Dorm Essentials</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="w-full grid grid-cols-1 gap-4">
          {posts.map(post => (
            <PostCard key={post.id} post={post} onClick={() => navigate(`/buyers/${post.id}`)} />
          ))}
        </div>
      </div>
    </main>
  );
};

export default BuyersList;