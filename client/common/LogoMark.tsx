/**
 * The square "E." brand mark — the same artwork as the favicon (app/icon.svg).
 * If you change one, change the other too.
 */
const LogoMark: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    role="img"
    aria-label="Expense Tracker"
    style={{ display: "block", flexShrink: 0 }}
  >
    <rect width="64" height="64" rx="14" fill="#0058e4" />
    <text
      x="29"
      y="47"
      textAnchor="middle"
      fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
      fontSize="42"
      fontWeight="800"
      fill="#ffffff"
    >
      E
    </text>
    <circle cx="48" cy="44" r="4.5" fill="#9ac2ff" />
  </svg>
);

export default LogoMark;
