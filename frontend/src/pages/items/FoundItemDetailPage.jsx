import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaTag,
  FaPalette,
  FaBookmark,
  FaRegBookmark,
  FaShareAlt,
  FaEdit,
  FaTrash,
  FaQrcode,
} from 'react-icons/fa';
import { foundItemService } from '@/services/foundItemService';
import { userService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { PageLoader } from '@/components/ui/States';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ClaimForm from '@/components/claims/ClaimForm';
import MatchesList from '@/components/items/MatchesList';
import { formatDate, statusLabel } from '@/utils/format';
import { toast, confirmDialog } from '@/utils/toast';

const FoundItemDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  const isOwner = user && item && String(item.reportedBy?._id) === String(user._id);

  useEffect(() => {
    setLoading(true);
    foundItemService
      .getById(id)
      .then(({ data }) => setItem(data.data.item))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (isOwner) {
      foundItemService.matches(id).then(({ data }) => setMatches(data.data.matches)).catch(() => {});
    }
  }, [isOwner, id]);

  const toggleBookmark = async () => {
    try {
      const { data } = await userService.toggleBookmark('FoundItem', id);
      setBookmarked(data.data.bookmarked);
      toast.success(data.data.bookmarked ? 'Bookmarked' : 'Bookmark removed');
    } catch {
      toast.error('Sign in to bookmark items');
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirmDialog({
      title: 'Delete this report?',
      text: 'This cannot be undone.',
      confirmText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await foundItemService.remove(id);
    toast.success('Report deleted');
    navigate('/dashboard/found-items');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.info('Link copied to clipboard');
  };

  if (loading) return <PageLoader />;
  if (!item) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-ink/5">
            {item.images?.length > 0 ? (
              <img src={item.images[activeImage]?.url} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-ink-soft/40">
                <FaTag className="text-4xl" />
              </div>
            )}
          </div>
          {item.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {item.images.map((img, i) => (
                <button
                  key={img.publicId}
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === i ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <span className="badge-found">Found</span>
              <span className="badge bg-ink/5 text-ink-soft">{statusLabel[item.status]}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold">{item.title}</h1>
            <p className="mt-3 whitespace-pre-line text-ink-soft">{item.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="glass-card p-4">
                <FaMapMarkerAlt className="text-found" />
                <p className="mt-2 text-xs text-ink-soft">Found at</p>
                <p className="text-sm font-medium">{item.location?.address}</p>
              </div>
              <div className="glass-card p-4">
                <FaCalendarAlt className="text-found" />
                <p className="mt-2 text-xs text-ink-soft">Date found</p>
                <p className="text-sm font-medium">{formatDate(item.dateFound)}</p>
              </div>
              {item.brand && (
                <div className="glass-card p-4">
                  <FaTag className="text-found" />
                  <p className="mt-2 text-xs text-ink-soft">Brand</p>
                  <p className="text-sm font-medium">{item.brand}</p>
                </div>
              )}
              {item.color && (
                <div className="glass-card p-4">
                  <FaPalette className="text-found" />
                  <p className="mt-2 text-xs text-ink-soft">Color</p>
                  <p className="text-sm font-medium">{item.color}</p>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-2xl bg-found-light p-4 text-sm dark:bg-found/10">
              <p className="font-medium text-found">Currently held at</p>
              <p className="mt-1 text-ink-soft">{item.currentHolder}</p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-xs text-ink-soft">Reported by</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-found-light text-found">
                {item.reportedBy?.avatar?.url ? (
                  <img src={item.reportedBy.avatar.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  item.reportedBy?.name?.[0]?.toUpperCase()
                )}
              </div>
              <p className="text-sm font-medium">{item.reportedBy?.name}</p>
            </div>

            <div className="mt-4 flex gap-2">
              <Button variant="secondary" onClick={toggleBookmark} className="flex-1">
                {bookmarked ? <FaBookmark /> : <FaRegBookmark />} Save
              </Button>
              <Button variant="ghost" onClick={handleShare}>
                <FaShareAlt />
              </Button>
              {item.qrCode && (
                <Button variant="ghost" onClick={() => setShowQr((s) => !s)}>
                  <FaQrcode />
                </Button>
              )}
            </div>

            {showQr && item.qrCode && (
              <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl bg-ink/[0.03] p-4 dark:bg-white/5">
                <img src={item.qrCode} alt="QR code linking to this item" className="h-32 w-32" />
                <p className="text-center text-xs text-ink-soft">Scan to open this report</p>
              </div>
            )}

            {isOwner ? (
              <div className="mt-3 flex gap-2">
                <Link to={`/dashboard/found-items`} className="flex-1">
                  <Button variant="secondary" className="w-full justify-center">
                    <FaEdit /> Manage
                  </Button>
                </Link>
                <Button variant="danger" onClick={handleDelete}>
                  <FaTrash />
                </Button>
              </div>
            ) : (
              item.status === 'open' && (
                <Button className="mt-3 w-full justify-center" onClick={() => setShowClaimForm(true)}>
                  This is mine — file a claim
                </Button>
              )
            )}
          </Card>

          {showClaimForm && !isOwner && (
            <ClaimForm
              item={item}
              itemType="FoundItem"
              onClose={() => setShowClaimForm(false)}
              onSubmitted={() => setShowClaimForm(false)}
            />
          )}

          {isOwner && <MatchesList matches={matches} targetType="FoundItem" />}
        </div>
      </div>
    </div>
  );
};

export default FoundItemDetailPage;
