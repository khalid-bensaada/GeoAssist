import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { listInterventions } from "../../api/intervention.api";
import { listSecteurs } from "../../api/secteur.api";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import InterventionCard from "../../components/intervention/InterventionCard";
import InterventionFilters from "../../components/intervention/InterventionFilters";
import { primaryButtonClass } from "../../utils/styles";

const EMPTY_FILTERS = { statut: "", secteur: "" };

export default function InterventionsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [secteurs, setSecteurs] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listSecteurs()
      .then(setSecteurs)
      .catch(() => setSecteurs([]));
  }, []);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await listInterventions(filters);

        if (!ignore) {
          setInterventions(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err));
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
  }, [filters]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mes interventions</h1>
        <Link
          to="/client/interventions/nouvelle"
          className={primaryButtonClass}
        >
          Report
        </Link>
      </div>

      <InterventionFilters
        filters={filters}
        secteurs={secteurs}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      <ErrorMessage message={error} />

      {loading ? (
        <Loader />
      ) : interventions.length === 0 && !error ? (
        <EmptyState message="No interventions found." />
      ) : (
        <ul className="space-y-3">
          {interventions.map((intervention) => (
            <InterventionCard
              key={intervention._id}
              intervention={intervention}
              to={`/client/interventions/${intervention._id}`}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
