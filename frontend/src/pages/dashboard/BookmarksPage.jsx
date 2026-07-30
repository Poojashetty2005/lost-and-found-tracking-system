import { useEffect, useState } from 'react';
import { userService } from '@/services';
import ItemCard from '@/components/items/ItemCard';
import { EmptyState, PageLoader } from '@/components/ui/States';
import { FaRegBookmark } from 'react-icons/fa';

const BookmarksPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    userService.getBookmarks().then(({ data }) => setData(data.data));
  }, []);

  if (!data) return <PageLoader />;

  const isEmpty = data.lostItems.length === 0 && data.foundItems.length === 0;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Bookmarks</h1>
      <p className="mt-1 text-ink-soft">Items you've saved to check on later.</p>

      {isEmpty ? (
        <div className="mt-6">
          <EmptyState
            icon={FaRegBookmark}
            title="No bookmarks yet"
            description="Save a lost or found item to keep an eye on it here."
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.lostItems.map((item, i) => (
            <ItemCard key={item._id} item={item} type="lost" index={i} />
          ))}
          {data.foundItems.map((item, i) => (
            <ItemCard key={item._id} item={item} type="found" index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookmarksPage;
