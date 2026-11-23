import "./CommunityMap.css";

export default function CommunityMap() {
  return <section className="map-panel" id="community-map" aria-labelledby="community-map-title">
    <div className="map-heading"><div><h2 id="community-map-title"><span aria-hidden="true">●</span> Community Map</h2><p>Explore your community</p></div><a href="https://www.openstreetmap.org/#map=13/20.2961/85.8245" target="_blank" rel="noreferrer">Open map ↗</a></div>
    <div className="map-frame"><iframe title="OpenStreetMap community map" src="https://www.openstreetmap.org/export/embed.html?bbox=85.76%2C20.25%2C85.91%2C20.36&layer=mapnik" loading="lazy" referrerPolicy="no-referrer" /></div>
    <p className="map-note">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></p>
  </section>;
}
