import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  onConnect: () => void;
}

const NAV_LINKS = [
  { href: '#about-details', label: 'About' },
  { href: '#sih-showcase', label: 'SIH 2026' },
  { href: '#dti-showcase', label: 'DTI Lab' },
  { href: '#projects', label: 'Projects' },
  { href: '#certificates', label: 'Certificates' },
  { href: '#skills', label: 'Skills' },
];

export function Header({ brandName, onConnect }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-purple-200/70 bg-white/65 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element calligraphic chrome wordmark */}
        <a
          href="#top"
          style={{ fontFamily: 'var(--font-script)' }}
          className="text-3xl leading-none chrome-text chrome-script-glow whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-sm pr-2"
        >
          {brandName}
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4c1d6e]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#261033] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onConnect}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold tracking-wide text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_20px_rgba(168,85,247,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            Connect
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#4c1d6e] hover:bg-purple-100/70 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-purple-200/70 bg-[#fdf4ff]/95 px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-sm font-medium text-[#4c1d6e] hover:text-[#261033] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onConnect();
              }}
              className="mt-2 w-full py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg text-center cursor-pointer"
            >
              Connect
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
