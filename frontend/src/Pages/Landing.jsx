import { Link } from "react-router-dom";
import LandingInfoCard from "../Components/Common/LandingInfoCard";
import LandingSectionIntro from "../Components/Common/LandingSectionIntro";
import cityArt from "../assets/civic-city.svg";
import "./Landing.css";

const features = [
  { number: "01", title: "Report local issues", body: "Share the location and details of a problem that needs community attention." },
  { number: "02", title: "Follow progress", body: "Keep up with updates as reports are reviewed and addressed." },
  { number: "03", title: "See your community", body: "Explore a shared map of community reports and places." },
];

const steps = [
  { number: "01", title: "Create an account", body: "Join with your email and community location." },
  { number: "02", title: "Share a report", body: "Add a clear description and map location." },
  { number: "03", title: "Stay informed", body: "Follow status updates from your community." },
];

export default function Landing() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="brand-logo">Civic<span>Maps</span></Link>
          <nav className="landing-nav" aria-label="Main navigation">
            <a href="#about">About</a><a href="#features">Features</a><a href="#how-it-works">How It Works</a>
          </nav>
          <div className="landing-auth"><Link to="/signin" className="landing-signin">Sign In</Link><Link to="/signup" className="landing-register">Register</Link></div>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="about">
          <div className="landing-hero-inner">
            <div className="landing-copy">
              <span className="landing-eyebrow"><i /> COMMUNITY · CONNECTION · CHANGE</span>
              <h1>Let’s build<br/><span>better communities together.</span></h1>
              <p>CivicMaps connects residents and local teams to report, follow, and address community issues.</p>
              <div className="landing-cta-row"><Link to="/signup" className="landing-primary">Get started <span aria-hidden="true">→</span></Link><Link to="/signin" className="landing-secondary">Sign in</Link></div>
              <div className="landing-trust"><span /> Community-led. Location-aware. Built for action.</div>
            </div>
            <div className="landing-art"><img src={cityArt} alt="A resident exploring a greener connected city" /></div>
          </div>
        </section>

        <section className="landing-section" id="features">
          <LandingSectionIntro eyebrow="WHAT CIVICMAPS OFFERS" title="Make local action easier." description="Bring community concerns into focus and help people stay connected to the work being done." />
          <div className="landing-feature-grid">{features.map((feature) => <LandingInfoCard key={feature.number} {...feature} />)}</div>
        </section>

        <section className="landing-how" id="how-it-works">
          <LandingSectionIntro eyebrow="HOW IT WORKS" title="From report to resolution." description="A clear path for residents to make their communities better." />
          <div className="landing-steps">{steps.map((step) => <LandingInfoCard key={step.number} {...step} variant="step" />)}</div>
        </section>

        <section className="landing-bottom-cta"><div><h2>Make your community easier to care for.</h2><p>Join CivicMaps and help local issues get seen.</p></div><Link to="/signup" className="landing-primary">Join CivicMaps <span aria-hidden="true">→</span></Link></section>
      </main>

      <footer className="landing-footer"><Link to="/" className="brand-logo">Civic<span>Maps</span></Link><p>Building better communities through collaboration.</p><span>© 2026 CivicMaps</span></footer>
    </div>
  );
}
