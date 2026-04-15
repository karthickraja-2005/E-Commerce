import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import {
  Zap, Layers, GitMerge, Globe, Shield, BarChart2,
  Users, Lock, ArrowRight, Star, CheckCircle, ChevronRight
} from 'lucide-react';
import { getFeaturedProducts } from '../lib/api';
import ProductCard from '../components/ProductCard';

/* ─── Reusable fade-in hook ─── */
function useFadeIn(delay = 0) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return { ref, isInView, delay };
}

/* ─── Section Label ─── */
function SectionLabel({ children }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
      {children}
    </div>
  );
}

/* ─── Hero Rocket SVG ─── */
function RocketIllustration() {
  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      {/* Outer orbit ring */}
      <div className="absolute w-[420px] h-[420px] rounded-full border border-primary/10 animate-rotate-slow" style={{ borderStyle: 'dashed' }} />
      <div className="absolute w-[300px] h-[300px] rounded-full border border-purple-500/10 animate-rotate-slow" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />

      {/* Grid plane */}
      <div className="absolute w-[380px] h-[380px] rounded-2xl bg-grid opacity-30" />

      {/* Glow core */}
      <div className="absolute w-40 h-40 rounded-full bg-primary/20 blur-3xl animate-glow-pulse" />
      <div className="absolute w-56 h-56 rounded-full bg-purple-500/10 blur-3xl" style={{ animationDelay: '1.5s' }} />

      {/* Rocket */}
      <div className="relative z-10 animate-float">
        <svg width="160" height="240" viewBox="0 0 160 240" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Trail */}
          <ellipse cx="80" cy="210" rx="10" ry="30"
            fill="url(#trailGrad)" opacity="0.8" />
          <ellipse cx="80" cy="220" rx="6" ry="20"
            fill="white" opacity="0.4" />

          {/* Body */}
          <path d="M80 20 C60 40, 50 80, 50 130 L110 130 C110 80, 100 40, 80 20Z"
            fill="url(#bodyGrad)" />
          <path d="M80 20 C85 40, 90 80, 92 130 L80 130Z"
            fill="rgba(255,255,255,0.1)" />

          {/* Nose */}
          <ellipse cx="80" cy="22" rx="15" ry="20"
            fill="url(#noseGrad)" />

          {/* Fins */}
          <path d="M50 130 L30 160 L50 155Z" fill="url(#finGrad)" />
          <path d="M110 130 L130 160 L110 155Z" fill="url(#finGrad)" />

          {/* Window ring */}
          <circle cx="80" cy="85" r="18" fill="rgba(0,0,0,0.5)" stroke="url(#windowStroke)" strokeWidth="2" />
          <circle cx="80" cy="85" r="13" fill="url(#windowGrad)" opacity="0.8" />
          <circle cx="75" cy="80" r="4" fill="rgba(255,255,255,0.3)" />

          {/* Engine nozzle */}
          <path d="M58 130 L52 145 L108 145 L102 130Z" fill="url(#nozzleGrad)" />

          {/* Exhaust flame */}
          <ellipse cx="80" cy="155" rx="14" ry="18" fill="url(#flameGrad)" opacity="0.9" />
          <ellipse cx="80" cy="160" rx="8" ry="12" fill="white" opacity="0.5" />

          <defs>
            <linearGradient id="bodyGrad" x1="50" y1="20" x2="110" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2A3050" />
              <stop offset="100%" stopColor="#1A2035" />
            </linearGradient>
            <linearGradient id="noseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
            <linearGradient id="finGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="nozzleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#374151" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>
            <linearGradient id="windowGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <linearGradient id="windowStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="flameGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5A623" />
              <stop offset="50%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="trailGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Particles */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${30 + Math.random() * 100}px`,
              top: `${160 + Math.random() * 40}px`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
              width: i % 2 === 0 ? '3px' : '5px',
              height: i % 2 === 0 ? '3px' : '5px',
              background: i % 3 === 0 ? '#8B5CF6' : '#F5A623',
            }}
          />
        ))}
      </div>

      {/* Floating stat badges */}
      <div className="absolute top-12 left-0 glass-card rounded-xl px-3 py-2 flex items-center gap-2 glow-gold" style={{ border: '1px solid rgba(245,166,35,0.3)' }}>
        <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
          <Zap className="w-3 h-3 text-primary" />
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Processing Speed</p>
          <p className="text-xs text-white font-semibold">Blazing Fast</p>
        </div>
      </div>
      <div className="absolute bottom-20 right-0 glass-card rounded-xl px-3 py-2 flex items-center gap-2" style={{ border: '1px solid rgba(139,92,246,0.3)' }}>
        <div className="w-6 h-6 rounded-md bg-purple-500/20 flex items-center justify-center">
          <Layers className="w-3 h-3 text-purple-400" />
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Premium Stock</p>
          <p className="text-xs text-white font-semibold">1,000+ Items</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({ icon: Icon, title, desc, color, delay }) {
  const { ref, isInView } = useFadeIn(delay);
  const colors = {
    gold:   { bg: 'bg-primary/10',   border: 'border-primary/20',   text: 'text-primary',      glow: 'hover:shadow-gold' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400',  glow: 'hover:shadow-purple' },
    orange: { bg: 'bg-accent/10',    border: 'border-accent/20',    text: 'text-orange-400',   glow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.3)]' },
  }[color] || {};

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className={`glass-card rounded-2xl p-6 group cursor-pointer transition-all duration-300 hover:-translate-y-1 ${colors.glow}`}
      style={{ border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className={`w-12 h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-6 h-6 ${colors.text}`} />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2 font-display">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ─── Testimonial Card ─── */
function TestimonialCard({ name, role, company, quote, avatar, delay, large }) {
  const { ref, isInView } = useFadeIn(delay);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className={`glass-card rounded-2xl p-6 flex flex-col gap-4 ${large ? 'md:col-span-2' : ''}`}
      style={{ border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 text-primary fill-primary" />
        ))}
      </div>
      <p className={`text-gray-300 leading-relaxed ${large ? 'text-lg' : 'text-sm'}`}>"{quote}"</p>
      <div className="flex items-center gap-3 mt-auto pt-2 border-t border-white/5">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/40 to-purple-500/40 flex items-center justify-center text-white font-bold text-sm">
          {name[0]}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{name}</p>
          <p className="text-xs text-gray-500">{role}, {company}</p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Grid Feature Card ─── */
function GridFeature({ icon: Icon, title, desc, color, delay }) {
  const colors = {
    gold:   'text-primary   bg-primary/10   border-primary/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    blue:   'text-blue-400  bg-blue-500/10  border-blue-500/20',
    green:  'text-green-400 bg-green-500/10 border-green-500/20',
    pink:   'text-pink-400  bg-pink-500/10  border-pink-500/20',
  }[color] || 'text-primary bg-primary/10 border-primary/20';
  const { ref, isInView } = useFadeIn(delay);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.4, delay }}
      className="glass-card rounded-xl p-5 group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-white/10"
      style={{ border: '1px solid rgba(255,255,255,0.05)' }}
    >
      <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-3 ${colors}`}>
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-white mb-1">{title}</h4>
      <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════ */
