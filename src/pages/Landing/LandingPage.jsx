import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
  
  /* =============================
     SCROLL ANIMATION HOOK
  ============================== */
  useEffect(() => {
    const elements = document.querySelectorAll("[data-animate]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));
  }, []);

  /* =============================
     SERVICES FLIP CONTROL
  ============================== */
  const [flipped, setFlipped] = useState({
    garage: false,
    fuel: false,
    towing: false,
    ambulance: false,
  });

  const flip = (key) => {
    setFlipped((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="landing-wrapper">

    <section className="hero" data-animate>
  <div className="hero-overlay"></div>

  <div className="hero-content">
    <h1 className="hero-title">
      Reliable Emergency <br /> Vehicle Support
    </h1>

    <p className="hero-subtitle">
      Fast certified on-demand Garage, Fuel Delivery, Towing & Ambulance support across Uganda.
    </p>

    {/* GLASS CTA CARD */}
    <div className="hero-glass">
      <p>Instant dispatch • Live tracking • Certified mechanics</p>
      <Link to="/signup" className="btn-hero">Get Help Now</Link>
    </div>

    {/* HERO STATS */}
    <div className="hero-stats">
      <div className="stat-card">
        <span className="stat-number">5000+</span>
        <span className="stat-label">Drivers Helped</span>
      </div>

      <div className="stat-card">
        <span className="stat-number">24/7</span>
        <span className="stat-label">Emergency Response</span>
      </div>

      <div className="stat-card">
        <span className="stat-number">✔</span>
        <span className="stat-label">Certified Mechanics</span>
      </div>
    </div>
  </div>
</section>

       


      {/* ===================================================
          SERVICES SECTION — FLIP CARDS
      =================================================== */}
      <section id="services" className="services">
        <h2 data-animate>Our Core Services</h2>

        <div className="services-grid">

          {/* GARAGE */}
          <div className={`flip-card ${flipped.garage ? "flipped" : ""}`} data-animate>
            <div className="flip-inner">

              {/* FRONT */}
              <div className="flip-front">
                <img src="/images/bg 1.jpg" alt="Garage Support" />
                <h3>Garage Support</h3>
                <p>Mechanical repairs anywhere you are.</p>
                <button className="learn-btn" onClick={() => flip("garage")}>
                  Learn More
                </button>
              </div>

              {/* BACK */}
              <div className="flip-back">
                <h3>Garage Support</h3>
                <p>
                  On-site repair, battery replacement, tire fixing, diagnostics —
                  anywhere, anytime across Uganda.
                </p>
                <button className="back-btn" onClick={() => flip("garage")}>
                  Back
                </button>
              </div>

            </div>
          </div>

          {/* FUEL */}
          <div className={`flip-card ${flipped.fuel ? "flipped" : ""}`} data-animate>
            <div className="flip-inner">

              <div className="flip-front">
                <img src="/images/fuel.jpg" alt="Fuel Delivery" />
                <h3>Fuel Delivery</h3>
                <p>Fuel delivered wherever you are.</p>
                <button className="learn-btn" onClick={() => flip("fuel")}>
                  Learn More
                </button>
              </div>

              <div className="flip-back">
                <h3>Fuel Delivery</h3>
                <p>
                  Petrol or diesel delivered safely and quickly so you never get stranded again.
                </p>
                <button className="back-btn" onClick={() => flip("fuel")}>
                  Back
                </button>
              </div>

            </div>
          </div>

          {/* TOWING */}
          <div className={`flip-card ${flipped.towing ? "flipped" : ""}`} data-animate>
            <div className="flip-inner">

              <div className="flip-front">
                <img src="/images/towing.jpg" alt="Towing Service" />
                <h3>Towing Service</h3>
                <p>Reliable towing anytime.</p>
                <button className="learn-btn" onClick={() => flip("towing")}>
                  Learn More
                </button>
              </div>

              <div className="flip-back">
                <h3>Towing Service</h3>
                <p>
                  Available 24/7 for breakdowns, accidents, long-distance towing & roadside recovery.
                </p>
                <button className="back-btn" onClick={() => flip("towing")}>
                  Back
                </button>
              </div>

            </div>
          </div>

          {/* AMBULANCE */}
          <div className={`flip-card ${flipped.ambulance ? "flipped" : ""}`} data-animate>
            <div className="flip-inner">

              <div className="flip-front">
                <img src="/images/ambulance.jpg" alt="Ambulance Service" />
                <h3>Ambulance Service</h3>
                <p>Emergency response when you need it.</p>
                <button className="learn-btn" onClick={() => flip("ambulance")}>
                  Learn More
                </button>
              </div>

              <div className="flip-back">
                <h3>Ambulance Service</h3>
                <p>
                  Life-saving emergency support with trained paramedics dispatched instantly.
                </p>
                <button className="back-btn" onClick={() => flip("ambulance")}>
                  Back
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>


      {/* ===================================================
          WHY CHOOSE US — GLASS FLIP CARDS
      =================================================== */}
      <section id="why" className="why">
        <h2 data-animate>Why Choose AutoAID?</h2>

        <div className="why-grid">

          {/* REAL-TIME TRACKING */}
          <div className="why-card" data-animate>
            <div className="why-inner">
              <div className="why-front glass-card">
                <div className="icon-circle">📍</div>
                <h3>Real-Time Tracking</h3>
              </div>

              <div className="why-back glass-card-back">
                <p>
                  Track your service provider live until they reach you — accurate to the meter.
                </p>
              </div>
            </div>
          </div>

          {/* VERIFIED PROFESSIONALS */}
          <div className="why-card" data-animate>
            <div className="why-inner">
              <div className="why-front glass-card">
                <div className="icon-circle">✔</div>
                <h3>Verified Professionals</h3>
              </div>

              <div className="why-back glass-card-back">
                <p>
                  All AutoAID mechanics, drivers & medics go through strict certification.
                </p>
              </div>
            </div>
          </div>

          {/* INSTANT RESPONSE */}
          <div className="why-card" data-animate>
            <div className="why-inner">
              <div className="why-front glass-card">
                <div className="icon-circle">⚡</div>
                <h3>Instant Dispatch</h3>
              </div>

              <div className="why-back glass-card-back">
                <p>
                  The nearest provider is dispatched automatically using your GPS location.
                </p>
              </div>
            </div>
          </div>

          {/* SECURE PAYMENTS */}
          <div className="why-card" data-animate>
            <div className="why-inner">
              <div className="why-front glass-card">
                <div className="icon-circle">💳</div>
                <h3>Secure Payments</h3>
              </div>

              <div className="why-back glass-card-back">
                <p>
                  All payments are processed safely using Mobile Money or bank options.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>


      {/* ===================================================
          HOW IT WORKS
      =================================================== */}
      <section id="how" className="how">
        <h2 data-animate>How It Works</h2>

        <div className="how-grid">

          <div className="how-step" data-animate>
            <div className="step-circle">01</div>
            <h3>Create an Account</h3>
            <p>Quick signup with your phone number.</p>
          </div>

          <div className="how-step" data-animate>
            <div className="step-circle">02</div>
            <h3>Select a Service</h3>
            <p>Choose towing, fuel, garage or ambulance.</p>
          </div>

          <div className="how-step" data-animate>
            <div className="step-circle">03</div>
            <h3>Share Location</h3>
            <p>GPS-enabled fast dispatch system.</p>
          </div>

          <div className="how-step" data-animate>
            <div className="step-circle">04</div>
            <h3>Help Arrives</h3>
            <p>The nearest verified provider arrives immediately.</p>
          </div>

        </div>
      </section>
    </div>
  );
}
