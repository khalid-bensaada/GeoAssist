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
import useAuth from "../../hooks/useAuth";
import { primaryButtonClass } from "../../utils/styles";

const EMPTY_FILTERS = { statut: "", secteur: "" };

export default function MissionsPage() {
  const { user } = useAuth();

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

  const activeId = user.missionActive ? String(user.missionActive) : null;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Mes missions</h1>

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
        <EmptyState message="You have no missions yet.">
          <Link to="/technicien/rechercher" className={primaryButtonClass}>
            Search for missions
          </Link>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {interventions.map((intervention) => (
            <InterventionCard
              key={intervention._id}
              intervention={intervention}
              to={`/technicien/missions/${intervention._id}`}
              highlight={intervention._id === activeId}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
