import React, { useState } from 'react';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';
import { FolderKanban } from 'lucide-react';
import { projectsData } from '../data/projects';

export default function Projects({ projects: propProjects }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const projects = propProjects || projectsData;

  return (
    <section id="projects" className="py-24 relative bg-white border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <FolderKanban className="w-3.5 h-3.5 text-zinc-900" />
            <span>Featured Engineering Work</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight mb-4">
            Real systems built for <span className="text-gradient-accent">real utility.</span>
          </h2>

          <p className="text-zinc-600 text-base max-w-2xl">
            From province-wide tourism ecosystems to automated institutional resource scheduling platforms.
          </p>
        </div>

        {/* Project Cards Grid */}
        {projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                onSelect={(proj) => setSelectedProject(proj)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
