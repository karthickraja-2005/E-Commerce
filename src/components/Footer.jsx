import { Link } from 'react-router-dom';
import { Twitter, Linkedin, Github } from 'lucide-react';

const footerLinks = {
  Company:  ['About', 'Blog', 'Careers', 'Press'],
  Products: ['Features', 'Pricing', 'Changelog', 'Roadmap'],
  Legal:    ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'GDPR'],
};

const navLinks = ['Features', 'Pricing', 'Resources', 'Enterprise'];

export default function Footer() {
  return (
    <footer id="site-footer" className="relative border-t bg-background overflow-hidden" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      {/* Top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-16 bg-primary/5 blur-2xl">  </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top nav strip */}
        <div className="py-8 border-b flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F5A623, #F97316)' }}>
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                <path d="M12 2L20 8V16L12 22L4 16V8L12 2Z" fill="rgba(0,0,0,0.7)" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg text-white">Apex</span>
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap gap-6">
            {navLinks.map((link) => (
              <Link
                key={link}
                to="/"
                className="text-sm text-gray-400 hover:text-primary transition-colors duration-200"
              >
                {link}
              </Link>
            ))}
          </nav>

          {/* Social */}
          <div className="flex items-center gap-3">
            {[
              { icon: Twitter,  label: 'X / Twitter', id: 'footer-twitter'  },
              { icon: Linkedin, label: 'LinkedIn',     id: 'footer-linkedin' },
              { icon: Github,   label: 'GitHub',       id: 'footer-github'   },
            ].map(({ icon: Icon, label, id }) => (
              <a
                key={id}
                id={id}
                href="#"
                aria-label={label}
                className="w-9 h-9 rounded-lg glass-card flex items-center justify-center text-gray-500 hover:text-primary hover:border-primary/30 transition-all duration-200"
                style={{ border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Main columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 py-12 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          {/* Brand blurb */}
          <div className="col-span-2">
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs mb-6">
              Apex Labs empowers product teams to ship faster, scale smarter, and delight users worldwide.
            </p>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg w-max" style={{ background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.15)' }}>
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">All systems operational</span>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-xs font-semibold text-white tracking-widest uppercase mb-4">{section}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <Link to="/" className="text-sm text-gray-500 hover:text-primary transition-colors duration-200">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} Apex Labs, Inc. All rights reserved.
          </p>
          <p className="text-xs text-gray-600">
            Apex is a Registered Trademark of Apex Labs, Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}
