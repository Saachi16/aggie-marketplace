import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/SimpleAuthContext';

export const SignIn = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (location.state?.message) {
      setErrorMessage(location.state.message);
    }
    if (location.state?.username) {
      setIdentifier(location.state.username);
    }
  }, [location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: identifier, password }),
      });

      const contentType = response.headers.get('content-type') || '';
      let data: any = { success: false, error: 'Login failed' };

      if (contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (err) {
          console.error('Failed to parse JSON response', err);
          const msg = err instanceof Error ? err.message : String(err);
          data = { success: false, error: msg || 'Invalid server response' };
        }
      } else {
        try {
          const text = await response.text();
          data = { success: false, error: text || 'Login failed' };
        } catch (err) {
          console.error('Failed to read non-JSON response', err);
          const msg = err instanceof Error ? err.message : String(err);
          data = { success: false, error: msg || 'Login failed' };
        }
      }

      if (data && data.success) {
        // Use auth context to store user data
        login(data.user, data.accessToken, data.refreshToken);

        // Redirect to welcome page
        navigate('/welcome');
      } else {
        setErrorMessage((data && data.error) || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate('/')}
          aria-label="Back to Homepage"
          className="absolute left-[2.5%] top-[2.5%] text-white hover:opacity-80 transition-opacity w-24 h-24 flex items-center justify-center rounded-full bg-transparent"
        >
          <ArrowLeft size={36} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-12 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Sign In
        </h1>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:300ms]">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:400ms]">
          <div className="flex flex-col gap-2">
            <label htmlFor="identifier" className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left">Email or Username</label>
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>

          <button type="button" onClick={() => navigate('/create-account')} className="w-full h-14 border border-white rounded-full text-white mt-2">
            Create Account
          </button>
        </form>
      </div>
    </main>
  );
};

export default SignIn;
