import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { createIntervention } from "../../api/intervention.api";
import { listSites } from "../../api/site.api";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import MapView from "../../components/map/MapView";
import { buildSiteMarkers } from "../../components/map/Markers";
import {
  cardClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../../utils/styles";

export default function ReportInterventionPage() {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [siteId, setSiteId] = useState("");
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await listSites();

        if (!ignore) {
          setSites(data);
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  const selectedSite = sites.find((site) => site._id === siteId);
  const canSubmit =
    siteId !== "" && titre.trim() !== "" && description.trim() !== "";

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    try {
      const intervention = await createIntervention({
        site: siteId,
        titre,
        description,
      });

      navigate(`/client/interventions/${intervention._id}`, {
        state: { message: "Intervention reported successfully" },
      });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  if (loadError) {
    return <ErrorMessage message={loadError} />;
  }

  if (sites.length === 0) {
    return (
      <EmptyState message="You need at least one site before reporting an intervention.">
        <Link to="/client/sites" className={primaryButtonClass}>
          Create a site
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Report an intervention</h1>

      <form
        onSubmit={handleSubmit}
        className={`${cardClass} max-w-2xl space-y-4`}
      >
        <div className="space-y-1">
          <label htmlFor="report-site" className={labelClass}>
            Site
          </label>
          <select
            id="report-site"
            value={siteId}
            onChange={(event) => setSiteId(event.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select a site</option>
            {sites.map((site) => (
              <option key={site._id} value={site._id}>
                {site.name}
              </option>
            ))}
          </select>
        </div>

        {selectedSite && (
          <MapView height={220} markers={buildSiteMarkers([selectedSite])} />
        )}

        <div className="space-y-1">
          <label htmlFor="report-titre" className={labelClass}>
            Titre
          </label>
          <input
            id="report-titre"
            value={titre}
            onChange={(event) => setTitre(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="report-description" className={labelClass}>
            Description
          </label>
          <textarea
            id="report-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className={inputClass}
            required
          />
        </div>

        <ErrorMessage message={submitError} />

        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className={primaryButtonClass}
        >
          {submitting ? "Sending..." : "Report"}
        </button>
      </form>
    </div>
  );
}
