import React from 'react';
import { useNavigate } from 'react-router-dom';
import olSarge from '../../assets/ol-sarge.png';

const Dashboard = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-center px-4 py-12">
      <div className="flex flex-col items-center gap-8">
        <header className="text-center">
          <div className="flex justify-center mb-4">
            <img src={olSarge} alt="Aggie Marketplace" className="w-36 h-auto bg-white rounded p-2" />
          </div>
          <h1 className="text-4xl font-extrabold text-white">Welcome to Aggie Marketplace</h1>
          <p className="mt-2 text-xl text-yellow-100">Good Deals, Good Bull</p>
        </header>
        <div className="flex flex-col items-center gap-4 mt-6">
        <button
          onClick={() => navigate('/buyers')}
          className="w-40 h-12 bg-white text-[#500000] rounded-full font-bold"
        >
          Buy
        </button>

        <button
          onClick={() => navigate('/seller')}
          className="w-40 h-12 bg-white text-[#500000] rounded-full font-bold"
        >
          Sell
        </button>

          <button
            onClick={() => navigate('/my-listings')}
            className="w-40 h-12 bg-white text-[#500000] rounded-full font-bold"
          >
            My Listings
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-40 h-12 bg-white text-[#500000] rounded-full font-bold"
          >
            Log Out
          </button>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
