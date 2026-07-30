import { useEffect, useState } from 'react';
import { FaDownload } from 'react-icons/fa';
import { lostItemService } from '@/services/lostItemService';
import { foundItemService } from '@/services/foundItemService';
import { adminService } from '@/services';
import { PageLoader } from '@/components/ui/States';
import Button from '@/components/ui/Button';
import { confirmDialog, toast } from '@/utils/toast';
import { formatDate, statusLabel } from '@/utils/format';

const AdminReportsPage = () => {
  const [tab, setTab] = useState('lost');
  const [items, setItems] = useState(null);

  const load = () => {
    setItems(null);
    const service = tab === 'lost' ? lostItemService : foundItemService;
    service.list({ limit: 50, sort: '-createdAt' }).then(({ data }) => setItems(data.data.items));
  };

  useEffect(load, [tab]);

  const handleDelete = async (id) => {
    const confirmed = await confirmDialog({
      title: 'Remove this report?',
      text: 'Use this for fake or inappropriate reports.',
      confirmText: 'Remove',
      danger: true,
    });
    if (!confirmed) return;
    await adminService.deleteReport(tab, id);
    toast.success('Report removed');
    load();
  };

  const handleExport = async () => {
    const { data } = await adminService.exportReportsCsv(tab);
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${tab}-items-export.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">Reports</h1>
        <Button variant="secondary" onClick={handleExport}>
          <FaDownload className="h-3.5 w-3.5" /> Export CSV
        </Button>
      </div>

      <div className="mt-4 inline-flex rounded-full bg-ink/5 p-1 dark:bg-white/10">
        <button
          onClick={() => setTab('lost')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            tab === 'lost' ? 'bg-white shadow-sm dark:bg-white/20' : 'text-ink-soft'
          }`}
        >
          Lost items
        </button>
        <button
          onClick={() => setTab('found')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            tab === 'found' ? 'bg-white shadow-sm dark:bg-white/20' : 'text-ink-soft'
          }`}
        >
          Found items
        </button>
      </div>

      {!items ? (
        <PageLoader />
      ) : (
        <div className="glass-card mt-6 overflow-hidden p-0">
          {items.map((item) => (
            <div key={item._id} className="flex items-center gap-4 border-b border-ink/5 p-4 last:border-0 dark:border-white/10">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-ink/5">
                {item.images?.[0]?.url && <img src={item.images[0].url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.title}</p>
                <p className="truncate text-xs text-ink-soft">
                  by {item.reportedBy?.name} · {formatDate(item.createdAt)}
                </p>
              </div>
              <span className="badge bg-ink/5 text-ink-soft">{statusLabel[item.status]}</span>
              <button onClick={() => handleDelete(item._id)} className="text-xs font-medium text-lost hover:underline">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
