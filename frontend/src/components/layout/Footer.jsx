import { Link } from 'react-router-dom';
import { FaSearch, FaTwitter, FaGithub, FaLinkedin } from 'react-icons/fa';

const Footer = () => (
  <footer className="border-t border-ink/5 bg-canvas dark:border-white/5 dark:bg-canvas-dark">
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
              <FaSearch className="h-3.5 w-3.5" />
            </span>
            Fondly
          </Link>
          <p className="mt-3 max-w-xs text-sm text-ink-soft">
            A calmer way to reunite people with what they've lost — reported, matched, and returned.
          </p>
          <div className="mt-4 flex gap-3 text-ink-soft">
            <a href="#" aria-label="Twitter" className="hover:text-primary"><FaTwitter /></a>
            <a href="#" aria-label="GitHub" className="hover:text-primary"><FaGithub /></a>
            <a href="#" aria-label="LinkedIn" className="hover:text-primary"><FaLinkedin /></a>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold">Product</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link to="/lost-items" className="hover:text-primary">Lost items</Link></li>
            <li><Link to="/found-items" className="hover:text-primary">Found items</Link></li>
            <li><Link to="/how-it-works" className="hover:text-primary">How it works</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold">Company</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link to="/about" className="hover:text-primary">About</Link></li>
            <li><Link to="/faq" className="hover:text-primary">FAQs</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold">Legal</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><a href="#" className="hover:text-primary">Privacy</a></li>
            <li><a href="#" className="hover:text-primary">Terms</a></li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ink/5 pt-6 text-xs text-ink-soft sm:flex-row dark:border-white/10">
        <p>&copy; {new Date().getFullYear()} Fondly Lost &amp; Found. All rights reserved.</p>
        <p>Built for campuses, offices, and communities.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
