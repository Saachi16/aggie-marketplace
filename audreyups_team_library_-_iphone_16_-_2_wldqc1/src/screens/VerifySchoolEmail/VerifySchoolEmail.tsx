import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const VerifySchoolEmail = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { username, schoolEmail } = location.state || {};
  const [verificationCode, setVerificationCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Verify code:", { username, schoolEmail, verificationCode });
    // Handle verification logic here
  };

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate("/create-account")}
          className="mb-12 text-white hover:opacity-80 transition-opacity translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:0ms]"
          aria-label="Back to Create Account"
        >
          <ArrowLeft size={32} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-6 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Verify School Email
        </h1>

        <p className="[font-family:'Work_Sans',Helvetica] text-white text-base mb-12 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:300ms]">
          We've sent a verification code to <span className="font-semibold">{schoolEmail}</span>
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:400ms]">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="verificationCode"
              className="[font-family:'Work_Sans',Helvetica] font-semibold text-white text-lg text-left"
            >
              Verification Code
            </label>
            <input
              id="verificationCode"
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="w-full h-14 px-4 rounded-lg [font-family:'Work_Sans',Helvetica] text-base focus:outline-none focus:ring-2 focus:ring-white"
              placeholder="Enter 6-digit code"
              maxLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4"
          >
            Verify Email
          </button>
        </form>
      </div>
    </main>
  );
};
