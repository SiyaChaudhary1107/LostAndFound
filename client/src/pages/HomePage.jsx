import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  CupSoda,
  FileSearch,
  HeartHandshake,
  HelpCircle,
  Inbox,
  KeyRound,
  Laptop,
  MapPin,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Watch,
} from 'lucide-react';
import { apiRequest } from '../api';
import ItemCard from '../components/ItemCard';
import { ItemGridSkeleton } from '../components/SkeletonCard';

const OTHER_CATEGORIES = [
  {
    name: 'Books & Notes',
    label: 'Books & Notes',
    desc: 'Textbooks, lab manuals & notebooks',
    icon: BookOpen,
    bg: 'bg-amber-50 border-amber-200 hover:border-amber-400',
    iconBg: 'bg-amber-500 text-white',
  },
  {
    name: 'Wallet & Keys',
    label: 'Wallets & Keys',
    desc: 'Wallets, bike keys & hostel keys',
    icon: KeyRound,
    bg: 'bg-rose-50 border-rose-200 hover:border-rose-400',
    iconBg: 'bg-rose-500 text-white',
  },
  {
    name: 'Bag',
    label: 'Bags & Backpacks',
    desc: 'Laptop bags, totes & pouches',
    icon: Briefcase,
    bg: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
    iconBg: 'bg-indigo-600 text-white',
  },
  {
    name: 'Bottle & Lunchbox',
    label: 'Water Bottles',
    desc: 'Insulated flasks & tiffin boxes',
    icon: CupSoda,
    bg: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
    iconBg: 'bg-emerald-600 text-white',
  },
  {
    name: 'Accessories',
    label: 'Accessories',
    desc: 'Watches, glasses & umbrellas',
    icon: Watch,
    bg: 'bg-sky-50 border-sky-200 hover:border-sky-400',
    iconBg: 'bg-sky-600 text-white',
  },
  {
    name: 'Other',
    label: 'Other Belongings',
    desc: 'Miscellaneous campus items',
    icon: Package,
    bg: 'bg-slate-50 border-slate-200 hover:border-slate-400',
    iconBg: 'bg-slate-700 text-white',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Report Lost or Found',
    desc: 'Share item details, campus block, date, and a quick compressed photo.',
    icon: Upload,
    accent: 'from-rose-500 to-orange-500',
  },
  {
    step: '02',
    title: 'Search & Spot Matches',
    desc: 'Filter by category, location, or keyword—plus automatic match alerts.',
    icon: FileSearch,
    accent: 'from-blue-500 to-indigo-500',
  },
  {
    step: '03',
    title: 'Verify Ownership',
    desc: 'Answer the finder’s private question. Answers are never public.',
    icon: ShieldCheck,
    accent: 'from-violet-500 to-purple-500',
  },
  {
    step: '04',
    title: 'Complete Handover',
    desc: 'Connect safely on campus and mark the item as handed over.',
    icon: CheckCircle2,
    accent: 'from-emerald-500 to-teal-500',
  },
];

