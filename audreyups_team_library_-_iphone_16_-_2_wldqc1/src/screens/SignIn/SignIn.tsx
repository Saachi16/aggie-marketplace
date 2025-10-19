import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// TEMPORARY BYPASS: toggle this to true to allow navigation to the dashboard without real auth.
// Remove this flag once real auth flow is wired and tested.
const TEMP_BYPASS_AUTH = true; // <<--- CLEARLY LABELED TEMP BYPASS

export const SignIn = (): JSX.Element => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (TEMP_BYPASS_AUTH) {
      // Bypass auth for testing — easy to find and remove
      navigate('/dashboard');
      return;
    }

    // In production, call AuthContext.login(...) here
    // example: await auth.login({ username: identifier, password });
  };

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate('/')}
          className="mb-12 text-white hover:opacity-80 transition-opacity translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:0ms]"
          aria-label="Back to Homepage"
        >
          <ArrowLeft size={32} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-12 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Sign In
        </h1>

        {TEMP_BYPASS_AUTH && (
          <div className="mb-4 p-3 rounded bg-red-600 text-white text-sm font-semibold">
            TEMP BYPASS ACTIVE — Signing in will navigate directly to the dashboard. Remove TEMP_BYPASS_AUTH when done.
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

          <button type="submit" className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4">
            Sign In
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
