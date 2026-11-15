import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Chargement…', className = '' }) {
  const color = className.includes('text-') ? '' : 'text-navy-700';
  return (
    <div className={`flex items-center justify-center gap-3 py-16 ${color} ${className}`} role="status" aria-live="polite">
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist">
      <Spinner />
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 font-semibold underline">
          Réessayer
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-mist px-6 py-14 text-center">
      <h3 className="text-lg font-bold text-navy-800">{title}</h3>
      {text && <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
