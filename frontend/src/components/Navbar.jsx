
import React, { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="nav-container">

        <Link to="/" className="logo" onClick={closeMenu}>
          GLOBAL <span>TRADE</span>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/about" onClick={closeMenu}>About Us</Link>
          <Link to="/products" onClick={closeMenu}>Products</Link>
          <Link to="/tracking" onClick={closeMenu}>Track Shipment</Link>
          <Link to="/contact" onClick={closeMenu}>Contact</Link>
        </nav>

        <div className={`nav-actions ${menuOpen ? "active" : ""}`}>
          <Link to="/login" className="login-btn" onClick={closeMenu}>
            Login
          </Link>

          <Link to="/register" className="register-btn" onClick={closeMenu}>
            Get Started
          </Link>
        </div>

      </div>
    </header>
  );
}

export default Navbar;
