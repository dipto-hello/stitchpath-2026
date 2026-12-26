import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

const PRIMARY_NAV = [
  { to: '/app', label: 'Workbench' },
  { to: '/features', label: 'Features' },
  { to: '/demo-user', label: 'User Demo' },
  { to: '/demo-admin', label: 'Ops View' },
  { to: '/admin', label: 'Admin Policy' },
  { to: '/audit', label: 'Audit & Evals' },
  { to: '/pitchdeck', label: 'Pitch Deck' },
];

const SECONDARY_NAV = [
  { to: '/data', label: 'Data & Schema' },
  { to: '/security', label: 'Security & AI' },
  { to: '/architecture', label: 'Architecture' },
  { to: '/presentation', label: 'Presentation' },
  { to: '/documentation', label: 'Documentation' },
  { to: '/prompt', label: 'Spec Reference' },
];

export function Layout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#141B29]">
      {!bannerDismissed && (
        <div className="bg-[#141B29] text-[#F7F5F0] text-xs px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <p className="min-w-0">
              <span className="font-mono-num text-[#F3B097] mr-2">DEMO</span>
              Synthetic Demo Data runs locally in your browser with deterministic costing and T&amp;A rules. Zero login required.{' '}
              <Link to="/demo-user" className="underline underline-offset-2 text-white hover:text-[#F3B097]">
                Start walkthrough
              </Link>
            </p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss tour banner"
              className="p-1 rounded hover:bg-white/10 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-b border-[#E2DDD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27] rounded"
          >
            <BrandMark className="w-7 h-7" />
            <div className="leading-tight">
              <span className="font-display text-lg font-semibold tracking-tight text-[#141B29]">StitchPath</span>
              <span className="hidden sm:block text-[10px] font-mono-num text-[#4B5565] tracking-wide">
                RMG COSTING &amp; T&amp;A
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#141B29] text-white'
                      : 'text-[#4B5565] hover:text-[#141B29] hover:bg-[#EFECE5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/app"
              className="stitch-btn-primary px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap"
            >
              Open App
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2 rounded-md border border-[#E2DDD3] bg-white text-[#141B29] cursor-pointer"
            >
              {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {drawerOpen && (
          <div className="lg:hidden border-t border-[#E2DDD3] bg-white px-4 py-4 max-h-[80vh] overflow-y-auto">
            <p className="text-xs font-semibold text-[#4B5565] mb-2">Workspace</p>
            <div className="grid grid-cols-1 gap-1 mb-4">
              {[{ to: '/', label: 'Home' }, ...PRIMARY_NAV].map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      active ? 'bg-[#141B29] text-white' : 'text-[#141B29] hover:bg-[#F7F5F0]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-[#4B5565] mb-2 pt-3 border-t border-[#E2DDD3]">
              Reference &amp; governance
            </p>
            <div className="grid grid-cols-2 gap-1">
              {SECONDARY_NAV.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`px-3 py-2 rounded-md text-xs font-medium ${
                      active ? 'bg-[#141B29] text-white' : 'text-[#4B5565] hover:bg-[#F7F5F0]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>

      <footer className="border-t border-[#E2DDD3] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#E2DDD3]">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-6 h-6" />
              <div className="text-sm">
                <span className="font-display font-semibold text-[#141B29]">StitchPath</span>
                <span className="text-[#4B5565] ml-2">Apparel merchandising, costing, and T&amp;A critical-path copilot.</span>
              </div>
            </div>
            <nav aria-label="Secondary navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#4B5565]">
              {SECONDARY_NAV.map((item) => (
                <Link key={item.to} to={item.to} className="hover:text-[#B84A27] transition-colors">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4B5565]">
            <p>
              All sample POs are <strong className="font-medium text-[#141B29]">Synthetic Demo Data</strong> stored only in browser localStorage.
              All revenue and market figures on /pitchdeck are labeled <strong className="font-medium text-[#141B29]">Projection</strong>.
            </p>
            <p className="font-mono-num shrink-0">14 Public Routes · Integer USD Cents</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
