const LIFT = [0, -0.03, 0.02, -0.02, 0.025, -0.025, 0.01, -0.02];
const TILT = [-3, 2, -1, 2, -2, 3, -2, 2];

export default function Logo({ className = '' }) {
  return (
    <span role="img" aria-label="kinderin" className={`font-logo font-bold leading-none tracking-[-0.035em] inline-flex ${className}`}>
      {[...'kinderin'].map((c, i) => (
        <span key={i} aria-hidden="true" className={i < 6 ? 'text-mandarin' : 'text-leaf'} style={{ transform: `translateY(${LIFT[i]}em) rotate(${TILT[i]}deg)` }}>{c}</span>
      ))}
    </span>
  );
}
