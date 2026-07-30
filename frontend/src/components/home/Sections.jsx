import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown, FaQuoteLeft } from 'react-icons/fa';

const steps = [
  {
    n: '01',
    title: 'File a report',
    desc: 'Describe the item — category, color, brand, where and when — and add a photo if you have one.',
  },
  {
    n: '02',
    title: 'Get matched',
    desc: 'The moment a corresponding found (or lost) report appears, our engine surfaces it as a suggested match.',
  },
  {
    n: '03',
    title: 'Claim & verify',
    desc: 'Submit proof of ownership. An admin verifies it, then the item holder approves the handover.',
  },
];

export const HowItWorks = () => (
  <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="font-display text-4xl font-light">Three steps back to you</h2>
      <p className="mt-4 text-ink-soft">No back-and-forth DMs. No guessing who to trust.</p>
    </div>

    <div className="mt-14 grid gap-8 md:grid-cols-3">
      {steps.map((s, i) => (
        <motion.div
          key={s.n}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          className="relative"
        >
          <span className="font-mono text-5xl font-light text-primary/25">{s.n}</span>
          <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
          <p className="mt-2 text-sm text-ink-soft">{s.desc}</p>
          {i < steps.length - 1 && (
            <div className="absolute right-[-1rem] top-6 hidden h-px w-8 bg-gradient-to-r from-primary/40 to-transparent md:block" />
          )}
        </motion.div>
      ))}
    </div>
  </section>
);

const testimonials = [
  {
    quote: 'I got my laptop back the same afternoon I lost it. The match notification beat my own search.',
    name: 'Priya N.',
    role: 'Graduate student',
  },
  {
    quote: 'Running the front desk used to mean a shoebox of keys nobody claimed. Now everything gets logged and returned.',
    name: 'Marcus D.',
    role: 'Campus security lead',
  },
  {
    quote: 'The verification step matters — I felt safe handing over a found wallet knowing admin checked the claim first.',
    name: 'Elena R.',
    role: 'Staff member',
  },
];

export const Testimonials = () => (
  <section className="bg-ink px-4 py-24 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <h2 className="max-w-md font-display text-4xl font-light">Trusted by the people who run the lost-property desk too</h2>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur"
          >
            <FaQuoteLeft className="text-primary" />
            <p className="mt-4 text-sm text-white/80">{t.quote}</p>
            <p className="mt-5 text-sm font-semibold">{t.name}</p>
            <p className="text-xs text-white/50">{t.role}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const faqs = [
  {
    q: 'Is my contact information visible to everyone?',
    a: 'No. Your contact details stay hidden by default — only an admin and a verified claimant can see them once a claim is approved.',
  },
  {
    q: 'What if two people claim the same item?',
    a: 'Every claim goes through admin verification first. The item owner or holder makes the final call after reviewing proof of ownership.',
  },
  {
    q: 'Is there a cost to report an item?',
    a: 'Reporting and browsing is completely free. Fondly is built for campuses, offices, and community spaces.',
  },
  {
    q: 'Can I edit a report after submitting it?',
    a: 'Yes — you can edit details, add photos, or close a report at any time from your dashboard.',
  },
];

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
      <h2 className="text-center font-display text-4xl font-light">Frequently asked</h2>
      <div className="mt-12 space-y-3">
        {faqs.map((f, i) => (
          <div key={f.q} className="glass-card overflow-hidden p-0">
            <button
              onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
            >
              <span className="font-medium">{f.q}</span>
              <FaChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openIndex === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm text-ink-soft">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
};

export const CTA = () => (
  <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary to-primary-dark px-8 py-16 text-center text-white">
      <div className="absolute -left-10 -top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-found/20 blur-3xl" />
      <div className="relative">
        <h2 className="font-display text-4xl font-light">Lost something today?</h2>
        <p className="mx-auto mt-3 max-w-md text-white/80">
          Filing a report takes two minutes. Matching starts the second you hit submit.
        </p>
        <Link to="/register" className="btn-secondary mt-8 inline-flex !bg-white !text-primary">
          Create your free account
        </Link>
      </div>
    </div>
  </section>
);
