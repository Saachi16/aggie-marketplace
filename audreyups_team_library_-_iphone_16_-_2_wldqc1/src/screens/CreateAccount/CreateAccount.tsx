import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const CreateAccount = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [schoolEmail, setSchoolEmail] = useState("");
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (location.state?.showError) {
      setShowError(true);
      setSchoolEmail(location.state.schoolEmail || "");
      setUsername(location.state.username || "");
    }
  }, [location.state]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if email ends with @tamu.edu
    if (!schoolEmail.toLowerCase().endsWith("@tamu.edu")) {
      // Reload page with error state
      navigate("/create-account", {
        state: { showError: true, username, schoolEmail },
        replace: true
      });
      return;
    }

    // If valid, navigate to verify email page
    navigate("/verify-school-email", {
      state: { username, schoolEmail }
    });
  };

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate("/")}
          className="mb-12 text-white hover:opacity-80 transition-opacity translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:0ms]"
          aria-label="Back to Homepage"
        >
          <ArrowLeft size={32} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-12 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Create an Account
        </h1>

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
            <div className="flex items-center justify-between">
              <label
                htmlFor="schoolEmail"
                className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
              >
                School Email
              </label>
              {showError && (
                <span className="[font-family:'Work_Sans',Helvetica] text-red-400 text-sm italic">
                  Not an Aggie? Hiss!
                </span>
              )}
            </div>
            <input
              id="schoolEmail"
              type="email"
              value={schoolEmail}
              onChange={(e) => setSchoolEmail(e.target.value)}
              className={`w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 ${
                showError ? "ring-2 ring-red-400 focus:ring-red-400" : "focus:ring-white"
              }`}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4"
          >
            Verify School Email
          </button>
        </form>
      </div>
    </main>
  );
};
