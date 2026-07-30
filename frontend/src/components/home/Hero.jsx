import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaMapMarkerAlt } from 'react-icons/fa';
import MatchVisual from './MatchVisual';

const Hero = () => (
  <section className="relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 lg:px-8">
    <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
      <div>
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="badge bg-primary-light text-primary"
        >
          <FaMapMarkerAlt className="h-3 w-3" /> Now live across 40+ campuses
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-5 font-display text-5xl font-light leading-[1.05] sm:text-6xl"
        >
          Lost things find
          <br />
          their way <span className="italic text-primary">home</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 max-w-md text-lg text-ink-soft"
        >
          Report it in two minutes. Our matching engine quietly compares every lost and found
          report so you hear back the moment something fits — no more flyers on lamp posts.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link to="/register" className="btn-primary">
            Report an item <FaArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/lost-items" className="btn-secondary">
            Browse found items
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-10 flex items-center gap-6 text-sm text-ink-soft"
        >
          <div>
            <p className="font-mono text-xl font-semibold text-ink dark:text-white">12,480</p>
            <p>Items reunited</p>
          </div>
          <div className="h-8 w-px bg-ink/10 dark:bg-white/10" />
          <div>
            <p className="font-mono text-xl font-semibold text-ink dark:text-white">3.2 hrs</p>
            <p>Avg. match time</p>
          </div>
        </motion.div>
      </div>

      <MatchVisual />
    </div>
  </section>
);

export default Hero;
