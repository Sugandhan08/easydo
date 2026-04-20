import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function LocationPicker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
}

function MapPicker({ onAddressSelect }) {
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Default center — Chennai
  const defaultCenter = [13.0827, 80.2707];

  const handleLocationSelect = async (latlng) => {
    setPosition(latlng);
    setLoading(true);

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latlng.lat}&lon=${latlng.lng}&format=json`
      );
      const data = await res.json();
      const addr = data.display_name;
      setAddress(addr);
      onAddressSelect(addr, latlng);
    } catch (err) {
      const fallback = `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
      setAddress(fallback);
      onAddressSelect(fallback, latlng);
    }

    setLoading(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latlng = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        await handleLocationSelect(latlng);
      },
      () => {
        setLoading(false);
        alert("Could not get your location");
      }
    );
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <p style={styles.title}>📍 Select Location</p>
        <button type="button" onClick={useMyLocation} style={styles.myLocBtn}>
          {loading ? "Getting..." : "📌 Use My Location"}
        </button>
      </div>

      <p style={styles.hint}>
        Tap on the map to select your service location
      </p>

      <div style={styles.mapWrap}>
        <MapContainer
          center={defaultCenter}
          zoom={13}
          style={{ height: "100%", width: "100%", borderRadius: 16 }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationPicker onLocationSelect={handleLocationSelect} />
          {position && (
            <Marker position={position}>
              <Popup>Service location</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {address && (
        <div style={styles.addressBox}>
          <span style={styles.addressIcon}>📍</span>
          <p style={styles.addressText}>{address}</p>
        </div>
      )}
    </div>
  );
}

export default MapPicker;

const styles = {
  wrapper: { marginBottom: 16 },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  title: { fontSize: 13, fontWeight: 700, color: "#555" },
  myLocBtn: {
    background: "#fff0eb",
    border: "1px solid #ffe0d0",
    color: "#FF6B35",
    fontSize: 12,
    fontWeight: 700,
    padding: "6px 12px",
    borderRadius: 10,
    cursor: "pointer",
  },
  hint: { fontSize: 11, color: "#aaa", marginBottom: 8 },
  mapWrap: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    border: "1.5px solid #e5e7eb",
  },
  addressBox: {
    display: "flex",
    gap: 8,
    alignItems: "flex-start",
    background: "#f0fdf4",
    border: "1px solid #86efac",
    borderRadius: 12,
    padding: "10px 14px",
    marginTop: 10,
  },
  addressIcon: { fontSize: 16, flexShrink: 0 },
  addressText: {
    fontSize: 12,
    color: "#15803d",
    fontWeight: 600,
    lineHeight: 1.4,
  },
};