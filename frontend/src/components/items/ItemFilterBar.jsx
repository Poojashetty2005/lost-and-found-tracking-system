import { FaSearch } from 'react-icons/fa';
import { Input, Select } from '@/components/ui/FormField';

const ItemFilterBar = ({ filters, onChange, categories = [] }) => {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="glass-card flex flex-col gap-3 p-4 md:flex-row md:items-center">
      <div className="relative flex-1">
        <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
        <Input
          placeholder="Search by title, brand, color…"
          className="pl-11"
          value={filters.keyword || ''}
          onChange={set('keyword')}
        />
      </div>

      <Select value={filters.category || ''} onChange={set('category')} className="md:w-48">
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>

      <Select value={filters.status || ''} onChange={set('status')} className="md:w-44">
        <option value="">Any status</option>
        <option value="open">Open</option>
        <option value="claimed">Claim in progress</option>
        <option value="resolved">Resolved</option>
      </Select>

      <Select value={filters.sort || '-createdAt'} onChange={set('sort')} className="md:w-44">
        <option value="-createdAt">Newest first</option>
        <option value="createdAt">Oldest first</option>
      </Select>
    </div>
  );
};

export default ItemFilterBar;
