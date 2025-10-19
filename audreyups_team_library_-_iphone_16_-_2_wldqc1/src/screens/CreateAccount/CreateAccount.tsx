import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../contexts/SimpleAuthContext";

export const CreateAccount = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [schoolEmail, setSchoolEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (location.state?.showError) {
      setShowError(true);
      setSchoolEmail(location.state.schoolEmail || "");
      setUsername(location.state.username || "");
      setErrorMessage(location.state.errorMessage || "");
    }
  }, [location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowError(false);
    setErrorMessage("");
    setIsLoading(true);

    try {
      // Check if email ends with @tamu.edu
      if (!schoolEmail.toLowerCase().endsWith("@tamu.edu")) {
        setShowError(true);
        setErrorMessage("Not an Aggie? Hiss!");
        setIsLoading(false);
        return;
      }

      // Check if passwords match
      if (password !== confirmPassword) {
        setShowError(true);
        setErrorMessage("Passwords do not match");
        setIsLoading(false);
        return;
      }

      // Check password length
      if (password.length < 6) {
        setShowError(true);
        setErrorMessage("Password must be at least 6 characters");
        setIsLoading(false);
        return;
      }

      // Register user (use relative path so Vite dev proxy or same-origin works)
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, schoolEmail, password }),
      });

      // Parse response defensively: prefer JSON, but fall back to text (HTML error pages)
      const contentType = response.headers.get('content-type') || '';
      let data: any = { success: false, error: 'Registration failed' };

      if (contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (err) {
          console.error('Failed to parse JSON response', err);
          const msg = err instanceof Error ? err.message : String(err);
          data = { success: false, error: msg || 'Invalid server response' };
        }
      } else {
        // Not JSON: read text (often an HTML error page). Use its text content as the error message.
        try {
          const text = await response.text();
          data = { success: false, error: text || 'Registration failed' };
        } catch (err) {
          console.error('Failed to read non-JSON response', err);
          const msg = err instanceof Error ? err.message : String(err);
          data = { success: false, error: msg || 'Registration failed' };
        }
      }

      if (data && data.success) {
        // Use auth context to store user data
        login(data.user, data.accessToken, data.refreshToken);

        // Redirect to welcome page
        navigate('/welcome');
      } else {
        setShowError(true);
        setErrorMessage((data && data.error) || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setShowError(true);
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate("/")}
          aria-label="Back to Homepage"
          className="absolute left-[2.5%] top-[2.5%] text-white hover:opacity-80 transition-opacity w-24 h-24 flex items-center justify-center rounded-full bg-transparent"
        >
          <ArrowLeft size={36} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-12 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Create an Account
        </h1>

        {showError && errorMessage && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:300ms]">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:400ms]">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="username"
              className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="schoolEmail"
              className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
            >
              School Email
            </label>
            <input
              id="schoolEmail"
              type="email"
              value={schoolEmail}
              onChange={(e) => setSchoolEmail(e.target.value)}
              className={`w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 ${
                showError ? "ring-2 ring-red-400 focus:ring-red-400" : "focus:ring-white"
              }`}
              placeholder="your-email@tamu.edu"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="confirmPassword"
              className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>
    </main>
  );
};
