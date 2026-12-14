import { useState } from "react";
import { Marker, useMapEvents } from "react-leaflet";
import { toGeoJSON, toLeaflet } from "../../utils/geo";
import MapView from "./MapView";

function ClickHandler({ onPick, disabled }) {
  useMapEvents({
    click(event) {
      if (!disabled) {
        onPick(toGeoJSON(event.latlng.lat, event.latlng.lng));
      }
    },
  });

  return null;
}

export default function LocationPicker({
  value,
  onChange,
  disabled = false,
  height = 320,
}) {
  const [initialCenter] = useState(() =>
    value ? toLeaflet(value) : undefined,
  );
  const position = value ? toLeaflet(value) : null;

  return (
    <div className={`space-y-2 ${disabled ? "opacity-70" : ""}`}>
      <MapView height={height} center={initialCenter}>
        <ClickHandler onPick={onChange} disabled={disabled} />
        {position && <Marker position={position} />}
      </MapView>

      <p className="text-sm text-slate-600">
        {position
          ? `Selected: ${position[0].toFixed(5)}, ${position[1].toFixed(5)}`
          : "Click on the map to choose a location"}
      </p>
    </div>
  );
}
