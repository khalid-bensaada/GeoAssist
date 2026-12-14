export default function EmptyState({ message, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-sm text-slate-600">{message}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
