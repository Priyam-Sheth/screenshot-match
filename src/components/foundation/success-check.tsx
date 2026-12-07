export function SuccessCheck({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="fs-success-check"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <path
        d="m6 16 7 7L27 8"
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
