import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/SimpleAuthContext';
import { Scale } from 'lucide-react';

// Compact header menu: shows a white circular menu icon that reveals a dropdown for navigation
const HeaderNav = (): JSX.Element => {
  const navigate = useNavigate();
  const { deleteAccount } = useAuth();
  const [open, setOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('click', onClick); };
  }, []);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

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
    <header className="fixed top-0 left-0 right-0 bg-[#500000] border-b border-[#500000] p-2 flex justify-start items-center" style={{zIndex:50}}>
      <div ref={wrapperRef} className="relative ml-4">
        {/* Menu icon */}
        <button
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen(s => !s)}
          onMouseEnter={() => setOpen(true)}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow"
          title="Menu"
          style={{ transform: 'translateX(-10px)' }}
        >
          <svg width="50" height="50" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{transform: 'scale(1)'}}>
            <circle cx="12" cy="5" r="1.5" fill="#500000" />
            <circle cx="12" cy="12" r="1.5" fill="#500000" />
            <circle cx="12" cy="19" r="1.5" fill="#500000" />
          </svg>
        </button>

        {/* Dropdown: shows on open OR on hover (via mouseEnter above) */}
        <div
          role="menu"
          aria-hidden={!open}
          className={`absolute left-0 mt-2 w-48 bg-white border rounded shadow transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onMouseLeave={() => setOpen(false)}
        >
          <button onClick={() => go('/dashboard')} className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
            <span className="font-semibold text-[#500000]">Back to Dashboard</span>
          </button>
          <button onClick={() => go('/buyers')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Buy</button>
          <button onClick={() => go('/seller')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Sell</button>
          <button onClick={() => go('/conversations')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Chat</button>
          <button 
            onClick={() => setShowDeleteConfirm(true)} 
            className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 border-t border-gray-100"
          >
            🗑️ Delete Account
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
    </header>
  );
};

export default HeaderNav;
