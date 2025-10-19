import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const VerifySchoolEmail = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { schoolEmail } = location.state || {};
  const [verificationCode, setVerificationCode] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const apiBase = (import.meta as any).env?.VITE_API_BASE || "http://localhost:4000";

  useEffect(() => {
    // If we don't have an email in state, go back to create-account
    if (!schoolEmail) {
      navigate('/create-account');
      return;
    }

    // Send code on mount
    const send = async () => {
      setSending(true);
      setSendError(null);
      try {
        const res = await fetch(`${apiBase}/api/send-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: location.state?.username, schoolEmail: String(schoolEmail).trim() })
        });
        const data = await res.json();
        if (data.ok) {
          setSent(true);
        } else {
          setSendError(data.error || 'Failed to send verification code');
        }
      } catch (err: any) {
        console.error('send-code network error', err);
        setSendError('Network error while sending verification code');
      } finally {
        setSending(false);
      }
    };

    send();
  }, [schoolEmail, navigate, apiBase, location.state]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const apiBase = (import.meta as any).env?.VITE_API_BASE || "http://localhost:4000";
    fetch(`${apiBase}/api/verify-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolEmail, verificationCode })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          navigate('/welcome');
        } else {
          console.error('verify-code error', data);
          alert(data.error || 'Verification failed');
        }
      })
      .catch((err) => {
        console.error('verify-code network error', err);
        alert('Verification failed');
      });
  };

  return (
    <main className="relative bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px]">
        <button
          onClick={() => navigate("/create-account")}
          aria-label="Back to Create Account"
          className="absolute left-[2.5%] top-[2.5%] text-white hover:opacity-80 transition-opacity w-24 h-24 flex items-center justify-center rounded-full bg-transparent"
        >
          <ArrowLeft size={24} />
        </button>

        <h1 className="[font-family:'Work_Sans',Helvetica] font-bold text-white text-4xl mb-6 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
          Verify School Email
        </h1>

        <div className="[font-family:'Work_Sans',Helvetica] text-white text-base mb-6 translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:300ms]">
          <p>
            {sending ? (
              <span>Sending verification code to <span className="font-semibold">{schoolEmail}</span>...</span>
            ) : sendError ? (
              <span className="text-red-300">{sendError}</span>
            ) : sent ? (
              <span>We've sent a verification code to <span className="font-semibold">{schoolEmail}</span></span>
            ) : (
              <span>Preparing to send verification code to <span className="font-semibold">{schoolEmail}</span></span>
            )}
          </p>
          <div className="mt-3">
            <button
              type="button"
              onClick={async () => {
                setSendError(null);
                setSending(true);
                try {
                  const res = await fetch(`${apiBase}/api/send-code`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: location.state?.username, schoolEmail: String(schoolEmail).trim() })
                  });
                  const data = await res.json();
                  if (data.ok) setSent(true);
                  else setSendError(data.error || 'Failed to resend code');
                } catch (err: any) {
                  console.error('resend network error', err);
                  setSendError('Network error while resending code');
                } finally {
                  setSending(false);
                }
              }}
              className="text-white underline text-sm"
            >
              {sending ? 'Sending...' : 'Resend code'}
            </button>
          </div>
        </div>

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