/*                      HOME PAGE                          */
/* ═══════════════════════════════════════════════════════ */
export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  
  useEffect(() => {
    async function load() {
      try {
        const prods = await getFeaturedProducts(3);
        setFeaturedProducts(prods);
      } catch (err) {
        console.error("Error loading featured products", err);
      }
    }
    load();
  }, []);

  const features = [
    { icon: Zap,      title: 'Ultimate Performance',  color: 'gold',   desc: 'Get your hands on the fastest, most capable gaming hardware available on the market.' },
    { icon: Layers,   title: 'Massive Selection',    color: 'purple', desc: 'Browse our massive catalog including the latest GPUs, CPUs, Motherboards, and peripherals.' },
    { icon: GitMerge, title: 'Build Your Own PC',  color: 'orange', desc: 'Use our interactive PC Builder tool to assemble the perfect custom gaming rig.' },
  ];

  const gridFeatures = [
    { icon: Layers,   title: 'Unified Workflow',        color: 'gold',   desc: 'Centralise every step of your product lifecycle in one beautiful dashboard.' },
    { icon: Users,    title: 'Real-time Collaboration', color: 'purple', desc: 'Work alongside your team in real time with live cursors, comments, and shared workspaces.' },
    { icon: Shield,   title: 'Advanced Security',       color: 'blue',   desc: 'Enterprise-grade encryption and role-based access control keep your data safe.' },
    { icon: BarChart2,title: 'Performance Analytics',   color: 'orange', desc: 'Deep insights and KPI dashboards to track growth and optimise performance.' },
    { icon: Zap,      title: 'Instant Deployment',      color: 'green',  desc: 'One-click launches to global edge networks with automatic scaling and rollback.' },
    { icon: Lock,     title: 'Team Security',           color: 'pink',   desc: 'Granular permissions, audit logs, SSO, and 2FA to protect every team member.' },
    { icon: Globe,    title: 'Global CDN',              color: 'blue',   desc: 'Serve users anywhere with sub-100ms latency through our worldwide edge network.' },
    { icon: GitMerge, title: 'Smart Integrations',      color: 'purple', desc: 'Connect your CRM, billing, and analytics tools with zero-config connectors.' },
  ];

  const testimonials = [
    { name: 'Alex Johnson',   role: 'CEO',     company: 'Startup X',    quote: 'Apex transformed our vision into a live product in just 3 weeks. The speed and quality are unmatched.',         large: true  },
    { name: 'Sarah Kim',      role: 'CTO',     company: 'Acme Corp',    quote: 'The scalability features alone saved us from a complete infrastructure overhaul. Highly recommended.',          large: false },
    { name: 'Marcus Chen',    role: 'Founder', company: 'Globex',       quote: 'Seamless integrations with our existing stack. The onboarding was a breeze.',                                  large: false },
    { name: 'Priya Patel',    role: 'VP Eng',  company: 'NovaTech',     quote: 'Real-time collaboration changed the way our distributed team ships features.',                                 large: false },
    { name: 'James Walker',   role: 'CPO',     company: 'FinEdge',      quote: 'The analytics dashboard gave us clarity we never had before. Revenue went up 40% in Q1.',                     large: false },
  ];

  return (
    <div className="flex flex-col">

      {/* ── HERO ── */}
      <section id="hero" className="relative min-h-screen flex items-center overflow-hidden pt-20">
        {/* Background glows */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/5 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[120px] pointer-events-none" />

        {/* Grid overlay */}
        <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
        {/* Fade edges */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center w-full py-20">

          {/* Left — copy */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col gap-6"
          >
            <SectionLabel>Trusted by 12,000+ Innovators</SectionLabel>

            <h1 className="font-display font-bold text-5xl md:text-6xl lg:text-7xl leading-[1.08] text-white">
              Build &amp; Launch Your{' '}
              <span className="text-gradient-gold">Digital Product,</span>{' '}
              Effortlessly.
            </h1>

            <p className="text-gray-400 text-lg leading-relaxed max-w-lg">
              Apex gives founders and product teams the tools, infrastructure, and intelligence to go from idea to live product — faster than ever.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button id="hero-cta-primary" className="btn-gold px-8 py-4 rounded-xl text-base font-bold tracking-wide flex items-center justify-center gap-2">
                Launch Your Product
                <ArrowRight className="w-4 h-4" />
              </button>
              <button id="hero-cta-secondary" className="btn-outline-gold px-8 py-4 rounded-xl text-base font-medium">
                Explore Apex
              </button>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex -space-x-2">
                {['A','M','S','J','R'].map((l, i) => (
                  <div key={i}
                    className="w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: `linear-gradient(135deg, hsl(${i*60+30},70%,45%), hsl(${i*60+60},70%,35%))` }}>
                    {l}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 text-primary fill-primary" />)}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Rated 4.9/5 by 1,200+ teams</p>
              </div>
            </div>
          </motion.div>

          {/* Right — rocket */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative h-[500px] w-full"
          >
            <RocketIllustration />
          </motion.div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider mx-auto w-full max-w-5xl" />

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-28 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <SectionLabel>Why Apex</SectionLabel>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-4">
              Accelerate Your <span className="text-gradient-gold">Growth</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto text-base leading-relaxed">
              Everything you need to ship faster, scale smarter, and stay focused on what matters — building great products.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} delay={i * 0.12} />
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider mx-auto w-full max-w-5xl" />

      {/* ── GLOBAL REACH ── */}
      <section id="enterprise" className="relative py-28 overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Map graphic */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="glass-card rounded-2xl p-6 relative overflow-hidden"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="absolute inset-0 bg-grid opacity-20" />
            {/* Simplified world map SVG */}
            <svg viewBox="0 0 500 280" className="w-full opacity-80" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Continents as rough blobs */}
              <ellipse cx="130" cy="120" rx="70" ry="50" fill="rgba(245,166,35,0.08)" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />
              <ellipse cx="230" cy="100" rx="90" ry="60" fill="rgba(245,166,35,0.08)" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />
              <ellipse cx="330" cy="100" rx="60" ry="50" fill="rgba(245,166,35,0.08)" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />
              <ellipse cx="390" cy="130" rx="55" ry="60" fill="rgba(245,166,35,0.08)" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />
              <ellipse cx="210" cy="180" rx="45" ry="35" fill="rgba(245,166,35,0.08)" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />

              {/* Connection lines */}
              {[[130,120,230,100],[230,100,330,100],[330,100,390,130],[230,100,210,180]].map(([x1,y1,x2,y2],i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="rgba(245,166,35,0.2)" strokeWidth="1" strokeDasharray="4 4" />
              ))}

              {/* Glow nodes */}
              {[[130,120,'#F5A623'],[230,100,'#8B5CF6'],[330,100,'#F97316'],[390,130,'#F5A623'],[210,180,'#8B5CF6']].map(([cx,cy,col],i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="12" fill={`${col}15`} />
                  <circle cx={cx} cy={cy} r="6"  fill={`${col}30`} />
                  <circle cx={cx} cy={cy} r="3"  fill={col} />
                </g>
              ))}
            </svg>
            <div className="flex items-center gap-6 mt-4">
              {[['#F5A623','North America'],['#8B5CF6','Europe'],['#F97316','Asia-Pacific']].map(([col,label]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: col }} />
                  <span className="text-xs text-gray-500">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-6"
          >
            <SectionLabel>Global Infrastructure</SectionLabel>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white leading-tight">
              Leverage Our <span className="text-gradient-purple">Global Network</span>
            </h2>
            <p className="text-gray-400 leading-relaxed">
              Deploy to 60+ regions worldwide. Our edge infrastructure ensures your product is always fast, always available, no matter where your users are.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: '60+',    sub: 'Global regions' },
                { label: '99.99%', sub: 'Uptime SLA' },
                { label: '&lt;50ms',  sub: 'Global latency' },
                { label: '24/7',   sub: 'Expert support' },
              ].map(({ label, sub }) => (
                <div key={sub} className="glass-card rounded-xl p-4" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-2xl font-bold font-display text-gradient-gold" dangerouslySetInnerHTML={{ __html: label }} />
                  <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
                </div>
              ))}
            </div>
            <button className="btn-outline-gold px-6 py-3 rounded-xl font-medium w-max flex items-center gap-2">
              View Infrastructure <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider mx-auto w-full max-w-5xl" />

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="relative py-28 overflow-hidden">
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[300px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <SectionLabel>Testimonials</SectionLabel>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-4">
              Powering Innovators{' '}
              <span className="text-gradient-gold">Across the Globe</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Don't take our word for it. Hear what the builders, founders, and engineers say.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <TestimonialCard key={t.name} {...t} delay={i * 0.1} />
            ))}
          </div>

          {/* Logos strip */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-10 opacity-40">
            {['Acme Corp','Globex','NovaTech','FinEdge','BuildFast','SkyScale'].map((name) => (
              <span key={name} className="text-sm font-semibold text-gray-400 tracking-widest uppercase">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider mx-auto w-full max-w-5xl" />

      {/* ── FEATURED PRODUCTS ── */}
      <section id="featured-products" className="relative py-28 overflow-hidden">
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <SectionLabel>Curated Hardware</SectionLabel>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-4">
              Featured <span className="text-gradient-gold">Products</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Our top picks for the ultimate gaming experience. Hand-selected for performance and value.
            </p>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProducts.map((product, i) => (
                <ProductCard 
                  key={product.id}
                  id={product.id}
                  slug={product.slug}
                  name={product.name}
                  category={product.categories?.name}
                  price={product.price}
                  oldPrice={product.original_price}
                  rating={product.rating}
                  image={product.images?.[0]}
                />
              ))}
            </div>
          ) : (
             <div className="text-center text-gray-400">Loading featured products...</div>
          )}
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider mx-auto w-full max-w-5xl" />

      {/* ── FINAL CTA ── */}
      <section id="cta" className="relative py-28 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="glass-card rounded-3xl p-12 md:p-16 neon-border-gold relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

              <SectionLabel>Get Started Today</SectionLabel>
              <h2 className="font-display font-bold text-4xl md:text-5xl text-white mt-4 mb-6 leading-tight">
                Ready to Transform Your{' '}
                <span className="text-gradient-gold">Digital Product Idea?</span>
                <br />Launch with Apex Today.
              </h2>
              <p className="text-gray-400 text-lg mb-10 max-w-lg mx-auto">
                Join thousands of founders and engineers who ship better products, faster. No credit card required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button id="cta-start" className="btn-gold px-10 py-4 rounded-xl text-base font-bold flex items-center justify-center gap-2">
                  Start Your Journey <ArrowRight className="w-4 h-4" />
                </button>
                <button id="cta-contact" className="btn-outline-gold px-10 py-4 rounded-xl text-base font-medium">
                  Contact Us
                </button>
              </div>
              <p className="mt-6 text-xs text-gray-600 flex items-center justify-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                Free 14-day trial · No credit card · Cancel anytime
              </p>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
