
import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="container">

        <div className="footer-content">

          <div className="footer-brand">
            <h2>
              GLOBAL<span>TRADE</span>
            </h2>

            <p>
              Connecting businesses across international
              markets with reliable import and export solutions.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>

            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/products">Products</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Login</Link>
          </div>

          <div className="footer-contact">
            <h3>Contact Information</h3>
            <p>India</p>
            <p>For business enquiries, visit our Contact page.</p>
            <Link to="/contact">Contact Our Team</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © 2026 GLOBAL TRADE. All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
