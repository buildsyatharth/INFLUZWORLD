export default function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="ds-empty-state">
      <p className="ds-empty-title">{title}</p>
      {description ? (
        <p className="ds-empty-description">{description}</p>
      ) : null}
    </div>
  );
}
