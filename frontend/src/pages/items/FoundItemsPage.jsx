import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { foundItemService } from '@/services/foundItemService';
import { categoryService } from '@/services';
import { useDebounce } from '@/hooks/useDebounce';
import ItemCard from '@/components/items/ItemCard';
import ItemFilterBar from '@/components/items/ItemFilterBar';
import { EmptyState } from '@/components/ui/States';
import { SkeletonCard } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

const FoundItemsPage = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', category: '', status: '', sort: '-createdAt' });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const debouncedKeyword = useDebounce(filters.keyword, 400);

  useEffect(() => {
    categoryService.list().then(({ data }) => setCategories(data.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { ...filters, keyword: debouncedKeyword, page, limit: 12 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);

    foundItemService
      .list(params)
      .then(({ data }) => {
        setItems(data.data.items);
        setTotalPages(data.meta?.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [debouncedKeyword, filters.category, filters.status, filters.sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Found items</h1>
          <p className="mt-1 text-ink-soft">See what's turned up and waiting to be claimed.</p>
        </div>
        <Link to="/found-items/new">
          <Button variant="primary">
            <FaPlus className="h-3.5 w-3.5" /> Report a found item
          </Button>
        </Link>
      </div>

      <div className="mt-6">
        <ItemFilterBar
          filters={filters}
          categories={categories}
          onChange={(f) => {
            setPage(1);
            setFilters(f);
          }}
        />
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No found items match your search"
            description="Try widening your filters — newly turned-in items are added throughout the day."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <ItemCard key={item._id} item={item} type="found" index={i} />
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`h-9 w-9 rounded-full text-sm font-medium transition-colors ${
                page === i + 1 ? 'bg-primary text-white' : 'bg-ink/5 text-ink-soft hover:bg-ink/10'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FoundItemsPage;
