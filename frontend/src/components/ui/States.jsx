import { FaInbox } from 'react-icons/fa';

export const EmptyState = ({ icon: Icon = FaInbox, title, description, action }) => (
  <div className="glass-card flex flex-col items-center gap-3 px-6 py-16 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-2xl text-primary">
      <Icon />
    </div>
    <h3 className="text-lg font-semibold">{title}</h3>
    {description && <p className="max-w-sm text-sm text-ink-soft">{description}</p>}
    {action}
  </div>
);

export const PageLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      <p className="text-sm text-ink-soft">Loading…</p>
    </div>
  </div>
);
