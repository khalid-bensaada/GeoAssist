export default function Loader() {
  return (
    <div role="status" className="flex items-center justify-center p-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
