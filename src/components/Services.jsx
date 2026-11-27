import React from 'react';
import { motion } from 'framer-motion';
import { servicesData } from '../data/services';
import { Globe, LayoutDashboard, Layers, Palette, Wrench, Check } from 'lucide-react';

const iconMap = { Globe, LayoutDashboard, Layers, Palette };

export default function Services() {
  return (
    <section id="services" className="py-24 relative bg-white border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Wrench className="w-3.5 h-3.5 text-zinc-900" />
            <span>Development Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            What I Can <span className="text-gradient-accent">Build.</span>
          </h2>
          <p className="text-zinc-600 text-base max-w-xl">
            Practical digital services tailored for startups, academic departments, local organizations, and business operations.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {servicesData.map((service, idx) => {
            const IconComponent = iconMap[service.icon] || Layers;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -3 }}
                className="p-8 rounded-2xl bg-zinc-50 border border-zinc-200 hover:border-zinc-400 hover:bg-white hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3.5 rounded-xl bg-white text-zinc-800 border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-2xl font-black font-mono text-zinc-300 group-hover:text-zinc-500 transition-colors">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-zinc-900 mb-3">{service.title}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-6">{service.description}</p>
                </div>

                <div className="pt-4 border-t border-zinc-200 space-y-2">
                  {service.highlights.map((h, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2 text-xs font-mono text-zinc-700">
                      <Check className="w-3.5 h-3.5 text-zinc-900 flex-shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
