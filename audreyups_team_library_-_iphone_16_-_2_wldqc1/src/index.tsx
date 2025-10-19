import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/SimpleAuthContext";
import { Iphone } from "./screens/Iphone";
import { SignIn } from "./screens/SignIn";
import { CreateAccount } from "./screens/CreateAccount";
import { VerifySchoolEmail } from "./screens/VerifySchoolEmail";
import FigmaPreview from "./components/FigmaPreview";
import Welcome from "./screens/Welcome/Welcome";
import Dashboard from "./screens/Dashboard/Dashboard";
import BuyersList from "./screens/Buyers/BuyersList";
import BuyerDetails from "./screens/Buyers/BuyerDetails";
import Seller from "./screens/Seller/Seller";
import MyListings from "./screens/Dashboard/MyListings";
import DM from "./screens/DM/DM";
import Conversations from "./screens/DM/Conversations";
import HeaderNav from "./components/HeaderNav";

const Layout = ({ children }: { children: JSX.Element }) => {
  const location = useLocation();
  const excluded = ['/', '/sign-in', '/create-account', '/verify-school-email'];
  const hideNav = excluded.includes(location.pathname);
  return (
    <>
      {!hideNav && <HeaderNav />}
      <div className={hideNav ? '' : 'pt-12'}>{children}</div>
    </>
  );
};

createRoot(document.getElementById("app") as HTMLElement).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Iphone /></Layout>} />
        <Route path="/sign-in" element={<Layout><SignIn /></Layout>} />
        <Route path="/create-account" element={<Layout><CreateAccount /></Layout>} />
        <Route path="/verify-school-email" element={<Layout><VerifySchoolEmail /></Layout>} />
        <Route path="/figma" element={<Layout><FigmaPreview /></Layout>} />
        <Route path="/welcome" element={<Layout><Welcome /></Layout>} />
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/buyers" element={<Layout><BuyersList /></Layout>} />
        <Route path="/my-listings" element={<Layout><MyListings /></Layout>} />
        <Route path="/conversations" element={<Layout><Conversations /></Layout>} />
        <Route path="/dm/:seller" element={<Layout><DM /></Layout>} />
        <Route path="/buyers/:postId" element={<Layout><BuyerDetails /></Layout>} />
        <Route path="/seller/:username" element={<Layout><Seller /></Layout>} />
        <Route path="/seller" element={<Layout><Seller /></Layout>} />
      </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