const FAQS = [
  {
    q: 'How do I claim an item I found on the portal?',
    a: 'Open the item details page, log in with your account, and answer the finder’s verification question. Your answer stays private and is visible only to the finder and admin.',
  },
  {
    q: 'When are contact details shared?',
    a: 'Finder contact details are hidden publicly and are only shared with the claimant after the finder or admin approves the claim.',
  },
  {
    q: 'What if I lost an item and someone posts a matching found item?',
    a: 'The portal automatically checks for opposite-type posts with the same category and campus location and sends you an in-app notification.',
  },
  {
    q: 'What should I do if I cannot verify an item online?',
    a: 'Visit the Student Help Desk on the Ground Floor of AB1 with your college ID card for assistance.',
  },
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, claimed: 0, handedOver: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  async function loadHomeData() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/items?limit=100');
      const all = data.items || [];
      setRecentItems(all.slice(0, 8));
      setStats({
        total: data.total || all.length,
        open: all.filter((i) => i.status === 'open').length,
        claimed: all.filter((i) => i.status === 'claimed').length,
        handedOver: all.filter((i) => i.status === 'handed_over').length,
      });
    } catch {
      setError('Unable to connect to the server right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/items?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/items');
    }
  }

  return (
    <div className="overflow-x-hidden">
      {/* SECTION A: HERO (Deep Midnight -> Electric Blue, Asymmetrical) */}
      <section className="relative bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1D4ED8] text-white overflow-hidden">
        {/* Subtle layered depth glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-rose-500/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Bold typography, search, actions */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-blue-200 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                ABES Engineering College &bull; Campus Lost &amp; Found
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08]">
                Lost on Campus?{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300">
                  Let&apos;s Bring It Back.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Your campus community, connected through the things we find and the things we miss.
              </p>

              {/* Prominent Search Bar */}
              <form
                onSubmit={handleSearch}
                className="bg-white p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2 max-w-2xl"
              >
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search ID card, calculator, AB2, Library..."
                    className="w-full pl-11 pr-4 py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 rounded-xl focus:outline-none"
                    aria-label="Search items"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#0F172A] hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors shadow-sm shrink-0"
                >
                  Search Campus
                </button>
              </form>

              {/* Two Prominent Actions */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/post?type=lost"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white font-semibold px-6 py-3.5 rounded-xl text-sm shadow-lg shadow-rose-950/30 transition-all hover:-translate-y-0.5"
                >
                  I Lost Something
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/post?type=found"
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3.5 rounded-xl text-sm shadow-lg shadow-emerald-950/30 transition-all hover:-translate-y-0.5"
                >
                  I Found Something
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            {/* Right: Layered Campus Belongings Photo Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-3.5 sm:space-y-4">
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800">
                    <img
                      src="/demo/id-card.jpg"
                      alt="ABES Student ID Card"
                      className="w-full h-40 sm:h-44 object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0F172A]/85 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                      ID Cards
                    </span>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800">
                    <img
                      src="/demo/notebook.jpg"
                      alt="Lecture Notebook"
                      className="w-full h-32 sm:h-36 object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0F172A]/85 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                      Books &amp; Notes
                    </span>
                  </div>
                </div>

                <div className="space-y-3.5 sm:space-y-4 pt-6">
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800">
                    <img
                      src="/demo/calculator.jpg"
                      alt="Casio Scientific Calculator"
                      className="w-full h-32 sm:h-36 object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0F172A]/85 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                      Electronics
                    </span>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800">
                    <img
                      src="/demo/wallet.jpg"
                      alt="Leather Wallet"
                      className="w-full h-40 sm:h-44 object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0F172A]/85 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                      Wallets &amp; Keys
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION B: CAMPUS ACTIVITY (Warm Off-White) */}
      <section className="bg-[#FAF9F6] border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                label: 'Total Items Reported',
                value: stats.total,
                icon: Package,
                ring: 'border-l-4 border-l-blue-600',
                iconBox: 'bg-blue-100 text-blue-700',
              },
              {
                label: 'Active Listings',
                value: stats.open,
                icon: Clock,
                ring: 'border-l-4 border-l-rose-500',
                iconBox: 'bg-rose-100 text-rose-700',
              },
              {
                label: 'Claims Approved',
                value: stats.claimed,
                icon: ShieldCheck,
                ring: 'border-l-4 border-l-amber-500',
                iconBox: 'bg-amber-100 text-amber-700',
              },
              {
                label: 'Successful Handovers',
                value: stats.handedOver,
                icon: CheckCircle2,
                ring: 'border-l-4 border-l-emerald-500',
                iconBox: 'bg-emerald-100 text-emerald-700',
              },
            ].map(({ label, value, icon: Icon, ring, iconBox }) => (
              <div
                key={label}
                className={`bg-white border border-gray-200 ${ring} rounded-xl p-5 shadow-sm flex items-center justify-between gap-3`}
              >
                <div>
                  <div className="text-xs font-semibold text-gray-500">{label}</div>
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    {loading ? '—' : value}
                  </div>
                </div>
                <div className={`w-11 h-11 rounded-xl ${iconBox} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION C: BROWSE BY CATEGORY (Soft Lavender Tinted Band, Diverse Bento Tiles) */}
      <section className="bg-[#F5F3FF] border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
                Explore Categories
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Browse by Category
              </h2>
            </div>
            <Link
              to="/items"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-900"
            >
              See all listings
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Featured 2 large photo tiles + 6 colourful icon tiles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Link
              to="/items?category=ID%20Card"
              className="group relative h-44 rounded-2xl overflow-hidden border border-purple-200 shadow-sm"
            >
              <img
                src="/demo/id-card.jpg"
                alt="ID Cards"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/85 via-[#0F172A]/50 to-transparent p-6 flex flex-col justify-end text-white">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 mb-1">
                  <CreditCard className="w-4 h-4" />
                  Most Requested
                </div>
                <div className="text-xl font-bold">ID Cards</div>
                <div className="text-xs text-slate-200">Student &amp; faculty campus ID cards</div>
              </div>
            </Link>

            <Link
              to="/items?category=Electronics"
              className="group relative h-44 rounded-2xl overflow-hidden border border-purple-200 shadow-sm"
            >
              <img
                src="/demo/calculator.jpg"
                alt="Electronics"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/85 via-[#0F172A]/50 to-transparent p-6 flex flex-col justify-end text-white">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
                  <Laptop className="w-4 h-4" />
                  High Priority
                </div>
                <div className="text-xl font-bold">Electronics</div>
                <div className="text-xs text-slate-200">Calculators, earbuds, chargers &amp; pendrives</div>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {OTHER_CATEGORIES.map(({ name, label, desc, icon: Icon, bg, iconBg }) => (
              <Link
                key={name}
                to={`/items?category=${encodeURIComponent(name)}`}
                className={`group border rounded-xl p-4 transition-all hover:shadow-md hover:-translate-y-0.5 ${bg}`}
              >
                <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center mb-3 shadow-sm`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-gray-900">{label}</div>
                <div className="text-xs text-gray-600 mt-0.5 line-clamp-2">{desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D: RECENTLY REPORTED ITEMS (Crisp White Gallery) */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gray-200 pb-4 mb-7">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Live Campus Feed
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Recently Reported Items
              </h2>
            </div>
            <Link
              to="/items"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              View all items
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading && <ItemGridSkeleton count={4} />}

          {error && (
            <div className="alert-error flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={loadHomeData}
                className="btn-outline py-1.5 px-3 text-xs shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}

          {!loading && !error && recentItems.length === 0 && (
            <div className="card p-10 text-center">
              <Inbox className="w-10 h-10 text-gray-400 mx-auto mb-3 stroke-[1.5]" />
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                No items reported yet
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                When students report lost or found items, they will appear here.
              </p>
              <Link to="/post" className="btn-navy">
                Report an Item
              </Link>
            </div>
          )}

          {!loading && !error && recentItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentItems.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION E: HOW IT WORKS (Deep Midnight Dark Contrasting Section) */}
      <section className="bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Simple &amp; Secure Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              How It Works
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Four clear steps from reporting an item to safe handover on campus
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon, accent }) => (
              <div
                key={step}
                className="bg-[#1E293B] border border-white/10 rounded-2xl p-6 flex flex-col hover:border-white/25 transition-colors"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 bg-white/5 px-2.5 py-1 rounded-full">
                    Step {step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F: COMMUNITY SECTION (Warm Coral/Peach Tinted Band) */}
      <section className="bg-[#FFF7ED] border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
                <HeartHandshake className="w-4 h-4" />
                Built for the ABES Community
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Helping Fellow Students Recover What Matters
              </h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Every semester, dozens of ID cards, calculators, and notebooks are misplaced between lectures. Posting a found item takes under a minute—and private verification ensures it reaches the right owner.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white border border-orange-200 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-800 shadow-sm">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <span>Handover Desk: Ground Floor, AB1</span>
                </div>
                <div className="flex items-center gap-2 bg-white border border-orange-200 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-800 shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Answers Hidden Publicly</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <img
                src="/demo/bottle.jpg"
                alt="Water bottle found in canteen"
                className="w-full h-44 object-cover rounded-2xl border border-orange-200 shadow-sm"
              />
              <img
                src="/demo/wallet.jpg"
                alt="Wallet found near parking"
                className="w-full h-44 object-cover rounded-2xl border border-orange-200 shadow-sm mt-4"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION G: FREQUENTLY ASKED QUESTIONS (Warm Off-White) */}
      <section className="bg-[#FAF9F6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              <HelpCircle className="w-4 h-4" />
              Need Answers?
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-200 shadow-sm px-6">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-gray-900 hover:text-blue-700"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2.5 pr-6">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
