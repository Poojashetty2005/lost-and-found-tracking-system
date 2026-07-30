import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { lostItemService } from '@/services/lostItemService';
import MyItemsTable from '@/components/dashboard/MyItemsTable';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/States';

const MyLostItemsPage = () => {
  const [items, setItems] = useState(null);

  const load = () => lostItemService.mine().then(({ data }) => setItems(data.data.items));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    await lostItemService.remove(id);
    load();
  };

  if (!items) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">My lost items</h1>
        <Link to="/lost-items/new">
          <Button variant="primary">
            <FaPlus className="h-3.5 w-3.5" /> New report
          </Button>
        </Link>
      </div>
      <div className="mt-6">
        <MyItemsTable items={items} type="lost" onDelete={handleDelete} />
      </div>
    </div>
  );
};

export default MyLostItemsPage;
