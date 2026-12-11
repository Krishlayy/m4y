interface M4YLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  responsiveTagline?: boolean;
  className?: string;
}

/**
 * Clean Split Typographic M4Y Wordmark (Option 02):
 * Bold M4Y with vermilion "4" accent + crisp slash divider + Marketing For You.
 */
export default function M4YLogo({
  variant = "light",
  showTagline = true,
  responsiveTagline = true,
  className = "",
}: M4YLogoProps) {
  const isDark = variant === "dark";
  const dividerClass = responsiveTagline ? "hidden lg:inline-block" : "inline-block";
  const tagClass = responsiveTagline ? "hidden lg:inline-block" : "inline-block";

  return (
    <span className={`inline-flex items-baseline gap-2.5 select-none ${className}`}>
      <span
        className={`font-black text-2xl sm:text-3xl leading-none tracking-tighter uppercase ${
          isDark ? "text-[#FFD700]" : "text-black"
        }`}
      >
        M<span className="text-[#FF3B00]">4</span>Y
      </span>

      {showTagline && (
        <>
          <span
            aria-hidden="true"
            className={`${dividerClass} font-black text-lg leading-none ${
              isDark ? "text-white/30" : "text-black/25"
            }`}
          >
            /
          </span>
          <span
            className={`${tagClass} font-bold text-xs uppercase tracking-[0.16em] ${
              isDark ? "text-white/75" : "text-black/75"
            }`}
          >
            Marketing For You
          </span>
        </>
      )}
    </span>
  );
}
