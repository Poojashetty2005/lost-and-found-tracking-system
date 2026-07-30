import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { foundItemService } from '@/services/foundItemService';
import MyItemsTable from '@/components/dashboard/MyItemsTable';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/States';

const MyFoundItemsPage = () => {
  const [items, setItems] = useState(null);

  const load = () => foundItemService.mine().then(({ data }) => setItems(data.data.items));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    await foundItemService.remove(id);
    load();
  };

  if (!items) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">My found items</h1>
        <Link to="/found-items/new">
          <Button variant="primary">
            <FaPlus className="h-3.5 w-3.5" /> New report
          </Button>
        </Link>
      </div>
      <div className="mt-6">
        <MyItemsTable items={items} type="found" onDelete={handleDelete} />
      </div>
    </div>
  );
};

export default MyFoundItemsPage;
