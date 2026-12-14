import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../../api/axios";
import { listSecteurs } from "../../api/secteur.api";
import { listSites } from "../../api/site.api";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import Toast from "../../components/common/Toast";
import MapView from "../../components/map/MapView";
import { buildSiteMarkers } from "../../components/map/Markers";
import SiteForm from "../../components/site/SiteForm";
import { formatSecteur } from "../../utils/formatSecteur";
import {
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "../../utils/styles";

export default function SitesPage() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [sitesData, secteursData] = await Promise.all([
        listSites(),
        listSecteurs({ actif: true }),
      ]);

      setSites(sitesData);
      setSecteurs(secteursData);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaved(successMessage) {
    setEditing(null);
    setMessage(successMessage);
    await load();
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sites</h1>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={primaryButtonClass}
          >
            New site
          </button>
        )}
      </div>

      <Toast message={message} onClose={() => setMessage("")} />
      <ErrorMessage message={error} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {editing && (
            <SiteForm
              key={editing === "new" ? "new" : editing._id}
              site={editing === "new" ? null : editing}
              secteurs={secteurs}
              onSaved={handleSaved}
              onCancel={() => setEditing(null)}
            />
          )}

          {sites.length === 0 && !error ? (
            <EmptyState message="You have no sites yet." />
          ) : (
            <ul className="space-y-3">
              {sites.map((site) => (
                <li
                  key={site._id}
                  className={`${cardClass} flex items-start justify-between gap-3`}
                >
                  <div>
                    <p className="font-medium">{site.name}</p>
                    <p className="text-sm text-slate-600">{site.adresse}</p>
                    <p className="text-sm text-slate-500">
                      {formatSecteur(site.secteur)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMessage("");
                      setEditing(site);
                    }}
                    className={secondaryButtonClass}
                  >
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <MapView height={480} markers={buildSiteMarkers(sites)} />
      </div>
    </div>
  );
}
