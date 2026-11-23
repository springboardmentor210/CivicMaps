import { Link } from "react-router-dom";
import cityArt from "../../assets/civic-city.svg";

export default function WelcomeBanner() {
  return <section className="dashboard-banner"><div className="banner-content"><h1>Let’s Build<span>Better Communities Together</span></h1><p>Report issues, follow progress, and work with your neighbors to make your city a better place.</p><div className="banner-buttons"><Link to="/dashboard/reports">+ Report an Issue</Link><a className="explore-button" href="#community-map">Explore Map</a></div></div><img src={cityArt} alt="A resident exploring a greener city" /></section>;
}
