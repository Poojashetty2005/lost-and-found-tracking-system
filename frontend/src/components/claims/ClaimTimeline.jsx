import { FaCheckCircle, FaClock, FaTimesCircle, FaShieldAlt } from 'react-icons/fa';
import { timeAgo } from '@/utils/format';

const stepIcon = {
  pending: FaClock,
  admin_verified: FaShieldAlt,
  approved: FaCheckCircle,
  rejected: FaTimesCircle,
};

const stepColor = {
  pending: 'bg-warn/15 text-warn',
  admin_verified: 'bg-primary-light text-primary',
  approved: 'bg-found-light text-found',
  rejected: 'bg-lost-light text-lost',
};

const stepLabel = {
  pending: 'Claim submitted',
  admin_verified: 'Verified by admin',
  approved: 'Approved by owner',
  rejected: 'Rejected',
};

const ClaimTimeline = ({ history = [] }) => (
  <ol className="space-y-4">
    {history.map((entry, i) => {
      const Icon = stepIcon[entry.status] || FaClock;
      return (
        <li key={i} className="flex gap-3">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${stepColor[entry.status]}`}>
            <Icon className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-sm font-medium">{stepLabel[entry.status] || entry.status}</p>
            {entry.note && <p className="mt-0.5 text-sm text-ink-soft">{entry.note}</p>}
            <p className="mt-0.5 text-xs text-ink-soft/70">{timeAgo(entry.changedAt)}</p>
          </div>
        </li>
      );
    })}
  </ol>
);

export default ClaimTimeline;
