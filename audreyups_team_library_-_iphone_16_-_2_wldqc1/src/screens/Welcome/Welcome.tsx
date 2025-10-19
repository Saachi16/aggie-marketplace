import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/SimpleAuthContext';
import olSarge from '../../assets/ol-sarge.png';

export const Welcome = (): JSX.Element => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[400px] text-center">
        {/* Ol' Sarge Image */}
        <div className="flex justify-center mb-8">
          <img 
            src={olSarge} 
            alt="Ol' Sarge" 
            className="w-32 h-auto bg-white rounded-full p-4 shadow-lg"
          />
        </div>

        {/* Welcome Message */}
        <h1 className="text-6xl font-extrabold text-white mb-4 leading-tight">
          WELCOME
        </h1>
        
        {user && (
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-yellow-200 mb-2">
              {user.username}!
            </h2>
            <div className="bg-white bg-opacity-10 rounded-lg p-4 text-white">
              <p className="text-lg mb-2">
                <span className="font-semibold">Email:</span> {user.schoolEmail}
              </p>
              {/* <p className="text-sm opacity-80">
                <span className="font-semibold">Member since:</span> {new Date(user.createdAt).toLocaleDateString()}
              </p> */}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full px-8 py-4 bg-white rounded-full text-[#500000] font-bold text-xl hover:bg-gray-100 transition-colors shadow-lg"
          >
            Go to Dashboard
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full px-8 py-4 border-2 border-white rounded-full text-white font-bold text-xl hover:bg-white hover:text-[#500000] transition-colors"
          >
            Log Out
          </button>
        </div>

        {/* Aggie Marketplace Tagline */}
        <div className="mt-8 text-center">
          <p className="text-yellow-200 text-lg font-semibold">
            Good Deals, Good Bull
          </p>
          <p className="text-white text-sm opacity-80 mt-1">
            Aggie Marketplace
          </p>
        </div>
      </div>
    </main>
  );
};

export default Welcome;
