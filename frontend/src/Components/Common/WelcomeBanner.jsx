import { Link } from "react-router-dom";

export default function WelcomeBanner() {
  return (
    <section className="dashboard-banner">
      <div className="banner-content">
        <h1>Let’s Build<span>Better Communities Together</span></h1>
        <p>Report issues, track progress, collaborate with your community and make your city a better place.</p>
        <div className="banner-buttons">
          <Link to="/reported-issues">+ Report an Issue</Link>
          <a className="explore-button" href="#community-map">Explore Map</a>
        </div>
      </div>
      <img src="/images/community-banner.png" alt="A resident exploring a greener city" />
    </section>
  );
}
