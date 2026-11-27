import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Download, ExternalLink, HardDrive, Calendar, Maximize2 } from 'lucide-react';
import { renderPdfAsImages } from '../utils/pdfToImage';

const RESUME_URL = '/resume.pdf';
const RESUME_NAME = 'JHON_CHRISTOPHER_PARAGAS.pdf';
const RESUME_SIZE = 414045;

export default function ResumeModal({ isOpen, onClose }) {
  const [isLoading, setIsLoading] = useState(true);
  const [pages, setPages] = useState([]);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setRenderError(false);

    let active = true;
    renderPdfAsImages(RESUME_URL)
      .then((imgs) => {
        if (active) setPages(imgs);
      })
      .catch((err) => {
        console.error('Resume PDF render error:', err);
        if (active) setRenderError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      active = false;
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
          className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="relative w-full max-w-3xl bg-white border border-zinc-200 rounded-2xl shadow-2xl z-10 flex flex-col overflow-hidden"
          style={{ maxHeight: '90vh' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-zinc-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-900">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900 leading-tight">Curriculum Vitae</h3>
                <p className="text-[11px] text-zinc-500 font-mono">{RESUME_NAME}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noreferrer"
                title="Open PDF in new tab"
                className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 hover:text-zinc-900 border border-zinc-200 transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </a>

              <a
                href={RESUME_URL}
                download={RESUME_NAME}
                title="Download PDF"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download PDF</span>
              </a>

              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 hover:text-zinc-900 border border-zinc-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Meta Bar */}
          <div className="flex items-center gap-4 px-5 py-2.5 bg-zinc-50 border-b border-zinc-200 text-[11px] font-mono text-zinc-500 flex-shrink-0">
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-3 h-3 text-zinc-500" />
              {formatFileSize(RESUME_SIZE)}
            </span>
            <span className="text-zinc-300">•</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-zinc-500" />
              Updated Nov 2026
            </span>
            <span className="ml-auto flex items-center gap-1.5 text-zinc-700 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
              PDF
            </span>
          </div>

          {/* Rendered PDF Picture Preview */}
          <div className="relative flex-1 bg-zinc-100 overflow-y-auto p-4 sm:p-6 min-h-0">
            {isLoading && (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <div className="w-9 h-9 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                <p className="text-xs text-zinc-500 font-mono">Loading resume…</p>
              </div>
            )}

            {!isLoading && !renderError && pages.length > 0 && (
              <div className="space-y-4">
                {pages.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Resume page ${idx + 1}`}
                    className="w-full rounded-xl shadow-md border border-zinc-200 bg-white"
                  />
                ))}
              </div>
            )}

            {!isLoading && (renderError || pages.length === 0) && (
              <iframe
                src={RESUME_URL}
                title="Resume Preview"
                className="w-full rounded-xl border border-zinc-200 bg-white"
                style={{ minHeight: '520px' }}
              />
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
