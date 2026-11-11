
import { Link } from "react-router-dom";
import "./Landing.css";

export default function Landing() {
  return (
    <div className="landing-page">

      {/* Navigation */}
      <header className="landing-header">
        <Link to="/" className="landing-logo">
          Civic<span>Maps</span>
        </Link>

        <nav className="landing-nav">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <div className="landing-auth">
          <Link to="/signin" className="nav-signin">
            Sign In
          </Link>
          <Link to="/signup" className="nav-signup">
            Register
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="landing-hero" id="about">
          <div className="hero-content">
            <span className="hero-tag">
              COMMUNITY • CONNECTION • CHANGE
            </span>

            <h1>
              Let's Build Better
              <span> Communities Together</span>
            </h1>

            <p>
              Your community deserves attention.
              CivicMaps brings citizens and local authorities
              together to identify, track and address
              community issues.
            </p>

            <div className="hero-buttons">
              <Link to="/signup" className="hero-primary">
                Get Started <span>→</span>
              </Link>

              <Link to="/signin" className="hero-secondary">
                Sign In
              </Link>
            </div>

            <div className="hero-note">
              <span className="note-dot"></span>
              Be part of a better-connected community.
            </div>
          </div>

          <div className="hero-image">
            <img
              src="/images/community-banner.png"
              alt="CivicMaps community illustration"
            />
          </div>
        </section>

        {/* Features */}
        <section className="landing-features" id="features">
          <div className="section-heading">
            <span>WHAT CIVICMAPS OFFERS</span>
            <h2>Making Community Action Easier</h2>
            <p>
              A collaborative space to bring local issues
              into focus and encourage meaningful action.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon blue">01</div>
              <h3>Report Issues</h3>
              <p>
                Help bring attention to local concerns
                by reporting issues in your community.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon purple">02</div>
              <h3>Track Progress</h3>
              <p>
                Follow issue updates and stay informed
                about their progress.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon green">03</div>
              <h3>Explore the Map</h3>
              <p>
                Discover community concerns through
                a location-based mapping experience.
              </p>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span>GET INVOLVED</span>
            <h2>Small Actions. Better Communities.</h2>
            <p>
              Civic participation starts with a simple step.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-item">
              <span>01</span>
              <h3>Join CivicMaps</h3>
              <p>Create an account and become part of your community.</p>
            </div>

            <div className="step-item">
              <span>02</span>
              <h3>Raise Awareness</h3>
              <p>Bring local issues to attention through reports.</p>
            </div>

            <div className="step-item">
              <span>03</span>
              <h3>Follow the Journey</h3>
              <p>Stay connected as issues move towards resolution.</p>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="landing-cta">
          <h2>Your Community. Your Voice. Your Impact.</h2>
          <p>
            Take the first step towards a more connected community.
          </p>
          <Link to="/signup">Join CivicMaps <span>→</span></Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <Link to="/" className="landing-logo">
          Civic<span>Maps</span>
        </Link>

        <p>Building better communities through collaboration.</p>

        <span>© 2026 CivicMaps. All rights reserved.</span>
      </footer>

    </div>
  );
}
