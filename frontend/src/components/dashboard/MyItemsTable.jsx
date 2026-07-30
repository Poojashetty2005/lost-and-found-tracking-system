import { Link } from 'react-router-dom';
import { FaEye, FaTrash } from 'react-icons/fa';
import { statusLabel } from '@/utils/format';
import { confirmDialog, toast } from '@/utils/toast';

const statusBadgeClass = {
  open: 'bg-found-light text-found',
  claimed: 'bg-warn/15 text-warn',
  resolved: 'bg-ink/10 text-ink-soft',
  closed: 'bg-ink/10 text-ink-soft',
};

const MyItemsTable = ({ items, type, onDelete }) => {
  const basePath = type === 'lost' ? 'lost-items' : 'found-items';

  const handleDelete = async (id) => {
    const confirmed = await confirmDialog({
      title: 'Delete this report?',
      text: 'This cannot be undone.',
      confirmText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await onDelete(id);
    toast.success('Report deleted');
  };

  if (items.length === 0) {
    return (
      <div className="glass-card px-6 py-16 text-center text-sm text-ink-soft">
        You haven't reported any {type} items yet.
      </div>
    );
  }

  return (
    <div className="glass-card divide-y divide-ink/5 overflow-hidden p-0 dark:divide-white/10">
      {items.map((item) => (
        <div key={item._id} className="flex items-center gap-4 p-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ink/5">
            {item.images?.[0]?.url && <img src={item.images[0].url} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.title}</p>
            <p className="truncate text-xs text-ink-soft">{item.location?.address}</p>
          </div>
          <span className={`badge shrink-0 ${statusBadgeClass[item.status]}`}>{statusLabel[item.status]}</span>
          <div className="flex shrink-0 gap-1">
            <Link
              to={`/${basePath}/${item._id}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-ink/5 dark:hover:bg-white/10"
            >
              <FaEye className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={() => handleDelete(item._id)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-lost hover:bg-lost-light dark:hover:bg-lost/10"
            >
              <FaTrash className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyItemsTable;
