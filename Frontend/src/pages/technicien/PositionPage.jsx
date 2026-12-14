import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { updateDisponibilite, updatePosition } from "../../api/technicien.api";
import ErrorMessage from "../../components/common/ErrorMessage";
import Toast from "../../components/common/Toast";
import LocationPicker from "../../components/map/LocationPicker";
import MapView from "../../components/map/MapView";
import useAuth from "../../hooks/useAuth";
import useGeolocation from "../../hooks/useGeolocation";
import { formatDate } from "../../utils/formatDate";
import { toLeaflet } from "../../utils/geo";
import {
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "../../utils/styles";

function hasLocation(location) {
  return (
    Array.isArray(location?.coordinates) && location.coordinates.length === 2
  );
}

export default function PositionPage() {
  const { user, refreshUser } = useAuth();
  const {
    loading: locating,
    error: geoError,
    locate,
    reset,
  } = useGeolocation();

  const [selected, setSelected] = useState(null);
  const [manual, setManual] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const current = hasLocation(user.location) ? user.location : null;
  const displayed = selected || current;
  const showPicker = manual || Boolean(geoError);

  async function handleLocate() {
    setMessage("");
    setError("");

    const point = await locate();

    if (point) {
      setSelected(point);
    }
  }

  async function handleConfirm() {
    setError("");
    setSaving(true);

    try {
      await updatePosition(selected);
      await refreshUser();
      setSelected(null);
      setManual(false);
      reset();
      setMessage("Position updated successfully");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle() {
    const next = !user.disponible;

    setError("");
    setMessage("");
    setToggling(true);

    try {
      await updateDisponibilite(next);
      await refreshUser();
      setMessage(next ? "You are now available" : "You are now unavailable");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  }

  const markers = displayed
    ? [
        {
          id: "technicien",
          position: toLeaflet(displayed),
          title: selected ? "New position" : "Current position",
          color: "#2563eb",
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Position</h1>

      <Toast message={message} onClose={() => setMessage("")} />
      <ErrorMessage message={error} />

      <section className={`${cardClass} space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Availability</h2>
            <p
              className={`text-sm font-medium ${
                user.disponible ? "text-green-700" : "text-slate-500"
              }`}
            >
              {user.disponible ? "Available" : "Unavailable"}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={user.disponible}
            aria-label="Availability"
            onClick={handleToggle}
            disabled={toggling}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-60 ${
              user.disponible ? "bg-green-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                user.disponible ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {user.missionActive && (
          <div className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <p>
              You have an active mission. Turning availability off does not
              interrupt it.
            </p>
            <Link
              to={`/technicien/missions/${user.missionActive}`}
              className="font-medium underline"
            >
              Open my mission
            </Link>
          </div>
        )}
      </section>

      <section className={`${cardClass} space-y-3`}>
        <div>
          <h2 className="text-lg font-semibold">My position</h2>
          <p className="text-sm text-slate-600">
            {current
              ? `Last update: ${formatDate(user.positionUpdatedAt)}`
              : "No position recorded yet"}
          </p>
        </div>

        <ErrorMessage message={geoError} />

        {showPicker ? (
          <LocationPicker value={displayed} onChange={setSelected} />
        ) : (
          <MapView height={320} markers={markers} />
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLocate}
            disabled={locating}
            className={primaryButtonClass}
          >
            {locating ? "Localisation..." : "Utiliser ma position"}
          </button>

          <button
            type="button"
            onClick={() => setManual((value) => !value)}
            className={secondaryButtonClass}
          >
            {showPicker ? "Masquer la carte" : "Choisir sur la carte"}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selected || saving}
            className={primaryButtonClass}
          >
            {saving ? "Envoi..." : "Confirmer la position"}
          </button>
        </div>
      </section>
    </div>
  );
}
