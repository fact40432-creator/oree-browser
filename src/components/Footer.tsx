export function Footer() {
  return (
    <footer className="border-t border-[#DDE2D5] bg-[#F6F7F2] pt-10 pb-24 md:py-12 dark:border-[#242A1E] dark:bg-[#0B0D09]">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:px-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-display text-base font-semibold tracking-tight text-[#11140E] dark:text-[#F2F5EC]">
            Oree Mobile
          </span>
          <p className="mt-1 text-xs text-[#525A49] dark:text-[#98A18D]">
            One-handed browser for Android · iOS coming soon.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#525A49] dark:text-[#98A18D]"
        >
          <a href="#preview" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Preview
          </a>
          <a href="#features" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Features
          </a>
          <a href="#changelog" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Updates
          </a>
          <a href="#download" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Download
          </a>
          <a href="#pro" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Pro
          </a>
          <a href="#connect" className="hover:text-[#11140E] dark:hover:text-[#AAFF00]">
            Updates &amp; APK
          </a>
        </nav>

        <p className="text-xs font-medium text-[#525A49] dark:text-[#D5DDD0]">
          CEO: <span className="font-semibold text-[#11140E] dark:text-[#AAFF00]">SYED ALI RAZA</span> · © 2026 Oree Mobile
        </p>
      </div>
    </footer>
  );
}
