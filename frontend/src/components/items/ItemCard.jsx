import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendarAlt, FaTag } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { timeAgo, statusLabel } from '@/utils/format';

const statusBadgeClass = {
  open: 'bg-found-light text-found',
  claimed: 'bg-warn/15 text-warn',
  resolved: 'bg-ink/10 text-ink-soft',
  closed: 'bg-ink/10 text-ink-soft',
};

const ItemCard = ({ item, type, index = 0 }) => {
  const isLost = type === 'lost';
  const dateField = isLost ? item.dateLost : item.dateFound;
  const image = item.images?.[0]?.url;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link
        to={`/${isLost ? 'lost-items' : 'found-items'}/${item._id}`}
        className="glass-card group block overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-glass-lg"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5">
          {image ? (
            <img
              src={image}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-soft/40">
              <FaTag className="text-3xl" />
            </div>
          )}
          <span className={`badge absolute left-3 top-3 ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {isLost ? 'Lost' : 'Found'}
          </span>
          {item.status !== 'open' && (
            <span className={`badge absolute right-3 top-3 ${statusBadgeClass[item.status]}`}>
              {statusLabel[item.status]}
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="truncate font-display text-base font-semibold">{item.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{item.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="flex items-center gap-1">
              <FaMapMarkerAlt className="shrink-0" />
              <span className="truncate max-w-[10rem]">{item.location?.address}</span>
            </span>
            <span className="flex items-center gap-1">
              <FaCalendarAlt className="shrink-0" />
              {timeAgo(dateField)}
            </span>
          </div>

          {isLost && item.reward > 0 && (
            <p className="mt-2 text-sm font-semibold text-primary">${item.reward} reward</p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default ItemCard;
