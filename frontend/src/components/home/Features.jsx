import { motion } from 'framer-motion';
import { FaBrain, FaQrcode, FaShieldAlt, FaMobile, FaChartLine, FaBell } from 'react-icons/fa';

const features = [
  {
    icon: FaBrain,
    title: 'Smart matching',
    desc: 'Cosine-similarity matching compares category, color, brand, date, and location the moment a report is filed.',
    span: 'md:col-span-2',
    accent: 'primary',
  },
  {
    icon: FaShieldAlt,
    title: 'Verified handovers',
    desc: 'Every claim is checked by an admin before an owner is asked to decide, so items go back to the right person.',
    accent: 'found',
  },
  {
    icon: FaQrcode,
    title: 'QR tagging',
    desc: 'Found items get a printable QR code linking straight to their report for fast desk handoffs.',
    accent: 'lost',
  },
  {
    icon: FaBell,
    title: 'Real-time alerts',
    desc: 'In-app and email notifications the moment your claim moves forward.',
    accent: 'primary',
  },
  {
    icon: FaChartLine,
    title: 'Admin analytics',
    desc: 'Live dashboards track resolution rate, category trends, and monthly volume.',
    accent: 'found',
    span: 'md:col-span-2',
  },
  {
    icon: FaMobile,
    title: 'Built for mobile',
    desc: 'Report and track from a phone in the moment you notice something missing.',
    accent: 'lost',
  },
];

const accentClass = {
  primary: 'bg-primary-light text-primary',
  found: 'bg-found-light text-found',
  lost: 'bg-lost-light text-lost',
};

const Features = () => (
  <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="font-display text-4xl font-light">Everything a lost item needs to come back</h2>
      <p className="mt-4 text-ink-soft">
        Built as a single system so a report, a match, and a verified handover never fall out of sync.
      </p>
    </div>

    <div className="mt-14 grid gap-5 md:grid-cols-3">
      {features.map((f, i) => (
        <motion.div
          key={f.title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.06 }}
          className={`glass-card p-7 ${f.span || ''}`}
        >
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${accentClass[f.accent]}`}>
            <f.icon />
          </div>
          <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
          <p className="mt-2 text-sm text-ink-soft">{f.desc}</p>
        </motion.div>
      ))}
    </div>
  </section>
);

export default Features;
