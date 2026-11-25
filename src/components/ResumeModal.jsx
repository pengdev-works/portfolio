import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Download, ExternalLink, HardDrive, Calendar, Maximize2 } from 'lucide-react';

// Static resume — served from /public/resume.pdf
const RESUME_URL = '/resume.pdf';
const RESUME_NAME = 'JHON_CHRISTOPHER_PARAGAS.pdf';
const RESUME_SIZE = 414045; // bytes

export default function ResumeModal({ isOpen, onClose }) {
  const [isLoading, setIsLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setIframeError(false);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 font-sans">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full max-w-3xl bg-[#0D0F17] border border-emerald-500/25 rounded-2xl shadow-2xl shadow-emerald-950/60 z-10 flex flex-col overflow-hidden"
          style={{ maxHeight: '90vh' }}
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/8 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">Curriculum Vitae</h3>
                <p className="text-[11px] text-slate-400 font-mono">{RESUME_NAME}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Open full tab */}
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noreferrer"
                title="Open in new tab"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </a>

              {/* Download */}
              <a
                href={RESUME_URL}
                download={RESUME_NAME}
                title="Download PDF"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/30"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </a>

              {/* Close */}
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Meta bar ── */}
          <div className="flex items-center gap-4 px-5 py-2.5 bg-[#0a0c14] border-b border-white/5 text-[11px] font-mono text-slate-400 flex-shrink-0">
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-3 h-3 text-slate-500" />
              {formatFileSize(RESUME_SIZE)}
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-slate-500" />
              Updated Nov 2026
            </span>
            <span className="ml-auto flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active
            </span>
          </div>

          {/* ── PDF Preview ── */}
          <div className="relative flex-1 bg-[#080a10] min-h-0" style={{ minHeight: '480px' }}>
            {/* Loading shimmer */}
            {isLoading && !iframeError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 bg-[#080a10]">
                <div className="w-10 h-10 rounded-full border-2 border-emerald-500/30 border-t-emerald-400 animate-spin" />
                <p className="text-xs text-slate-400">Loading preview…</p>
              </div>
            )}

            {!iframeError ? (
              <iframe
                key={RESUME_URL}
                src={RESUME_URL}
                title="Resume Preview"
                className="w-full h-full border-0"
                style={{ minHeight: '480px' }}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setIframeError(true);
                }}
              />
            ) : (
              /* Fallback */
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <FileText className="w-10 h-10" />
                </div>
                <div className="text-center">
                  <h4 className="text-white font-bold mb-1">Preview Unavailable</h4>
                  <p className="text-xs text-slate-400 max-w-xs">
                    Your browser blocked the inline preview. Use the buttons below.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={RESUME_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm border border-white/10 hover:border-emerald-500/30 transition-all"
                  >
                    <ExternalLink className="w-4 h-4 text-emerald-400" />
                    Open in New Tab
                  </a>
                  <a
                    href={RESUME_URL}
                    download={RESUME_NAME}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-emerald-500/25"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* ── Footer ── */}
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-white/8 bg-[#0a0c14] flex-shrink-0">
            <p className="text-[11px] text-slate-500">Jhon Christopher Paragas · Portfolio Resume</p>
            <div className="flex items-center gap-2">
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs border border-white/10 hover:border-emerald-500/30 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                Open Tab
              </a>
              <a
                href={RESUME_URL}
                download={RESUME_NAME}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/30"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
