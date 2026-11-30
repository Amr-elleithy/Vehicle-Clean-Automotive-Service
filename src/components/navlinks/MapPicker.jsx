import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [24.7136, 46.6753]; // Riyadh, change if needed

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function FlyTo({ position }) {
  const map = useMap();
  if (position) map.flyTo(position, Math.max(map.getZoom(), 15));
  return null;
}

export default function MapPicker({ latitude, longitude, onChange }) {
  const [flyTarget, setFlyTarget] = useState(null);

  const hasPosition = latitude !== "" && longitude !== "" && latitude != null && longitude != null;
  const position = hasPosition ? [Number(latitude), Number(longitude)] : null;

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        onChange({ lat, lng });
        setFlyTarget([lat, lng]);
      },
      () => alert("تعذر تحديد موقعك"),
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="font-medium">موقع البداية</label>
        <button
          type="button"
          onClick={useMyLocation}
          className="text-sm text-blue-600 hover:underline"
        >
          استخدم موقعي الحالي
        </button>
      </div>

      <div className="isolate rounded-lg overflow-hidden border" dir="ltr">
        <MapContainer
          center={position || DEFAULT_CENTER}
          zoom={position ? 15 : 11}
          style={{ height: 280, width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          <FlyTo position={flyTarget} />
          {position && <Marker position={position} />}
        </MapContainer>
      </div>

      <p className="text-xs text-gray-500 mt-1 text-right">
        {hasPosition
          ? `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`
          : "اضغط على الخريطة لتحديد الموقع"}
      </p>
    </div>
  );
}