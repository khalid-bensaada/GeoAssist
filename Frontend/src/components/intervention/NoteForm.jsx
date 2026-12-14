import { useState } from "react";
import { getErrorMessage } from "../../api/axios";
import { addNote } from "../../api/intervention.api";
import ErrorMessage from "../common/ErrorMessage";
import {
  cardClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../../utils/styles";

const MAX_LENGTH = 1000;

export default function NoteForm({ interventionId, closed, onAdded }) {
  const [texte, setTexte] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (closed) {
    return (
      <p className={`${cardClass} text-sm text-slate-600`}>
        This intervention is closed, the journal is locked.
      </p>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await addNote(interventionId, texte);
      setTexte("");
      await onAdded();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-3`}>
      <label htmlFor="note-texte" className={labelClass}>
        Add a note
      </label>

      <textarea
        id="note-texte"
        value={texte}
        onChange={(event) => setTexte(event.target.value)}
        maxLength={MAX_LENGTH}
        rows={3}
        className={inputClass}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {texte.length}/{MAX_LENGTH}
        </span>
        <button
          type="submit"
          disabled={texte.trim() === "" || submitting}
          className={primaryButtonClass}
        >
          {submitting ? "Sending..." : "Add note"}
        </button>
      </div>

      <ErrorMessage message={error} />
    </form>
  );
}
