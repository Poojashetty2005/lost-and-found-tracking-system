import { motion } from 'framer-motion';
import { FaMobileAlt, FaCheckCircle } from 'react-icons/fa';

const MatchVisual = () => (
  <div className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center">
    <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-transparent to-found/10" />

    {/* Lost card */}
    <motion.div
      initial={{ x: -70, y: -40, opacity: 0, rotate: -6 }}
      animate={{ x: -60, y: -30, opacity: 1, rotate: -6 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="glass-card absolute left-2 top-10 w-56 p-4"
    >
      <span className="badge-lost mb-3">Lost · 2 days ago</span>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lost-light text-lost">
          <FaMobileAlt />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Black iPhone 15</p>
          <p className="text-xs text-ink-soft">Main Library</p>
        </div>
      </div>
    </motion.div>

    {/* Found card */}
    <motion.div
      initial={{ x: 70, y: 60, opacity: 0, rotate: 6 }}
      animate={{ x: 60, y: 50, opacity: 1, rotate: 6 }}
      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
      className="glass-card absolute right-2 bottom-14 w-56 p-4"
    >
      <span className="badge-found mb-3">Found · Today</span>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-found-light text-found">
          <FaMobileAlt />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">iPhone, blue case</p>
          <p className="text-xs text-ink-soft">Security Desk</p>
        </div>
      </div>
    </motion.div>

    {/* Connecting line */}
    <svg className="pointer-events-none absolute h-full w-full" viewBox="0 0 300 300" fill="none">
      <motion.path
        d="M 70 90 C 140 90, 160 210, 230 210"
        stroke="url(#matchGradient)"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
      />
      <defs>
        <linearGradient id="matchGradient" x1="0" y1="0" x2="300" y2="300">
          <stop offset="0%" stopColor="#FF6B4A" />
          <stop offset="100%" stopColor="#16B384" />
        </linearGradient>
      </defs>
    </svg>

    {/* Match pill */}
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, delay: 1.3, type: 'spring', stiffness: 200 }}
      className="glass-card absolute z-10 flex items-center gap-2 px-4 py-2 shadow-glass-lg"
    >
      <FaCheckCircle className="text-found" />
      <span className="text-sm font-semibold">94% match</span>
    </motion.div>
  </div>
);

export default MatchVisual;
