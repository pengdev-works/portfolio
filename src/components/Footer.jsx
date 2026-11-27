import React from 'react';
import { ArrowUp, Github, Mail } from 'lucide-react';
import profileImg from '../assets/images/profile.jpg';
import { PhilippinesFlagIcon } from './SvgIcons';

export default function Footer({ profile, onOpenResume }) {
  const fullName = profile?.fullName || 'Jhon Christopher Paragas';
  const handle = profile?.handle || '(pengzzz)';
  const location = profile?.location || 'La Paz, Abra, Philippines';
  const email = profile?.email || 'topelparagas@gmail.com';

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="py-12 bg-zinc-50 border-t border-zinc-200 text-zinc-600 text-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Logo & Info */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-300">
              <img
                src={profileImg}
                alt={fullName}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-base font-bold text-zinc-900 tracking-tight">
                {fullName} <span className="text-zinc-500 font-mono text-sm">{handle}</span>
              </span>
              <p className="text-xs text-zinc-500 font-mono flex items-center gap-1.5">
                <span>Full-Stack Developer · {location}</span>
                <PhilippinesFlagIcon className="w-3.5 h-2.5 rounded-[2px] flex-shrink-0" />
              </p>
            </div>
          </div>

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-zinc-600">
            <a href="#home" className="hover:text-zinc-900 transition-colors">Home</a>
            <span className="text-zinc-300">•</span>
            <a href="#about" className="hover:text-zinc-900 transition-colors">About</a>
            <span className="text-zinc-300">•</span>
            <button onClick={onOpenResume} className="hover:text-zinc-900 transition-colors cursor-pointer">
              Resume
            </button>
            <span className="text-zinc-300">•</span>
            <a href="#projects" className="hover:text-zinc-900 transition-colors">Projects</a>
            <span className="text-zinc-300">•</span>
            <a href="#skills" className="hover:text-zinc-900 transition-colors">Skills</a>
            <span className="text-zinc-300">•</span>
            <a href="#journey" className="hover:text-zinc-900 transition-colors">Journey</a>
            <span className="text-zinc-300">•</span>
            <a href="#contact" className="hover:text-zinc-900 transition-colors">Contact</a>
          </div>

          {/* Socials & Top */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/pengdev-works"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-lg bg-white hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200 transition-colors"
              title="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${email}`}
              className="p-2 rounded-lg bg-white hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200 transition-colors"
              title="Send Email"
            >
              <Mail className="w-4 h-4" />
            </a>

            <button
              onClick={scrollToTop}
              className="p-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white transition-all flex items-center gap-1 text-xs font-mono cursor-pointer"
              title="Scroll back to top"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 pt-6 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 font-mono gap-3">
          <p>© {new Date().getFullYear()} {fullName}. All rights reserved.</p>
          <p>Built with React, Vite & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
