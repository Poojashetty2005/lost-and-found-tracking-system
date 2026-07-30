import { Link } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';
import Button from '@/components/ui/Button';

const NotFoundPage = () => (
  <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-2xl text-primary">
      <FaSearch />
    </div>
    <h1 className="mt-6 font-display text-4xl font-semibold">Page not found</h1>
    <p className="mt-3 text-ink-soft">
      This one's still missing. Unlike the items on Fondly, we can't match it to anything.
    </p>
    <Link to="/" className="mt-6">
      <Button variant="primary">Back to home</Button>
    </Link>
  </div>
);

export default NotFoundPage;
