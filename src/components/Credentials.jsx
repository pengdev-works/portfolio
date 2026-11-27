import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Calendar,
  FileText,
  Trophy,
  X,
  Eye,
} from 'lucide-react';
import { renderPdfAsImages } from '../utils/pdfToImage';

function CredentialModal({ item, onClose }) {
  const [renderedImages, setRenderedImages] = useState([]);
  const [loadingPdf, setLoadingPdf] = useState(false);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  useEffect(() => {
    if (!item?.fileData) {
      setRenderedImages([]);
      return;
    }
    if (item.fileData.startsWith('data:image/')) {
      setRenderedImages([item.fileData]);
      return;
    }
    const isPdf =
      item.fileData.startsWith('data:application/pdf') ||
      (item.fileName || '').toLowerCase().endsWith('.pdf');
    if (isPdf) {
      let active = true;
      setLoadingPdf(true);
      renderPdfAsImages(item.fileData)
        .then((imgs) => {
          if (active) setRenderedImages(imgs);
        })
        .catch(() => {
          if (active) setRenderedImages([]);
        })
        .finally(() => {
          if (active) setLoadingPdf(false);
        });
      return () => {
        active = false;
      };
    }
    setRenderedImages([]);
  }, [item]);

  if (!item) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-zinc-950/75 backdrop-blur-sm"
        />

        {/* Image-Only Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative z-10 max-w-4xl w-full flex flex-col items-center justify-center max-h-[90vh]"
        >
          <button
            onClick={onClose}
            className="absolute -top-3 -right-3 z-20 p-2 rounded-full bg-white text-zinc-900 border border-zinc-200 shadow-lg hover:bg-zinc-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          {loadingPdf ? (
            <div className="w-full max-w-md p-10 rounded-2xl bg-white border border-zinc-200 flex flex-col items-center gap-3 shadow-2xl">
              <div className="w-8 h-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
              <p className="text-xs font-mono text-zinc-600">Rendering image…</p>
            </div>
          ) : renderedImages.length > 0 ? (
            <div className="w-full overflow-y-auto rounded-2xl space-y-3 max-h-[88vh]">
              {renderedImages.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`${item.title} page ${i + 1}`}
                  className="w-full max-h-[85vh] object-contain rounded-2xl bg-white shadow-2xl border border-zinc-200 mx-auto"
                />
              ))}
            </div>
          ) : (
            <div className="w-full max-w-md p-10 rounded-2xl bg-white border border-zinc-200 text-center space-y-2 shadow-2xl">
              <FileText className="w-8 h-8 text-zinc-400 mx-auto" />
              <p className="text-sm font-semibold text-zinc-900">No file uploaded yet</p>
              <p className="text-xs text-zinc-500">
                Upload an image or PDF in the Admin Dashboard to view it here.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default function Credentials({ certificates = [], awards = [] }) {
  const [selectedItem, setSelectedItem] = useState(null);

  if (certificates.length === 0 && awards.length === 0) return null;

  return (
    <section id="credentials" className="py-24 relative bg-zinc-50 border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4 shadow-2xs">
            <Award className="w-3.5 h-3.5 text-zinc-900" />
            <span>Credentials & Recognition</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            Certifications & <span className="text-gradient-accent">awards earned.</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-2xl">
            Click any certificate or award below to view it in full.
          </p>
        </div>

        <div className="space-y-14">
          {/* Certificates */}
          {certificates.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <BadgeCheck className="w-5 h-5 text-zinc-900" />
                <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Certifications</h3>
                <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono">
                  {certificates.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {certificates.map((cert, idx) => (
                  <motion.button
                    type="button"
                    key={cert.id || idx}
                    onClick={() => setSelectedItem({ ...cert, _type: 'certificate' })}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -3 }}
                    className="text-left w-full p-6 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-400 hover:shadow-md transition-all group flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-3 w-full">
                      <div className="flex items-start justify-between gap-3">
                        <div className="p-2.5 rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                          <BadgeCheck className="w-5 h-5" />
                        </div>
                        {cert.date && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-mono text-zinc-600">
                            <Calendar className="w-3 h-3 text-zinc-700" />
                            <span>{cert.date}</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-zinc-900">{cert.title}</h4>
                        <p className="text-xs font-mono text-zinc-500 mt-0.5">{cert.issuer}</p>
                      </div>

                      {cert.description && (
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                          {cert.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-zinc-200 w-full flex items-center justify-between text-xs font-mono text-zinc-600 group-hover:text-zinc-900">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Certificate</span>
                      </span>
                      {cert.fileName && (
                        <span className="text-[11px] text-zinc-400 truncate max-w-[160px]">
                          {cert.fileName}
                        </span>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Awards */}
          {awards.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <Trophy className="w-5 h-5 text-zinc-900" />
                <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Awards & Honors</h3>
                <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-mono">
                  {awards.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {awards.map((award, idx) => (
                  <motion.button
                    type="button"
                    key={award.id || idx}
                    onClick={() => setSelectedItem({ ...award, _type: 'award' })}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -3 }}
                    className="text-left w-full p-6 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-400 hover:shadow-md transition-all group flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-3 w-full">
                      <div className="flex items-start justify-between gap-3">
                        <div className="p-2.5 rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                          <Trophy className="w-5 h-5" />
                        </div>
                        {award.date && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-mono text-zinc-600">
                            <Calendar className="w-3 h-3 text-zinc-700" />
                            <span>{award.date}</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-zinc-900">{award.title}</h4>
                        <p className="text-xs font-mono text-zinc-500 mt-0.5">{award.organization}</p>
                      </div>

                      {award.description && (
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                          {award.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-zinc-200 w-full flex items-center justify-between text-xs font-mono text-zinc-600 group-hover:text-zinc-900">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Award</span>
                      </span>
                      {award.fileName && (
                        <span className="text-[11px] text-zinc-400 truncate max-w-[160px]">
                          {award.fileName}
                        </span>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Preview Modal */}
      {selectedItem && (
        <CredentialModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </section>
  );
}
