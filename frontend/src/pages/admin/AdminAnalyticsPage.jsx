import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { FaSearchLocation, FaBoxOpen, FaCheckCircle, FaHandHoldingHeart } from 'react-icons/fa';
import { adminService } from '@/services';
import { StatCard } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/States';
import { timeAgo } from '@/utils/format';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.getDashboardStats().then(({ data }) => setData(data.data));
  }, []);

  if (!data) return <PageLoader />;

  const { cards, charts, recentActivity } = data;

  const claimsPieData = {
    labels: charts.claimsByStatus.map((c) => c._id),
    datasets: [
      {
        data: charts.claimsByStatus.map((c) => c.count),
        backgroundColor: ['#f5a524', '#5b4fe9', '#16b384', '#ff6b4a'],
        borderWidth: 0,
      },
    ],
  };

  const monthlyLabels = charts.monthlyLost.map((m) => `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`);
  const monthlyBarData = {
    labels: monthlyLabels,
    datasets: [
      {
        label: 'Lost items',
        data: charts.monthlyLost.map((m) => m.count),
        backgroundColor: '#ff6b4a',
        borderRadius: 6,
      },
      {
        label: 'Found items',
        data: charts.monthlyFound.map((m) => m.count),
        backgroundColor: '#16b384',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Analytics</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total lost reports" value={cards.totalLost} icon={FaSearchLocation} accent="lost" />
        <StatCard label="Total found reports" value={cards.totalFound} icon={FaBoxOpen} accent="found" />
        <StatCard label="Resolved" value={cards.resolved} icon={FaCheckCircle} accent="primary" delay={0.05} />
        <StatCard label="Pending claims" value={cards.pendingClaims} icon={FaHandHoldingHeart} accent="warn" delay={0.1} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold">Monthly reports</h2>
          <div className="mt-4 h-64">
            <Bar
              data={monthlyBarData}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
            />
          </div>
        </div>
        <div className="glass-card p-5">
          <h2 className="font-display text-base font-semibold">Claims by status</h2>
          <div className="mt-4 h-64">
            <Pie
              data={claimsPieData}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 glass-card p-5">
        <h2 className="font-display text-base font-semibold">Recent activity</h2>
        <div className="mt-4 space-y-3">
          {recentActivity.map((a) => (
            <div key={a._id} className="flex items-center justify-between border-b border-ink/5 pb-3 text-sm last:border-0 dark:border-white/10">
              <span>
                <span className="font-medium">{a.actor?.name}</span>{' '}
                <span className="text-ink-soft">{a.description}</span>
              </span>
              <span className="text-xs text-ink-soft/70">{timeAgo(a.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
