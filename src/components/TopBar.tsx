import { Menu, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';

interface TopBarProps {
  accentHex: string;
  user: User | null;
  authBusy: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const NAV_LINKS = [
  { href: '#preview', label: 'Preview' },
  { href: '#features', label: 'Features' },
  { href: '#download', label: 'Download' },
  { href: '#pro', label: 'Pro' },
  { href: '#connect', label: 'Updates & APK' },
];

export function TopBar({ accentHex, user, authBusy, onSignIn, onSignOut }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#DDE2D5] bg-[#F6F7F2]/92 backdrop-blur-md transition-colors duration-200 dark:border-[#242A1E] dark:bg-[#0B0D09]/92">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#11140E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-[#F2F5EC]"
        >
          Oree
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525A49] dark:text-[#98A18D]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#11140E] hover:underline hover:decoration-[#496E00] hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 dark:hover:text-[#F2F5EC] dark:hover:decoration-[#AAFF00]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Account + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void onSignOut()}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE2D5] px-3 py-1.5 text-xs font-medium text-[#11140E] whitespace-nowrap transition-colors hover:bg-[#ECEFE6] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#171B14]"
              aria-label={`Sign out ${user.email || 'account'}`}
            >
              <UserIcon className="h-3.5 w-3.5 dark:text-[#AAFF00]" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void onSignIn()}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE2D5] px-3 py-1.5 text-xs font-medium text-[#11140E] whitespace-nowrap transition-colors hover:bg-[#ECEFE6] dark:border-[#293022] dark:text-[#F2F5EC] dark:hover:bg-[#171B14]"
            >
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign in</span>
            </button>
          )}

          <a
            href="#download"
            style={{ backgroundColor: accentHex }}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#8FD600] px-4 py-2 text-xs font-semibold text-[#0B0D09] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AAFF00] dark:border-transparent"
          >
            Get App
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE2D5] text-[#11140E] md:hidden dark:border-[#242A1E] dark:text-[#F2F5EC]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-[#DDE2D5] bg-[#F6F7F2] px-4 py-3 shadow-lg md:hidden dark:border-[#242A1E] dark:bg-[#0B0D09]"
        >
          <div className="flex flex-col gap-1 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-[#11140E] hover:bg-[#ECEFE6] dark:text-[#F2F5EC] dark:hover:bg-[#171B14]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              disabled={authBusy}
              onClick={() => {
                setMobileMenuOpen(false);
                if (user) {
                  void onSignOut();
                } else {
                  void onSignIn();
                }
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-[#11140E] hover:bg-[#ECEFE6] dark:text-[#AAFF00] dark:hover:bg-[#171B14]"
            >
              {user ? `Sign out (${user.email})` : 'Sign in with Google'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
