import { useState } from "react";
import L from "leaflet";
import { Circle, CircleMarker, Popup } from "react-leaflet";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { prendreEnCharge, proches } from "../../api/intervention.api";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import MapView from "../../components/map/MapView";
import useAuth from "../../hooks/useAuth";
import { formatSecteur } from "../../utils/formatSecteur";
import { toLeaflet } from "../../utils/geo";
import {
  cardClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../../utils/styles";

const MIN_RAYON = 0.1;
const MAX_RAYON = 50;
const RESULT_COLOR = "#d97706";
const SELECTED_COLOR = "#dc2626";

function hasLocation(location) {
  return (
    Array.isArray(location?.coordinates) && location.coordinates.length === 2
  );
}

function getBlocker(user) {
  if (!user.disponible) {
    return {
      message:
        "You are marked as unavailable. Turn your availability on to search for missions.",
      to: "/technicien/position",
      label: "Go to availability",
    };
  }

  if (!hasLocation(user.location)) {
    return {
      message:
        "Your position is not set. Set it before searching for missions.",
      to: "/technicien/position",
      label: "Set my position",
    };
  }

  if (user.missionActive) {
    return {
      message:
        "You already have an active mission. Finish it before taking another one.",
      to: `/technicien/missions/${user.missionActive}`,
      label: "Open my mission",
    };
  }

  return null;
}

function validateRayon(value) {
  if (value.trim() === "") {
    return "Rayon is required";
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return "Rayon must be a number";
  }

  if (number < MIN_RAYON || number > MAX_RAYON) {
    return `Rayon must be between ${MIN_RAYON} and ${MAX_RAYON} km`;
  }

  return "";
}

function buildFitPoints(techPosition, rayonKm, results) {
  const points = [techPosition];

  if (rayonKm) {
    const bounds = L.latLng(techPosition).toBounds(rayonKm * 2000);

    points.push(
      [bounds.getSouth(), bounds.getWest()],
      [bounds.getNorth(), bounds.getEast()],
    );
  }

  (results || []).forEach((item) => {
    points.push(toLeaflet(item.location));
  });

  return points;
}

export default function SearchPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [rayon, setRayon] = useState("10");
  const [results, setResults] = useState(null);
  const [searchedRayon, setSearchedRayon] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [takingId, setTakingId] = useState(null);

  const blocker = getBlocker(user);
  const rayonError = validateRayon(rayon);

  async function runSearch(rayonKm) {
    setLoading(true);
    setError("");

    try {
      const data = await proches(rayonKm);

      setResults(data);
      setSearchedRayon(rayonKm);
      setSelectedId(null);

      return true;
    } catch (err) {
      setError(getErrorMessage(err));

      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event) {
    event.preventDefault();

    if (blocker || rayonError) {
      return;
    }

    setNotice("");
    await runSearch(Number(rayon));
  }

  async function handleTake(item) {
    if (!window.confirm("Prendre en charge cette mission ?")) {
      return;
    }

    setError("");
    setNotice("");
    setTakingId(item._id);

    try {
      await prendreEnCharge(item._id, searchedRayon);
      await refreshUser();

      navigate(`/technicien/missions/${item._id}`, {
        state: { message: "Mission assigned to you" },
      });
    } catch (err) {
      if (err.response?.status === 409) {
        await refreshUser().catch(() => null);

        const refreshed = await runSearch(searchedRayon);

        if (refreshed) {
          setNotice(
            "This mission is no longer available. The list has been refreshed.",
          );
        }
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setTakingId(null);
    }
  }

  if (blocker) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Rechercher</h1>

        <div className={`${cardClass} space-y-3`}>
          <p className="text-sm text-slate-700">{blocker.message}</p>
          <Link to={blocker.to} className={primaryButtonClass}>
            {blocker.label}
          </Link>
        </div>
      </div>
    );
  }

  const techPosition = toLeaflet(user.location);

  const markers = (results || []).map((item) => {
    const highlighted = item._id === selectedId;

    return {
      id: item._id,
      position: toLeaflet(item.location),
      title: item.titre,
      color: highlighted ? SELECTED_COLOR : RESULT_COLOR,
      highlight: highlighted,
      content: (
        <div className="text-sm">
          <p>{item.site?.name}</p>
          <p>{item.distanceKm} km</p>
        </div>
      ),
    };
  });

  const fitPoints = buildFitPoints(techPosition, searchedRayon, results);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Rechercher</h1>

      <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor="search-rayon" className={labelClass}>
            Rayon (km)
          </label>
          <input
            id="search-rayon"
            type="number"
            step="0.1"
            min={MIN_RAYON}
            max={MAX_RAYON}
            value={rayon}
            onChange={(event) => setRayon(event.target.value)}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={Boolean(rayonError) || loading}
          className={primaryButtonClass}
        >
          {loading ? "Recherche..." : "Rechercher"}
        </button>
      </form>

      <ErrorMessage message={rayonError} />
      <ErrorMessage message={error} />

      {notice && (
        <p
          role="status"
          className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800"
        >
          {notice}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <MapView height={420} markers={markers} fitPoints={fitPoints}>
          <CircleMarker
            center={techPosition}
            radius={8}
            pathOptions={{
              color: "#1d4ed8",
              fillColor: "#2563eb",
              fillOpacity: 1,
            }}
          >
            <Popup>My position</Popup>
          </CircleMarker>

          {searchedRayon && (
            <Circle
              center={techPosition}
              radius={searchedRayon * 1000}
              pathOptions={{ color: "#2563eb", weight: 2, fillOpacity: 0.05 }}
            />
          )}
        </MapView>

        <div>
          {loading && !results ? (
            <Loader />
          ) : results === null ? (
            <EmptyState message="Choose a radius and start a search." />
          ) : results.length === 0 ? (
            <EmptyState message="Aucune demande dans ce rayon" />
          ) : (
            <ul className="space-y-3">
              {results.map((item) => {
                const isSelected = item._id === selectedId;

                return (
                  <li
                    key={item._id}
                    className={`flex items-start justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm ${
                      isSelected
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-slate-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(item._id)}
                      className="flex-1 space-y-1 text-left"
                    >
                      <span className="block font-medium">{item.titre}</span>
                      <span className="block text-sm text-slate-600">
                        {item.site?.name}
                      </span>
                      <span className="block text-sm text-slate-500">
                        {formatSecteur(item.secteur)}
                      </span>
                      <span className="block text-sm font-medium text-slate-700">
                        {item.distanceKm} km
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTake(item)}
                      disabled={takingId !== null}
                      className={primaryButtonClass}
                    >
                      {takingId === item._id ? "Envoi..." : "Prendre en charge"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
