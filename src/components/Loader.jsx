import { LoaderCircle } from "lucide-react";

function Loader({
  size = 20,
  text = "",
  className = "",
  fullPage = false,
}) {
  return (
    <span
      className={`loader ${
        fullPage ? "loader-full-page" : ""
      } ${className}`}
      role="status"
      aria-label={text || "Loading"}
    >
      <LoaderCircle
        size={size}
        className="loader-spinner"
        aria-hidden="true"
      />

      {text && (
        <span className="loader-text">{text}</span>
      )}
    </span>
  );
}

export default Loader;