import React, { useState } from 'react';

interface SearchBarProps {
  searchTerm: string;
  setSearchTerm: (s: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="mb-4 w-full">
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search for posts..."
        className="border rounded p-2 w-full"
      />
    </div>
  );
};

export default SearchBar;