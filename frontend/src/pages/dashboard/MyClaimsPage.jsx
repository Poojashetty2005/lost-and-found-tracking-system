import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { claimService } from '@/services/claimService';
import { PageLoader } from '@/components/ui/States';
import { statusLabel, timeAgo } from '@/utils/format';

const statusBadgeClass = {
  pending: 'bg-warn/15 text-warn',
  admin_verified: 'bg-primary-light text-primary',
  approved: 'bg-found-light text-found',
  rejected: 'bg-lost-light text-lost',
};

const ClaimRow = ({ claim, perspective }) => (
  <Link
    to={`/claims/${claim._id}`}
    className="flex items-center gap-4 border-b border-ink/5 p-4 last:border-0 hover:bg-ink/[0.02] dark:border-white/10 dark:hover:bg-white/5"
  >
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-ink/5">
      {claim.item?.images?.[0]?.url && (
        <img src={claim.item.images[0].url} alt="" className="h-full w-full object-cover" />
      )}
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate font-medium">{claim.item?.title}</p>
      <p className="truncate text-xs text-ink-soft">
        {perspective === 'submitted' ? 'Your claim' : `From ${claim.claimant?.name}`} · {timeAgo(claim.createdAt)}
      </p>
    </div>
    <span className={`badge shrink-0 ${statusBadgeClass[claim.status]}`}>{statusLabel[claim.status]}</span>
  </Link>
);

const MyClaimsPage = () => {
  const [submitted, setSubmitted] = useState(null);
  const [received, setReceived] = useState(null);
  const [tab, setTab] = useState('submitted');

  useEffect(() => {
    claimService.mySubmitted().then(({ data }) => setSubmitted(data.data.claims));
    claimService.myReceived().then(({ data }) => setReceived(data.data.claims));
  }, []);

  if (!submitted || !received) return <PageLoader />;

  const list = tab === 'submitted' ? submitted : received;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">My claims</h1>

      <div className="mt-4 inline-flex rounded-full bg-ink/5 p-1 dark:bg-white/10">
        <button
          onClick={() => setTab('submitted')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            tab === 'submitted' ? 'bg-white shadow-sm dark:bg-white/20' : 'text-ink-soft'
          }`}
        >
          Submitted ({submitted.length})
        </button>
        <button
          onClick={() => setTab('received')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            tab === 'received' ? 'bg-white shadow-sm dark:bg-white/20' : 'text-ink-soft'
          }`}
        >
          Received ({received.length})
        </button>
      </div>

      <div className="glass-card mt-6 overflow-hidden p-0">
        {list.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-ink-soft">
            {tab === 'submitted' ? "You haven't filed any claims yet." : 'No one has claimed your items yet.'}
          </p>
        ) : (
          list.map((claim) => <ClaimRow key={claim._id} claim={claim} perspective={tab} />)
        )}
      </div>
    </div>
  );
};

export default MyClaimsPage;
