import { Link } from 'react-router-dom';

const MatchesList = ({ matches, targetType }) => {
  if (!matches?.length) return null;

  return (
    <div className="glass-card p-5">
      <h3 className="font-display text-base font-semibold">Possible matches</h3>
      <p className="mt-1 text-xs text-ink-soft">
        Suggested by comparing category, color, brand, date, and description similarity.
      </p>
      <div className="mt-4 space-y-3">
        {matches.map(({ item, score }) => (
          <Link
            key={item._id}
            to={`/${targetType === 'LostItem' ? 'lost-items' : 'found-items'}/${item._id}`}
            className="flex items-center gap-3 rounded-xl border border-ink/5 p-3 transition-colors hover:border-primary/40 dark:border-white/10"
          >
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ink/5">
              {item.images?.[0]?.url && (
                <img src={item.images[0].url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="truncate text-xs text-ink-soft">{item.location?.address}</p>
            </div>
            <span className="shrink-0 rounded-full bg-primary-light px-2.5 py-1 font-mono text-xs font-semibold text-primary">
              {Math.round(score * 100)}%
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MatchesList;
