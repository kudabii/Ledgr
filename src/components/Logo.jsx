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
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <rect
          className="ledgr-logo-background"
          x="5"
          y="5"
          width="90"
          height="90"
          rx="22"
        />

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