import { formatDistanceToNow, format } from 'date-fns';

export const timeAgo = (date) => formatDistanceToNow(new Date(date), { addSuffix: true });

export const formatDate = (date, pattern = 'MMM d, yyyy') => format(new Date(date), pattern);

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
    amount || 0
  );

export const statusLabel = {
  open: 'Open',
  claimed: 'Claim in progress',
  resolved: 'Resolved',
  closed: 'Closed',
  pending: 'Pending review',
  admin_verified: 'Verified — awaiting owner',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const truncate = (text, max = 120) =>
  text && text.length > max ? `${text.slice(0, max).trim()}…` : text;
