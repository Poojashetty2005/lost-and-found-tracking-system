import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSearchLocation, FaBoxOpen, FaHandHoldingHeart, FaPlus } from 'react-icons/fa';
import { lostItemService } from '@/services/lostItemService';
import { foundItemService } from '@/services/foundItemService';
import { claimService } from '@/services/claimService';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/States';

const DashboardOverviewPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([lostItemService.mine(), foundItemService.mine(), claimService.mySubmitted(), claimService.myReceived()]).then(
      ([lost, found, submitted, received]) => {
        setStats({
          lost: lost.data.data.items.length,
          found: found.data.data.items.length,
          claims: submitted.data.data.claims.length + received.data.data.claims.length,
          pending: received.data.data.claims.filter((c) => ['pending', 'admin_verified'].includes(c.status)).length,
        });
      }
    );
  }, []);

  if (!stats) return <PageLoader />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Welcome back, {user?.name?.split(' ')[0]}</h1>
      <p className="mt-1 text-ink-soft">Here's what's happening with your reports.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Lost items reported" value={stats.lost} icon={FaSearchLocation} accent="lost" />
        <StatCard label="Found items reported" value={stats.found} icon={FaBoxOpen} accent="found" />
        <StatCard label="Total claims" value={stats.claims} icon={FaHandHoldingHeart} accent="primary" delay={0.05} />
        <StatCard label="Awaiting your review" value={stats.pending} icon={FaHandHoldingHeart} accent="warn" delay={0.1} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/lost-items/new">
          <Button variant="primary">
            <FaPlus className="h-3.5 w-3.5" /> Report lost item
          </Button>
        </Link>
        <Link to="/found-items/new">
          <Button variant="secondary">
            <FaPlus className="h-3.5 w-3.5" /> Report found item
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default DashboardOverviewPage;
