import clsx from 'clsx';
import { motion } from 'framer-motion';

export const Card = ({ className, children, hover = false, ...props }) => (
  <div
    className={clsx(
      'glass-card p-6 transition-all duration-300',
      hover && 'hover:shadow-glass-lg hover:-translate-y-1',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const StatCard = ({ label, value, icon: Icon, accent = 'primary', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="glass-card flex items-center gap-4 p-5"
  >
    <div
      className={clsx(
        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl',
        accent === 'primary' && 'bg-primary-light text-primary',
        accent === 'lost' && 'bg-lost-light text-lost',
        accent === 'found' && 'bg-found-light text-found',
        accent === 'warn' && 'bg-warn/15 text-warn'
      )}
    >
      {Icon && <Icon />}
    </div>
    <div>
      <p className="font-mono text-2xl font-semibold leading-none">{value}</p>
      <p className="mt-1 text-xs font-medium text-ink-soft">{label}</p>
    </div>
  </motion.div>
);

export const SkeletonCard = () => (
  <div className="glass-card p-4">
    <div className="skeleton mb-4 h-40 w-full" />
    <div className="skeleton mb-2 h-4 w-3/4" />
    <div className="skeleton h-4 w-1/2" />
  </div>
);
