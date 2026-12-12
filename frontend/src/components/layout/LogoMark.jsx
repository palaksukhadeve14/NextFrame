import { useId } from "react";

/**
 * NextFrame mark: a hollow frame (the moment you saved) with a solid frame
 * stepping forward (what comes next), and a small play-notch cut into it.
 */
export default function LogoMark({ size = 32, className }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="10" y1="10" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f5f4ef" />
          <stop offset="0.5" stopColor="#c6de7c" />
          <stop offset="1" stopColor="#8fb34a" />
        </linearGradient>
        <mask id={`${id}-m`}>
          <rect width="32" height="32" fill="white" />
          <path d="M17.5 15.2v7.6l6.2-3.8z" fill="black" />
        </mask>
      </defs>
      <path d="M4 20V7a3 3 0 0 1 3-3h13" stroke="#adbba4" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <path d="M12 12h10a6 6 0 0 1 6 6v8a2 2 0 0 1-2 2H18a6 6 0 0 1-6-6V12z" fill={`url(#${id}-g)`} mask={`url(#${id}-m)`} />
    </svg>
  );
}
