import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Iphone } from "./screens/Iphone";
import { SignIn } from "./screens/SignIn";
import { CreateAccount } from "./screens/CreateAccount";
import { VerifySchoolEmail } from "./screens/VerifySchoolEmail";

createRoot(document.getElementById("app") as HTMLElement).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Iphone />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/create-account" element={<CreateAccount />} />
        <Route path="/verify-school-email" element={<VerifySchoolEmail />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
