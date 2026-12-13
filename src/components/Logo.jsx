function Logo({ variant = "full", size = 44, inverted = false }) {
  return (
    <div
      className={`ledgr-logo ledgr-logo-${variant} ${
        inverted ? "ledgr-logo-inverted" : ""
      }`}
      role="img"
      aria-label="Ledgr"
    >
      <svg
        className="ledgr-logo-symbol"
        width={size}
        height={size}
        viewBox="18 16 64 68"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          className="ledgr-logo-mark"
          d="M28 26 V74 H72 V58 H44 V26 Z M53 26 H72 V48 H53 Z"
        />
      </svg>

      {variant === "full" && (
        <span className="ledgr-logo-wordmark">
          ledgr.
        </span>
      )}
    </div>
  );
}

export default Logo;