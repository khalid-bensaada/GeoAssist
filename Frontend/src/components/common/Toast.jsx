export default function Toast({ message, onClose }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="font-medium hover:underline"
      >
        Close
      </button>
    </div>
  );
}
