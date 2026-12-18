export default function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="py-10 text-center">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
      {description ? (
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{description}</p>
      ) : null}
    </div>
  );
}
