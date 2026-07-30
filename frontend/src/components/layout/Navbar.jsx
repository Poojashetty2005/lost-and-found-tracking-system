import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaBell, FaMoon, FaSun, FaBars, FaTimes, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';
import { timeAgo } from '@/utils/format';

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-primary' : 'text-ink/70 hover:text-ink dark:text-white/70 dark:hover:text-white'
  }`;

const NotificationBell = () => {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink/70 hover:bg-ink/5 dark:text-white/70 dark:hover:bg-white/10"
        aria-label="Notifications"
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-lost" />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="glass-card absolute right-0 mt-2 w-80 overflow-hidden p-0"
          >
            <div className="flex items-center justify-between border-b border-ink/5 px-4 py-3 dark:border-white/10">
              <p className="text-sm font-semibold">Notifications</p>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs font-medium text-primary hover:underline">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-ink-soft">You're all caught up.</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n._id}
                  onClick={() => markRead(n._id)}
                  className={`block w-full border-b border-ink/5 px-4 py-3 text-left text-sm last:border-0 hover:bg-ink/[0.03] dark:border-white/5 dark:hover:bg-white/5 ${
                    !n.isRead ? 'bg-primary-light/40 dark:bg-primary/10' : ''
                  }`}
                >
                  <p className="font-medium">{n.title}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{n.message}</p>
                  <p className="mt-1 text-[11px] text-ink-soft/70">{timeAgo(n.createdAt)}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/lost-items', label: 'Lost Items' },
    { to: '/found-items', label: 'Found Items' },
    { to: '/how-it-works', label: 'How it works' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-canvas/80 backdrop-blur-xl dark:border-white/5 dark:bg-canvas-dark/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
            <FaSearch className="h-3.5 w-3.5" />
          </span>
          Fondly
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navLinkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink/70 hover:bg-ink/5 dark:text-white/70 dark:hover:bg-white/10"
            aria-label="Toggle dark mode"
          >
            {isDark ? <FaSun /> : <FaMoon />}
          </button>

          {user ? (
            <>
              <NotificationBell />
              <div className="group relative">
                <button className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-light text-primary">
                  {user.avatar?.url ? (
                    <img src={user.avatar.url} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    <FaUserCircle className="h-6 w-6" />
                  )}
                </button>
                <div className="glass-card invisible absolute right-0 mt-2 w-48 p-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                  <Link to="/dashboard" className="block rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/10">
                    Dashboard
                  </Link>
                  <Link to="/profile" className="block rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/10">
                    Profile
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/10">
                      Admin panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-left text-sm text-lost hover:bg-lost-light dark:hover:bg-lost/10"
                  >
                    Log out
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu">
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-ink/5 md:hidden dark:border-white/5"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-ink/5 dark:hover:bg-white/10"
                >
                  {l.label}
                </NavLink>
              ))}
              <hr className="my-2 border-ink/5 dark:border-white/10" />
              {user ? (
                <>
                  <Link to="/dashboard" className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-ink/5 dark:hover:bg-white/10">
                    Dashboard
                  </Link>
                  <button
                    onClick={() => logout()}
                    className="rounded-xl px-3 py-2 text-left text-sm font-medium text-lost hover:bg-lost-light"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-ink/5 dark:hover:bg-white/10">
                    Log in
                  </Link>
                  <Link to="/register" className="btn-primary justify-center">
                    Get started
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
