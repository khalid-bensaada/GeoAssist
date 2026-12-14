import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/axios";
import { getIntervention } from "../../api/intervention.api";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import Toast from "../../components/common/Toast";
import InterventionDetail from "../../components/intervention/InterventionDetail";
import JournalList from "../../components/intervention/JournalList";
import NoteForm from "../../components/intervention/NoteForm";
import { STATUTS } from "../../utils/constants";

export default function InterventionDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");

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

  async function handleNoteAdded() {
    setMessage("Note added successfully");
    await load();
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="space-y-4">
      <Link
        to="/client/interventions"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Back to interventions
      </Link>

      <Toast message={message} onClose={() => setMessage("")} />
      <ErrorMessage message={error} />

      {intervention && (
        <>
          <InterventionDetail intervention={intervention} />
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
