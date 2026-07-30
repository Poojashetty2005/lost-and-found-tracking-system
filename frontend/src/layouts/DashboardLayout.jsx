import { NavLink, Outlet } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaSearchLocation,
  FaBoxOpen,
  FaHandHoldingHeart,
  FaBookmark,
  FaUserCog,
  FaUsersCog,
  FaFlag,
  FaTags,
  FaChartBar,
} from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';

const userLinks = [
  { to: '/dashboard', label: 'Overview', icon: FaTachometerAlt, end: true },
  { to: '/dashboard/lost-items', label: 'My Lost Items', icon: FaSearchLocation },
  { to: '/dashboard/found-items', label: 'My Found Items', icon: FaBoxOpen },
  { to: '/dashboard/claims', label: 'My Claims', icon: FaHandHoldingHeart },
  { to: '/dashboard/bookmarks', label: 'Bookmarks', icon: FaBookmark },
  { to: '/profile', label: 'Profile Settings', icon: FaUserCog },
];

const adminLinks = [
  { to: '/admin', label: 'Analytics', icon: FaChartBar, end: true },
  { to: '/admin/users', label: 'Users', icon: FaUsersCog },
  { to: '/admin/reports', label: 'Reports', icon: FaFlag },
  { to: '/admin/categories', label: 'Categories', icon: FaTags },
  { to: '/admin/claims', label: 'Claims', icon: FaHandHoldingHeart },
];

const DashboardLayout = ({ admin = false }) => {
  const { user } = useAuth();
  const links = admin ? adminLinks : userLinks;

  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="glass-card sticky top-24 p-4">
          <div className="mb-4 flex items-center gap-3 border-b border-ink/5 px-2 pb-4 dark:border-white/10">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-light text-primary">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt="" className="h-full w-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-ink-soft capitalize">{user?.role}</p>
            </div>
          </div>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'text-ink/70 hover:bg-ink/5 dark:text-white/70 dark:hover:bg-white/10'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
};

export default DashboardLayout;
