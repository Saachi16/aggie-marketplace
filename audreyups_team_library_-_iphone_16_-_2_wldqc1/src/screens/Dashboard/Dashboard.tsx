import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/SimpleAuthContext';
import olSarge from '../../assets/ol-sarge.png';

const Dashboard = (): JSX.Element => {
  const navigate = useNavigate();
  const { deleteAccount } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setDeleteError('Please enter your password');
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      const result = await deleteAccount(deletePassword);
      
      if (result.success) {
        // Account deleted successfully, redirect to home
        navigate('/');
      } else {
        setDeleteError(result.error || 'Failed to delete account');
      }
    } catch (error) {
      setDeleteError('An error occurred while deleting your account');
    } finally {
      setIsDeleting(false);
    }
  };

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
      
      {/* Delete Account Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-red-600 mb-4">Delete Account</h3>
            <p className="text-gray-700 mb-4">
              This action cannot be undone. All your listings and data will be permanently deleted.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your password to confirm:
              </label>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Your password"
                disabled={isDeleting}
              />
              {deleteError && (
                <p className="text-red-600 text-sm mt-2">{deleteError}</p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletePassword('');
                  setDeleteError('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Dashboard;
