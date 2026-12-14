import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { changerStatut, getIntervention } from "../../api/intervention.api";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import Toast from "../../components/common/Toast";
import InterventionDetail from "../../components/intervention/InterventionDetail";
import JournalList from "../../components/intervention/JournalList";
import NoteForm from "../../components/intervention/NoteForm";
import useAuth from "../../hooks/useAuth";
import { STATUTS } from "../../utils/constants";
import { primaryButtonClass } from "../../utils/styles";

const ACTIONS = {
  [STATUTS.AFFECTEE]: {
    target: STATUTS.EN_COURS,
    label: "Démarrer",
    confirmText: null,
    success: "Mission started",
  },
  [STATUTS.EN_COURS]: {
    target: STATUTS.TERMINEE,
    label: "Terminer",
    confirmText: "Terminer cette mission ?",
    success: "Mission completed",
  },
};

export default function MissionDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getIntervention(id);

      setIntervention(data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  async function handleAction(action) {
    if (action.confirmText && !window.confirm(action.confirmText)) {
      return;
    }

    setError("");
    setMessage("");
    setActing(true);

    try {
      await changerStatut(id, action.target);
      await load();
      await refreshUser();
      setMessage(action.success);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  }

  async function handleNoteAdded() {
    setMessage("Note added successfully");
    await load();
  }

  if (loading) {
    return <Loader />;
  }

  const action = intervention ? ACTIONS[intervention.statut] : null;

  return (
    <div className="space-y-4">
      <Link
        to="/technicien/missions"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Back to missions
      </Link>

      <Toast message={message} onClose={() => setMessage("")} />
      <ErrorMessage message={error} />

      {intervention && (
        <>
          <InterventionDetail intervention={intervention} />

          {action && (
            <div>
              <button
                type="button"
                onClick={() => handleAction(action)}
                disabled={acting}
                className={primaryButtonClass}
              >
                {acting ? "Envoi..." : action.label}
              </button>
            </div>
          )}

          <JournalList
            historique={intervention.historique}
            notes={intervention.notes}
          />

          <NoteForm
            interventionId={intervention._id}
            closed={intervention.statut === STATUTS.TERMINEE}
            onAdded={handleNoteAdded}
          />
        </>
      )}
    </div>
  );
}
