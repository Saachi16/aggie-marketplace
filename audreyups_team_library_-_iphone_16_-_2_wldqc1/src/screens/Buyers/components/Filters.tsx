import React from 'react';

interface FilterProps {
  filters: { price: string; type: string; category: string };
  setFilters: (f: { price: string; type: string; category: string }) => void;
}

const Filters: React.FC<FilterProps> = ({ filters, setFilters }) => {
  return (
    <div className="flex flex-col space-y-4 mb-6 w-full">
      <div className="flex flex-col">
        <label className="text-white">Price Range:</label>
        <select
          value={filters.price}
          onChange={(e) => setFilters({ ...filters, price: e.target.value })}
          className="p-2 rounded"
        >
          <option value="">All</option>
          <option value="0-50">$0 - $50</option>
          <option value="51-100">$51 - $100</option>
          <option value="101-200">$101 - $200</option>
          <option value="201+">$201+</option>
        </select>
      </div>

      <div className="flex flex-col">
        <label className="text-white">Condition:</label>
        <select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className="p-2 rounded"
        >
          <option value="">All</option>
          <option value="new">New</option>
          <option value="used">Used</option>
        </select>
      </div>

      {/* ✅ Category Filter */}
      <div className="flex flex-col">
        <label className="text-white">Category:</label>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="p-2 rounded"
        >
          <option value="">All</option>
          <option value="Tech">Tech</option>
          <option value="Books">Books</option>
          <option value="Furniture">Furniture</option>
          <option value="Aggie Gear">Aggie Gear</option>
          <option value="Dorm Essentials">Dorm Essentials</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;