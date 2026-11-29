// Shared portal page primitives.
export function Page({ title, action, children }) {
  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          {title}
        </h1>
        {action}
      </header>
      {children}
    </div>
  );
}

export function Button({ children, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "" }) {
  return (
    <article
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 ${className}`}
    >
      {children}
    </article>
  );
}

export function QueryState({ query, children }) {
  if (query.isPending) return <p className="text-slate-500">جارٍ التحميل...</p>;
  if (query.isError)
    return <p className="break-words text-red-600">{query.error.message}</p>;
  return children;
}
