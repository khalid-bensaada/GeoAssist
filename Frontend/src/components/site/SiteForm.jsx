import { useState } from "react";
import { getErrorMessage } from "../../api/axios";
import { createSite, updateSite } from "../../api/site.api";
import ErrorMessage from "../common/ErrorMessage";
import LocationPicker from "../map/LocationPicker";
import { formatSecteur } from "../../utils/formatSecteur";
import {
  cardClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "../../utils/styles";

export default function SiteForm({ site, secteurs, onSaved, onCancel }) {
  const isEdit = Boolean(site);

  const [name, setName] = useState(site?.name || "");
  const [adresse, setAdresse] = useState(site?.adresse || "");
  const [secteur, setSecteur] = useState("");
  const [location, setLocation] = useState(site?.location || null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = isEdit
    ? name.trim() !== "" && adresse.trim() !== ""
    : name.trim() !== "" &&
      adresse.trim() !== "" &&
      secteur !== "" &&
      location !== null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isEdit) {
        await updateSite(site._id, { name, adresse });
        onSaved("Site updated successfully");
      } else {
        await createSite({ name, adresse, secteur, location });
        onSaved("Site created successfully");
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-4`}>
      <h2 className="text-lg font-semibold">
        {isEdit ? "Edit site" : "New site"}
      </h2>

      <div className="space-y-1">
        <label htmlFor="site-name" className={labelClass}>
          Name
        </label>
        <input
          id="site-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="site-adresse" className={labelClass}>
          Adresse
        </label>
        <input
          id="site-adresse"
          value={adresse}
          onChange={(event) => setAdresse(event.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="site-secteur" className={labelClass}>
          Secteur
        </label>

        {isEdit ? (
          <select
            id="site-secteur"
            value={site.secteur._id}
            disabled
            className={inputClass}
          >
            <option value={site.secteur._id}>
              {formatSecteur(site.secteur)}
            </option>
          </select>
        ) : (
          <select
            id="site-secteur"
            value={secteur}
            onChange={(event) => setSecteur(event.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select a secteur</option>
            {secteurs.map((item) => (
              <option key={item._id} value={item._id}>
                {formatSecteur(item)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="space-y-1">
        <span className={labelClass}>Location</span>
        <LocationPicker
          value={location}
          onChange={setLocation}
          disabled={isEdit}
          height={280}
        />
      </div>

      {isEdit && (
        <p className="text-sm text-slate-500">
          Secteur and location are frozen after the first report.
        </p>
      )}

      <ErrorMessage message={error} />

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className={primaryButtonClass}
        >
          {submitting ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={secondaryButtonClass}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
