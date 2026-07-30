import { Link, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaSearch, FaShieldAlt } from 'react-icons/fa';

const AuthLayout = () => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-found/20 blur-3xl" />

      <Link to="/" className="relative z-10 flex items-center gap-2 font-display text-xl font-semibold">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
          <FaSearch className="h-4 w-4" />
        </span>
        Fondly
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-md"
      >
        <h2 className="font-display text-3xl leading-tight">
          Every lost thing is <span className="italic text-primary">someone's</span> whole morning, ruined.
        </h2>
        <p className="mt-4 text-white/60">
          Fondly connects reports the moment they're filed, so recoveries happen in hours, not weeks.
        </p>
        <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/5 p-4 backdrop-blur">
          <FaShieldAlt className="h-5 w-5 shrink-0 text-found" />
          <p className="text-sm text-white/70">Every claim is verified by an admin before handover.</p>
        </div>
      </motion.div>

      <p className="relative z-10 text-xs text-white/40">&copy; {new Date().getFullYear()} Fondly Lost &amp; Found</p>
    </div>

    <div className="flex items-center justify-center bg-canvas px-6 py-12 dark:bg-canvas-dark">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
