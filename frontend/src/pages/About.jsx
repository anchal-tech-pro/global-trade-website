
import React from "react";

function About() {
  return (
    <main className="about-page">

      <section className="about-hero">
        <h1>About GLOBAL TRADE</h1>
        <p>Your Trusted International Business Partner</p>
      </section>

      <section className="about-content">

        <h2>Who We Are</h2>

        <p>
          GLOBAL TRADE is an international import and export
          business focused on connecting quality products
          with customers across global markets.
        </p>

        <p>
          Our aim is to make international trade simple,
          reliable and efficient through professional
          business coordination and customer support.
        </p>

        <h2>Our Mission</h2>

        <p>
          To build reliable business relationships and
          connect suppliers and customers across the world.
        </p>

        <h2>Our Vision</h2>

        <p>
          To become a trusted name in international trade
          through quality, transparency and professionalism.
        </p>

        <div className="about-cards">

          <div className="about-card">
            <h3>Quality</h3>
            <p>We focus on quality products and reliable sourcing.</p>
          </div>

          <div className="about-card">
            <h3>Trust</h3>
            <p>We value transparent and professional business relationships.</p>
          </div>

          <div className="about-card">
            <h3>Global Reach</h3>
            <p>We aim to connect businesses with international markets.</p>
          </div>

        </div>

      </section>
    </main>
  );
}

export default About;
