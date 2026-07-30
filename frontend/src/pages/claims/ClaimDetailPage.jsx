import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { claimService } from '@/services/claimService';
import { useAuth } from '@/hooks/useAuth';
import { PageLoader } from '@/components/ui/States';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ClaimTimeline from '@/components/claims/ClaimTimeline';
import { formatDate, statusLabel } from '@/utils/format';
import { toast } from '@/utils/toast';

const statusBadgeClass = {
  pending: 'bg-warn/15 text-warn',
  admin_verified: 'bg-primary-light text-primary',
  approved: 'bg-found-light text-found',
  rejected: 'bg-lost-light text-lost',
};

const ClaimDetailPage = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [acting, setActing] = useState(false);

  const load = () => claimService.getById(id).then(({ data }) => setClaim(data.data.claim));

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isOwner = user && claim && String(claim.itemOwner._id) === String(user._id);

  const handleVerify = async () => {
    setActing(true);
    try {
      await claimService.verify(id, note);
      toast.success('Claim verified and sent to the item owner');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not verify this claim.');
    } finally {
      setActing(false);
    }
  };

  const handleDecision = async (decision) => {
    setActing(true);
    try {
      await claimService.decide(id, decision, note);
      toast.success(`Claim ${decision}`);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not record your decision.');
    } finally {
      setActing(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!claim) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/dashboard/claims" className="flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
        <FaArrowLeft className="h-3 w-3" /> Back to claims
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold">Claim on "{claim.item?.title}"</h1>
        <span className={`badge ${statusBadgeClass[claim.status]}`}>{statusLabel[claim.status]}</span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <h2 className="font-display text-base font-semibold">Proof of ownership</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-ink-soft">{claim.proofDescription}</p>
            {claim.proofImages?.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {claim.proofImages.map((img) => (
                  <img key={img.publicId} src={img.url} alt="" className="aspect-square rounded-xl object-cover" />
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-base font-semibold">Timeline</h2>
            <div className="mt-4">
              <ClaimTimeline history={claim.history} />
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-xs text-ink-soft">Claimant</p>
            <p className="mt-1 text-sm font-medium">{claim.claimant.name}</p>
            <p className="mt-3 text-xs text-ink-soft">Item owner</p>
            <p className="mt-1 text-sm font-medium">{claim.itemOwner.name}</p>
            <p className="mt-3 text-xs text-ink-soft">Submitted</p>
            <p className="mt-1 text-sm font-medium">{formatDate(claim.createdAt, 'MMM d, yyyy · h:mm a')}</p>
          </Card>

          {isAdmin && claim.status === 'pending' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold">Admin action</h3>
              <textarea
                className="input-field mt-3 resize-none"
                rows={3}
                placeholder="Verification notes (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button className="mt-3 w-full justify-center" isLoading={acting} onClick={handleVerify}>
                Verify claim
              </Button>
            </Card>
          )}

          {isOwner && claim.status === 'admin_verified' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold">Your decision</h3>
              <p className="mt-1 text-xs text-ink-soft">This claim has been verified by an admin.</p>
              <textarea
                className="input-field mt-3 resize-none"
                rows={3}
                placeholder="Note to claimant (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="mt-3 flex gap-2">
                <Button variant="danger" className="flex-1 justify-center" isLoading={acting} onClick={() => handleDecision('rejected')}>
                  Reject
                </Button>
                <Button className="flex-1 justify-center" isLoading={acting} onClick={() => handleDecision('approved')}>
                  Approve
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClaimDetailPage;
