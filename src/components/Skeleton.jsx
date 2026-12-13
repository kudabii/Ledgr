function Skeleton({
  width = "100%",
  height = "16px",
  radius = "6px",
  className = "",
}) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
      aria-hidden="true"
    />
  );
}

export default Skeleton;