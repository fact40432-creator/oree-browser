interface FooterProps {
  onNavigate?: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  function handleRouteClick(e: React.MouseEvent<HTMLAnchorElement>, path: string) {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path);
  }

  return (
    <footer className="border-t border-[#DDE2D5] bg-[#F6F7F2] pt-10 pb-24 md:py-12 dark:border-[#242A1E] dark:bg-[#0B0D09]">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="font-display text-base font-semibold tracking-tight text-[#11140E] dark:text-[#F2F5EC]">
              Oree Mobile
            </span>
            <p className="mt-1 text-xs text-[#525A49] dark:text-[#98A18D]">
              One-handed browser for Android &amp; Apple iOS.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#525A49] dark:text-[#98A18D]"
          >
            <a
              href="/#preview"
              onClick={(e) => handleRouteClick(e, '/#preview')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Preview
            </a>
            <a
              href="/#features"
              onClick={(e) => handleRouteClick(e, '/#features')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Features
            </a>
            <a
              href="/#download"
              onClick={(e) => handleRouteClick(e, '/#download')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Download
            </a>
            <a
              href="/pricing"
              onClick={(e) => handleRouteClick(e, '/pricing')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Pricing
            </a>
            <a
              href="/#connect"
              onClick={(e) => handleRouteClick(e, '/#connect')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Updates &amp; APK
            </a>
          </nav>

          <p className="text-xs font-medium text-[#525A49] dark:text-[#D5DDD0]">
            CEO: <span className="font-semibold text-[#11140E] dark:text-[#AAFF00]">SYED ALI RAZA</span> · © 2026 Oree Mobile
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DDE2D5] pt-5 text-xs text-[#525A49] dark:border-[#242A1E] dark:text-[#98A18D]">
          <nav aria-label="Legal policies" className="flex flex-wrap items-center gap-5">
            <a
              href="/terms"
              onClick={(e) => handleRouteClick(e, '/terms')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Terms of Service
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleRouteClick(e, '/privacy')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Privacy Policy
            </a>
            <a
              href="/refunds"
              onClick={(e) => handleRouteClick(e, '/refunds')}
              className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
            >
              Refund Policy
            </a>
          </nav>
          <a
            href="mailto:fact40432@gmail.com"
            className="hover:text-[#11140E] dark:hover:text-[#AAFF00]"
          >
            Support: fact40432@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
