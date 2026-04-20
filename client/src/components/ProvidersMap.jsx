import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const providerLocations = [
  { id: 1, name: "Ravi Kumar", category: "home-services", lat: 13.0827, lng: 80.2707, rate: 299 },
  { id: 2, name: "Priya Sharma", category: "home-services", lat: 13.0900, lng: 80.2800, rate: 349 },
  { id: 3, name: "Suresh Raja", category: "beauty", lat: 13.0750, lng: 80.2650, rate: 199 },
  { id: 4, name: "Meena Devi", category: "beauty", lat: 13.0680, lng: 80.2720, rate: 249 },
  { id: 5, name: "Arjun Singh", category: "bike", lat: 13.0950, lng: 80.2600, rate: 149 },
  { id: 6, name: "Karthik M", category: "bike", lat: 13.1000, lng: 80.2750, rate: 179 },
];

export default function ProvidersMap({ category }) {
  const navigate = useNavigate();

  const filtered = category
    ? providerLocations.filter((p) => p.category === category)
    : providerLocations;

  const orangeIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  return (
    <div style={styles.wrapper}>
      <p style={styles.title}>🗺️ Providers Near You</p>
      <div style={styles.mapWrap}>
        <MapContainer
          center={[13.0827, 80.2707]}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filtered.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={orangeIcon}>
              <Popup>
                <div style={{ textAlign: "center", minWidth: 120 }}>
                  <p style={{ fontWeight: 700, margin: "0 0 4px" }}>{p.name}</p>
                  <p style={{ color: "#888", fontSize: 12, margin: "0 0 6px" }}>Rs.{p.rate}/hr</p>
                  <button
                    onClick={() => navigate("/category/" + p.category)}
                    style={{ background: "#FF6B35", color: "#fff", border: "none", borderRadius: 8, padding: "6px 14px", fontWeight: 700, cursor: "pointer", fontSize: 12 }}
                  >
                    View
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <p style={styles.hint}>Tap a marker to see provider details</p>
    </div>
  );
}

const styles = {
  wrapper: { margin: "20px 16px 0" },
  title: { fontSize: 17, fontWeight: 800, marginBottom: 12, color: "#1a1a1a" },
  mapWrap: { height: 250, borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.1)" },
  hint: { fontSize: 11, color: "#aaa", marginTop: 8, textAlign: "center" },
};