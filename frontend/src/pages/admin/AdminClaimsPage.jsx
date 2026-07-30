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

const AdminClaimsPage = () => {
  const [claims, setClaims] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const params = { limit: 50 };
    if (statusFilter) params.status = statusFilter;
    claimService.list(params).then(({ data }) => setClaims(data.data.claims));
  }, [statusFilter]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">Claims</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="admin_verified">Admin verified</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {!claims ? (
        <PageLoader />
      ) : (
        <div className="glass-card mt-6 overflow-hidden p-0">
          {claims.length === 0 && <p className="px-6 py-16 text-center text-sm text-ink-soft">No claims found.</p>}
          {claims.map((claim) => (
            <Link
              key={claim._id}
              to={`/claims/${claim._id}`}
              className="flex items-center gap-4 border-b border-ink/5 p-4 last:border-0 hover:bg-ink/[0.02] dark:border-white/10 dark:hover:bg-white/5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{claim.item?.title}</p>
                <p className="truncate text-xs text-ink-soft">
                  {claim.claimant?.name} claiming from {claim.itemOwner?.name} · {timeAgo(claim.createdAt)}
                </p>
              </div>
              <span className={`badge shrink-0 ${statusBadgeClass[claim.status]}`}>{statusLabel[claim.status]}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminClaimsPage;
