import "./CommunityMap.css";

export default function CommunityMap() {
  return (
    <section className="surface-panel map-panel">
      <div className="map-heading">
        <div>
          <h2><span className="map-pin-icon" aria-hidden="true">●</span> Community Map</h2>
          <p>Explore your community</p>
        </div>
      </div>
      <div className="map-frame">
        <iframe
          className="community-map-frame"
          title="OpenStreetMap community map centered on Bhubaneswar"
          src="https://www.openstreetmap.org/export/embed.html?bbox=85.79%2C20.27%2C85.90%2C20.36&layer=mapnik"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
      <p className="map-note">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></p>
    </section>
  );
}
