import React from 'react';
import { motion } from 'framer-motion';
import { Award, BadgeCheck, Calendar, ExternalLink, Trophy } from 'lucide-react';

export default function Credentials({ certificates = [], awards = [] }) {
  if (certificates.length === 0 && awards.length === 0) return null;

  return (
    <section id="credentials" className="py-24 relative bg-[#090A0F] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Award className="w-3.5 h-3.5" />
            <span>Credentials & Recognition</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4">
            Certifications & <span className="text-gradient-emerald">awards earned.</span>
          </h2>
          <p className="text-slate-400 text-base max-w-2xl">
            Verified technical certifications and academic recognitions in cloud infrastructure and software engineering.
          </p>
        </div>

        <div className="space-y-14">
          {/* Certificates Grid */}
          {certificates.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <BadgeCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white tracking-tight">Certifications</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                  {certificates.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {certificates.map((cert, idx) => (
                  <motion.div
                    key={cert.id || idx}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    className="p-6 rounded-2xl bg-[#10141F] border border-white/10 hover:border-emerald-500/30 transition-all group flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all">
                          <BadgeCheck className="w-5 h-5" />
                        </div>
                        {cert.date && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-400">
                            <Calendar className="w-3 h-3 text-emerald-400" />
                            <span>{cert.date}</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {cert.title}
                        </h4>
                        <p className="text-xs font-mono text-emerald-400 mt-0.5">{cert.issuer}</p>
                      </div>

                      {cert.description && (
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {cert.description}
                        </p>
                      )}
                    </div>

                    {cert.credentialUrl && (
                      <div className="pt-3 border-t border-white/10">
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          <span>Verify Credential</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Awards Grid */}
          {awards.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white tracking-tight">Awards & Honors</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
                  {awards.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {awards.map((award, idx) => (
                  <motion.div
                    key={award.id || idx}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    className="p-6 rounded-2xl bg-[#10141F] border border-white/10 hover:border-amber-500/30 transition-all group space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all">
                        <Trophy className="w-5 h-5" />
                      </div>
                      {award.date && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-400">
                          <Calendar className="w-3 h-3 text-amber-400" />
                          <span>{award.date}</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                        {award.title}
                      </h4>
                      <p className="text-xs font-mono text-amber-400 mt-0.5">{award.organization}</p>
                    </div>

                    {award.description && (
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {award.description}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
