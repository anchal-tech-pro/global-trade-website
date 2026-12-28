import React from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function MainLayout({ children }) {
  return (
    <>
      <Navbar />

      <div className="main-content">
        {children}
      </div>

      <Footer />
    </>
  );
}

export default MainLayout;