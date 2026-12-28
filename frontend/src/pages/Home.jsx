
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Home() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    fetch("http://localhost:8080/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend connection failed");
        }
        return response.text();
      })
      .then((data) => {
        setBackendStatus(data);
      })
      .catch((error) => {
        console.error("Backend Error:", error);
        setBackendStatus("Backend is not connected!");
      });
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR GLOBAL BUSINESS PARTNER
          </span>

          <h1>
            Connecting Businesses
            <span> Across The World</span>
          </h1>

          <p>
            We provide reliable import and export solutions
            to help businesses grow in the global market.
          </p>

          <div className="hero-buttons">
            <Link to="/products" className="primary-btn">
              Explore Products
            </Link>

            <Link to="/contact" className="secondary-btn">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <section className="about-section">
        <h2>Welcome to GLOBAL TRADE</h2>

        <p>
          GLOBAL TRADE is focused on connecting businesses
          through international import and export services.
          Our goal is to make global trade simple, reliable
          and efficient.
        </p>
      </section>

      <section className="services-section">
        <h2>Our Services</h2>

        <div className="service-grid">
          <div className="service-card">
            <h3>Import Services</h3>
            <p>
              Supporting businesses with international
              product sourcing and import coordination.
            </p>
          </div>

          <div className="service-card">
            <h3>Export Services</h3>
            <p>
              Helping businesses connect with international
              markets and customers.
            </p>
          </div>

          <div className="service-card">
            <h3>Global Trade Support</h3>
            <p>
              Providing business support for international
              trade operations.
            </p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Let's Grow Your Business Globally</h2>
        <Link to="/contact">Get in Touch</Link>
      </section>

      <section className="about-section">
        <h2>Backend Connection Status</h2>
        <p>{backendStatus}</p>
      </section>
    </main>
  );
}

export default Home;
