import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Preloader({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, 1500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -12,
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
      }}
      className="fixed inset-0 z-[9999] bg-zinc-50 flex flex-col items-center justify-center select-none overflow-hidden"
    >
      {/* Soft Radial Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        <div
          className="w-[460px] h-[460px] rounded-full blur-3xl opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(161, 161, 170, 0.22) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center gap-5">
        {/* Minimalist JC Monogram with Rotating SVG Ring */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="relative"
        >
          <svg
            className="absolute inset-0 -m-2.5"
            width="84"
            height="84"
            viewBox="0 0 84 84"
            style={{ animation: 'spin-slow 2.4s linear infinite' }}
          >
            <circle
              cx="42"
              cy="42"
              r="38"
              fill="none"
              stroke="currentColor"
              className="text-zinc-900"
              strokeWidth="1.5"
              strokeDasharray="68 170"
              strokeLinecap="round"
            />
          </svg>

          <div className="w-16 h-16 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center shadow-sm">
            <span className="font-mono font-black text-2xl text-zinc-900 leading-none tracking-tighter">
              JC
            </span>
          </div>
        </motion.div>

        {/* Name + Subtle Animated Line */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="flex flex-col items-center gap-2"
        >
          <h1 className="text-lg sm:text-xl font-extrabold text-zinc-900 tracking-tight">
            Jhon Christopher Paragas
          </h1>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.25, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="h-[2px] w-16 bg-zinc-900 rounded-full origin-center opacity-70"
          />
        </motion.div>
      </div>

      <style>{`
        @keyframes spin-slow { to { transform: rotate(360deg); } }
      `}</style>
    </motion.div>
  );
}
