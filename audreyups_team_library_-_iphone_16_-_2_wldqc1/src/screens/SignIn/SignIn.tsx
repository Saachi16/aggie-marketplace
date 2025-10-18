import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const SignIn = (): JSX.Element => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Sign in:", { username, password });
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
          Sign In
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

          <button
            type="submit"
            className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors mt-4"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
};
