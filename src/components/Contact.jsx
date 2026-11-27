import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Github, Linkedin, Send, CheckCircle2, MessageSquare, MapPin, AlertCircle } from 'lucide-react';
import { PhilippinesFlagIcon } from './SvgIcons';
import { addMessage } from '../utils/portfolioStore';

export default function Contact({ profile }) {
  const contactEmail = profile?.email || 'topelparagas@gmail.com';
  const contactLocation = profile?.location || 'Poblacion, La Paz, Abra, Philippines';
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setLoading(true);
    setErrorMsg('');

    await addMessage({
      name: formData.name,
      email: formData.email,
      message: formData.message,
    });

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: 'c723e988-4311-431a-8dfe-52e0d801fd13',
          email_to: contactEmail,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject: `Portfolio Contact from ${formData.name}`,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitted(true);
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      setSubmitted(true);
      setFormData({ name: '', email: '', message: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative bg-white border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider">
              <MessageSquare className="w-3.5 h-3.5 text-zinc-900" />
              <span>Let's Connect</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
              Have an idea? <span className="text-gradient-accent">Let's build it.</span>
            </h2>

            <p className="text-zinc-600 text-base leading-relaxed">
              Whether it's a website, tourism platform, management system, or something completely new, I'm always interested in turning ideas into working software.
            </p>

            {/* Quick Contact Cards */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                <div className="p-3 rounded-lg bg-white text-zinc-900 border border-zinc-200">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-mono text-zinc-500 font-semibold uppercase">Direct Email</div>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-sm font-mono font-medium text-zinc-900 hover:underline"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                <div className="p-3 rounded-lg bg-white text-zinc-900 border border-zinc-200">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-mono text-zinc-500 font-semibold uppercase">Location</div>
                  <div className="text-sm font-medium text-zinc-900 flex items-center gap-2">
                    <span>{contactLocation}</span>
                    <PhilippinesFlagIcon className="w-4 h-3 rounded-[2px] flex-shrink-0" />
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="pt-4">
              <div className="text-xs font-mono text-zinc-500 mb-3 font-semibold uppercase">
                Connect Across Platforms
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="https://github.com/pengdev-works"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200 transition-all"
                  title="GitHub Profile"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200 transition-all"
                  title="LinkedIn Profile"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
                <a
                  href={`mailto:${contactEmail}`}
                  className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200 transition-all"
                  title="Send Direct Email"
                >
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="p-8 rounded-2xl bg-zinc-50 border border-zinc-200 shadow-sm relative">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-zinc-900 text-white flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-zinc-900">Message Sent!</h3>
                  <p className="text-sm text-zinc-600 max-w-md mx-auto">
                    Thank you for reaching out. Your message has been received and will be answered at{' '}
                    <span className="text-zinc-900 font-mono font-semibold">{contactEmail}</span> shortly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 px-4 py-2 rounded-lg bg-white hover:bg-zinc-100 text-xs font-mono text-zinc-700 border border-zinc-200 cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-mono font-semibold text-zinc-700 uppercase mb-2">
                      Your Name <span className="text-zinc-900">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Maria Santos"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-zinc-300 text-zinc-900 placeholder-zinc-400 text-sm focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-semibold text-zinc-700 uppercase mb-2">
                      Email Address <span className="text-zinc-900">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. maria@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-zinc-300 text-zinc-900 placeholder-zinc-400 text-sm focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-semibold text-zinc-700 uppercase mb-2">
                      Project Details or Message <span className="text-zinc-900">*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe your project idea, management system requirements, or inquiry..."
                      className="w-full px-4 py-3 rounded-xl bg-white border border-zinc-300 text-zinc-900 placeholder-zinc-400 text-sm focus:border-zinc-900 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-zinc-100 border border-zinc-300 text-zinc-800 text-xs font-mono">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm sm:text-base transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <span>Sending Message...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
