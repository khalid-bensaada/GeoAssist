import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [33.5731, -7.5898];
const DEFAULT_ZOOM = 12;
const FOCUS_ZOOM = 15;

const iconCache = {};

function getIcon(color, highlight) {
  if (!color) {
    return null;
  }

  const key = `${color}-${highlight}`;

  if (!iconCache[key]) {
    const size = highlight ? 28 : 18;
    const border = highlight ? "3px solid #111827" : "2px solid #fff";

    iconCache[key] = L.divIcon({
      className: "",
      html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;border:${border};background:${color};box-shadow:0 0 0 1px rgba(0,0,0,0.3)"></span>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }

  return iconCache[key];
}

function ViewController({ center, positions }) {
  const map = useMap();
  const centerKey = center ? center.join(",") : "";
  const positionsKey = JSON.stringify(positions);

  useEffect(() => {
    if (centerKey) {
      map.setView(centerKey.split(",").map(Number), FOCUS_ZOOM);
      return;
    }

    const points = JSON.parse(positionsKey);

    if (points.length === 1) {
      map.setView(points[0], FOCUS_ZOOM);
    } else if (points.length > 1) {
      map.fitBounds(points, { padding: [30, 30], maxZoom: FOCUS_ZOOM });
    }
  }, [map, centerKey, positionsKey]);

  return null;
}

export default function MapView({
  height = 400,
  markers = [],
  center,
  fitPoints,
  children,
}) {
  const positions = fitPoints || markers.map((marker) => marker.position);

  return (
    <div
      style={{ height }}
      className="relative z-0 overflow-hidden rounded-xl border border-slate-200"
    >
      <MapContainer
        center={center || DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ViewController
          center={fitPoints ? undefined : center}
          positions={positions}
        />

        {markers.map((marker) => {
          const icon = getIcon(marker.color, marker.highlight);

          return (
            <Marker
              key={marker.id}
              position={marker.position}
              zIndexOffset={marker.highlight ? 1000 : 0}
              {...(icon ? { icon } : {})}
            >
              <Popup>
                <p className="font-semibold">{marker.title}</p>
                {marker.content}
              </Popup>
            </Marker>
          );
        })}

        {children}
      </MapContainer>
    </div>
  );
}
