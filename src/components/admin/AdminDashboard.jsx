import React, { useState, useEffect } from 'react';
import {
  User,
  FileText,
  FolderKanban,
  Cpu,
  BadgeCheck,
  Trophy,
  Mail,
  LogOut,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Save,
  RotateCcw,
  Star,
  CheckCircle2,
  X,
  ShieldCheck,
  MailOpen,
  Database,
} from 'lucide-react';
import {
  getPortfolioState,
  fetchPortfolioFromServer,
  checkServerHealth,
  saveProfile,
  saveAbout,
  saveSkills,
  upsertProject,
  deleteProject,
  upsertCertificate,
  deleteCertificate,
  upsertAward,
  deleteAward,
  fetchAdminMessages,
  toggleMessageRead,
  deleteMessage,
  resetAllPortfolioData,
  logoutAdmin,
} from '../../utils/portfolioStore';

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'certificates', label: 'Certificates', icon: BadgeCheck },
  { id: 'awards', label: 'Awards', icon: Trophy },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'about', label: 'About', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export default function AdminDashboard({ onBackToSite, onLogout }) {
  const [state, setState] = useState(() => getPortfolioState());
  const [activeTab, setActiveTab] = useState('projects');
  const [toast, setToast] = useState('');
  const [dbStatus, setDbStatus] = useState('checking');

  // Form states for Profile & About
  const [profileForm, setProfileForm] = useState(state.profile);
  const [coreStackText, setCoreStackText] = useState((state.profile.coreStack || []).join(', '));
  const [aboutForm, setAboutForm] = useState(state.about);

  // Modals / Inline Editors
  const [editingProject, setEditingProject] = useState(null);
  const [editingCert, setEditingCert] = useState(null);
  const [editingAward, setEditingAward] = useState(null);
  const [newSkill, setNewSkill] = useState({ category: state.skills[0]?.category || 'Frontend', name: '', level: 'Proficient', description: '' });

  useEffect(() => {
    checkServerHealth().then((h) => {
      setDbStatus(h?.database === 'neon-postgresql' ? 'connected' : 'offline');
    });
    fetchPortfolioFromServer().then((res) => {
      if (res?.data) {
        setState((prev) => ({ ...res.data, messages: prev.messages }));
        setProfileForm(res.data.profile);
        setCoreStackText((res.data.profile.coreStack || []).join(', '));
        setAboutForm(res.data.about);
      }
    });
    fetchAdminMessages().then((msgs) => {
      setState((prev) => ({ ...prev, messages: msgs }));
    });
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const refreshLocal = () => {
    const fresh = getPortfolioState();
    setState(fresh);
    setProfileForm(fresh.profile);
    setCoreStackText((fresh.profile.coreStack || []).join(', '));
    setAboutForm(fresh.about);
  };

  const unreadCount = state.messages.filter((m) => !m.read).length;

  // ── Profile Save ──
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = {
      ...profileForm,
      coreStack: coreStackText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    await saveProfile(updated);
    refreshLocal();
    showToast('Profile settings saved');
  };

  // ── About Save ──
  const handleSaveAbout = async (e) => {
    e.preventDefault();
    await saveAbout(aboutForm);
    refreshLocal();
    showToast('About section saved');
  };

  // ── Projects CRUD ──
  const openNewProject = () => {
    setEditingProject({
      id: '',
      title: '',
      subtitle: '',
      category: 'Full-Stack Application',
      featured: false,
      tagline: '',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop',
      technologiesText: 'React, Node.js, Tailwind CSS',
      githubUrl: '',
      liveUrl: '',
      shortDescription: '',
      overview: '',
      problem: '',
      solution: '',
      role: 'Full-Stack Developer',
      roleDetails: '',
      keyFeaturesText: '',
    });
  };

  const openEditProject = (proj) => {
    setEditingProject({
      ...proj,
      technologiesText: (proj.technologies || []).join(', '),
      keyFeaturesText: (proj.keyFeatures || []).join('\n'),
    });
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingProject.id && state.projects.some((p) => p.id === editingProject.id));
    const clean = {
      id: editingProject.id || `proj-${Date.now()}`,
      title: editingProject.title.trim(),
      subtitle: editingProject.subtitle.trim(),
      category: editingProject.category.trim() || 'Web Application',
      featured: Boolean(editingProject.featured),
      tagline: editingProject.tagline.trim(),
      image: editingProject.image.trim() || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop',
      technologies: editingProject.technologiesText.split(',').map((t) => t.trim()).filter(Boolean),
      githubUrl: editingProject.githubUrl.trim(),
      liveUrl: editingProject.liveUrl.trim(),
      shortDescription: editingProject.shortDescription.trim(),
      overview: editingProject.overview.trim(),
      problem: editingProject.problem.trim(),
      solution: editingProject.solution.trim(),
      role: editingProject.role.trim(),
      roleDetails: editingProject.roleDetails.trim(),
      keyFeatures: editingProject.keyFeaturesText.split('\n').map((f) => f.trim()).filter(Boolean),
      createdAt: editingProject.createdAt || new Date().toISOString(),
    };

    await upsertProject(clean, isEdit);
    setEditingProject(null);
    refreshLocal();
    showToast(isEdit ? 'Project updated' : 'Project added');
  };

  const handleDeleteProject = async (id) => {
    await deleteProject(id);
    refreshLocal();
    showToast('Project deleted');
  };

  // ── Certificates CRUD ──
  const handleSaveCert = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingCert.id && state.certificates.some((c) => c.id === editingCert.id));
    const clean = {
      ...editingCert,
      id: editingCert.id || `cert-${Date.now()}`,
    };
    await upsertCertificate(clean, isEdit);
    setEditingCert(null);
    refreshLocal();
    showToast(isEdit ? 'Certificate updated' : 'Certificate added');
  };

  const handleDeleteCert = async (id) => {
    await deleteCertificate(id);
    refreshLocal();
    showToast('Certificate deleted');
  };

  // ── Awards CRUD ──
  const handleSaveAward = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingAward.id && state.awards.some((a) => a.id === editingAward.id));
    const clean = {
      ...editingAward,
      id: editingAward.id || `award-${Date.now()}`,
    };
    await upsertAward(clean, isEdit);
    setEditingAward(null);
    refreshLocal();
    showToast(isEdit ? 'Award updated' : 'Award added');
  };

  const handleDeleteAward = async (id) => {
    await deleteAward(id);
    refreshLocal();
    showToast('Award deleted');
  };

  // ── Skills CRUD ──
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    const catName = newSkill.category.trim() || 'General';
    const existingCatIdx = state.skills.findIndex((g) => g.category.toLowerCase() === catName.toLowerCase());
    const skillObj = {
      name: newSkill.name.trim(),
      level: newSkill.level,
      icon: 'Code2',
      description: newSkill.description.trim() || 'Added via Admin Dashboard.',
      accent: 'emerald',
    };

    let nextSkills;
    if (existingCatIdx !== -1) {
      nextSkills = state.skills.map((g, idx) =>
        idx === existingCatIdx ? { ...g, skills: [...g.skills, skillObj] } : g
      );
    } else {
      nextSkills = [
        ...state.skills,
        { category: catName, description: `${catName} tools and technologies.`, skills: [skillObj] },
      ];
    }

    await saveSkills(nextSkills);
    setNewSkill({ ...newSkill, name: '', description: '' });
    refreshLocal();
    showToast('Skill added');
  };

  const handleDeleteSkill = async (catName, skillName) => {
    const nextSkills = state.skills
      .map((g) =>
        g.category === catName
          ? { ...g, skills: g.skills.filter((s) => s.name !== skillName) }
          : g
      )
      .filter((g) => g.skills.length > 0);
    await saveSkills(nextSkills);
    refreshLocal();
    showToast('Skill removed');
  };

  // ── Messages CRUD ──
  const handleToggleRead = async (id) => {
    const target = state.messages.find((m) => m.id === id);
    await toggleMessageRead(id, !(target?.read));
    refreshLocal();
  };

  const handleDeleteMessage = async (id) => {
    await deleteMessage(id);
    refreshLocal();
    showToast('Message deleted');
  };

  const handleResetDefaults = async () => {
    if (window.confirm('Reset Profile, About, Projects, Skills, Certificates, and Awards to default values?')) {
      await resetAllPortfolioData();
      refreshLocal();
      showToast('Portfolio data reset to defaults');
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-[#090A0F] text-slate-200 font-sans">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-2xl">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#0D0F17]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-white tracking-tight">Portfolio Admin Panel</h1>
              <p className="text-[11px] font-mono text-slate-400">/admin · Content & Inbox Manager</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono border ${
                dbStatus === 'connected'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
              title="Database connection status"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{dbStatus === 'connected' ? 'Neon PostgreSQL' : 'Local Fallback (No DB)'}</span>
            </span>

            <button
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10 transition-colors"
              title="Reset to initial defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </button>

            <button
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Portfolio</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                    : 'bg-[#10141F] text-slate-300 hover:text-white border border-white/10 hover:border-emerald-500/30'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </span>

                {tab.id === 'messages' && unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                      active ? 'bg-slate-950 text-emerald-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Active Panel Content */}
        <main className="lg:col-span-9 space-y-6">
          {/* ── PROJECTS TAB ── */}
          {activeTab === 'projects' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Projects ({state.projects.length})</h2>
                  <p className="text-xs text-slate-400">Add, edit, feature, or remove portfolio projects.</p>
                </div>
                <button
                  onClick={openNewProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl bg-[#10141F] border border-white/10 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] font-mono text-slate-300">
                          {p.category}
                        </span>
                        {p.featured && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 font-bold">
                            <Star className="w-3 h-3 fill-emerald-400" /> Featured
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white">{p.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{p.shortDescription || p.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                      <button
                        onClick={() => openEditProject(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 border border-white/10"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProject(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 border border-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── CERTIFICATES TAB ── */}
          {activeTab === 'certificates' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Certificates ({state.certificates.length})</h2>
                  <p className="text-xs text-slate-400">Manage technical certifications shown on your portfolio.</p>
                </div>
                <button
                  onClick={() =>
                    setEditingCert({ id: '', title: '', issuer: '', date: '2025', credentialUrl: '', description: '' })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Certificate
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.certificates.map((c) => (
                  <div key={c.id} className="p-5 rounded-2xl bg-[#10141F] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-emerald-400 mb-1">
                        <span>{c.issuer}</span>
                        <span className="text-slate-400">{c.date}</span>
                      </div>
                      <h3 className="text-base font-bold text-white mb-1">{c.title}</h3>
                      <p className="text-xs text-slate-400">{c.description}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                      <button
                        onClick={() => setEditingCert(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 border border-white/10"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCert(c.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 border border-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── AWARDS TAB ── */}
          {activeTab === 'awards' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Awards & Honors ({state.awards.length})</h2>
                  <p className="text-xs text-slate-400">Manage academic and professional recognitions.</p>
                </div>
                <button
                  onClick={() => setEditingAward({ id: '', title: '', organization: '', date: '2026', description: '' })}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Award
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.awards.map((a) => (
                  <div key={a.id} className="p-5 rounded-2xl bg-[#10141F] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-amber-400 mb-1">
                        <span>{a.organization}</span>
                        <span className="text-slate-400">{a.date}</span>
                      </div>
                      <h3 className="text-base font-bold text-white mb-1">{a.title}</h3>
                      <p className="text-xs text-slate-400">{a.description}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                      <button
                        onClick={() => setEditingAward(a)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 border border-white/10"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteAward(a.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 border border-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SKILLS TAB ── */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Skills Manager</h2>
                <p className="text-xs text-slate-400">Add or remove skills displayed in the Technical Arsenal marquee.</p>
              </div>

              <form onSubmit={handleAddSkill} className="p-5 rounded-2xl bg-[#10141F] border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Skill name (e.g. TypeScript)"
                  value={newSkill.name}
                  onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. Frontend)"
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={newSkill.level}
                  onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Advanced">Advanced</option>
                  <option value="Proficient">Proficient</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Skill
                </button>
              </form>

              <div className="space-y-4">
                {state.skills.map((group) => (
                  <div key={group.category} className="p-5 rounded-2xl bg-[#10141F] border border-white/10 space-y-3">
                    <h3 className="text-sm font-bold text-emerald-400 font-mono uppercase">{group.category}</h3>
                    <div className="flex flex-wrap gap-2">
                      {group.skills.map((s) => (
                        <span
                          key={s.name}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                        >
                          <span className="font-semibold">{s.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">({s.level})</span>
                          <button
                            onClick={() => handleDeleteSkill(group.category, s.name)}
                            className="text-slate-500 hover:text-rose-400 transition-colors"
                            title="Remove skill"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── ABOUT TAB ── */}
          {activeTab === 'about' && (
            <form onSubmit={handleSaveAbout} className="p-6 rounded-2xl bg-[#10141F] border border-white/10 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">About Section</h2>
                  <p className="text-xs text-slate-400">Update your bio paragraphs, quote, and stats.</p>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  <Save className="w-4 h-4" /> Save About
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Headline Prefix</label>
                  <input
                    type="text"
                    value={aboutForm.sectionHeadlinePrefix}
                    onChange={(e) => setAboutForm({ ...aboutForm, sectionHeadlinePrefix: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Headline Highlight</label>
                  <input
                    type="text"
                    value={aboutForm.sectionHeadlineHighlight}
                    onChange={(e) => setAboutForm({ ...aboutForm, sectionHeadlineHighlight: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Lead Paragraph</label>
                <textarea
                  rows={2}
                  value={aboutForm.leadParagraph}
                  onChange={(e) => setAboutForm({ ...aboutForm, leadParagraph: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Paragraph 2</label>
                <textarea
                  rows={3}
                  value={aboutForm.paragraph2}
                  onChange={(e) => setAboutForm({ ...aboutForm, paragraph2: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Paragraph 3</label>
                <textarea
                  rows={3}
                  value={aboutForm.paragraph3}
                  onChange={(e) => setAboutForm({ ...aboutForm, paragraph3: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Featured Quote</label>
                <textarea
                  rows={2}
                  value={aboutForm.quote}
                  onChange={(e) => setAboutForm({ ...aboutForm, quote: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>
            </form>
          )}

          {/* ── PROFILE TAB ── */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-[#10141F] border border-white/10 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Profile & Hero Settings</h2>
                  <p className="text-xs text-slate-400">Edit your name, role, location, contact email, and hero intro.</p>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  <Save className="w-4 h-4" /> Save Profile
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Brand / Short Name</label>
                  <input
                    type="text"
                    value={profileForm.shortName}
                    onChange={(e) => setProfileForm({ ...profileForm, shortName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Handle</label>
                  <input
                    type="text"
                    value={profileForm.handle}
                    onChange={(e) => setProfileForm({ ...profileForm, handle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Role / Title</label>
                  <input
                    type="text"
                    value={profileForm.role}
                    onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Availability Pill Text</label>
                <input
                  type="text"
                  value={profileForm.availabilityText}
                  onChange={(e) => setProfileForm({ ...profileForm, availabilityText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Hero Description</label>
                <textarea
                  rows={3}
                  value={profileForm.heroDescription}
                  onChange={(e) => setProfileForm({ ...profileForm, heroDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Core Stack (comma-separated)</label>
                <input
                  type="text"
                  value={coreStackText}
                  onChange={(e) => setCoreStackText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
                />
              </div>
            </form>
          )}

          {/* ── MESSAGES TAB ── */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">Messages Inbox ({state.messages.length})</h2>
                <p className="text-xs text-slate-400">Inquiries submitted from the portfolio Contact form appear here.</p>
              </div>

              {state.messages.length === 0 ? (
                <div className="p-12 rounded-2xl bg-[#10141F] border border-dashed border-white/15 text-center space-y-2">
                  <Mail className="w-8 h-8 text-slate-500 mx-auto" />
                  <h3 className="text-sm font-bold text-white">No Messages Yet</h3>
                  <p className="text-xs text-slate-400">Submissions from your portfolio contact form will show up here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {state.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-5 rounded-2xl border transition-all space-y-3 ${
                        m.read
                          ? 'bg-[#10141F]/60 border-white/10'
                          : 'bg-[#10141F] border-emerald-500/40 shadow-lg shadow-emerald-950/20'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{m.name}</span>
                            {!m.read && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase">
                                New
                              </span>
                            )}
                          </div>
                          <a href={`mailto:${m.email}`} className="text-xs font-mono text-emerald-400 hover:underline">
                            {m.email}
                          </a>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500">
                          {new Date(m.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{m.message}</p>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                        <a
                          href={`mailto:${m.email}?subject=Re: Portfolio Inquiry`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30"
                        >
                          Reply
                        </a>
                        <button
                          onClick={() => handleToggleRead(m.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10"
                        >
                          <MailOpen className="w-3.5 h-3.5" />
                          {m.read ? 'Mark Unread' : 'Mark Read'}
                        </button>
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── PROJECT EDITOR MODAL ── */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={handleSaveProject}
            className="w-full max-w-2xl bg-[#0D0F17] border border-emerald-500/30 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {editingProject.id ? 'Edit Project' : 'Add Project'}
              </h3>
              <button type="button" onClick={() => setEditingProject(null)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Project Title"
                value={editingProject.title}
                onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Category (e.g. Full-Stack Application)"
                value={editingProject.category}
                onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>

            <input
              type="text"
              placeholder="Subtitle"
              value={editingProject.subtitle}
              onChange={(e) => setEditingProject({ ...editingProject, subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <textarea
              rows={2}
              placeholder="Short description"
              value={editingProject.shortDescription}
              onChange={(e) => setEditingProject({ ...editingProject, shortDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <textarea
              rows={2}
              placeholder="Overview"
              value={editingProject.overview}
              onChange={(e) => setEditingProject({ ...editingProject, overview: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={2}
                placeholder="Problem"
                value={editingProject.problem}
                onChange={(e) => setEditingProject({ ...editingProject, problem: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <textarea
                rows={2}
                placeholder="Solution"
                value={editingProject.solution}
                onChange={(e) => setEditingProject({ ...editingProject, solution: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>

            <input
              type="text"
              placeholder="Technologies (comma-separated)"
              value={editingProject.technologiesText}
              onChange={(e) => setEditingProject({ ...editingProject, technologiesText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <textarea
              rows={3}
              placeholder="Key Features (one per line)"
              value={editingProject.keyFeaturesText}
              onChange={(e) => setEditingProject({ ...editingProject, keyFeaturesText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                placeholder="Live Demo URL"
                value={editingProject.liveUrl}
                onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <input
                type="url"
                placeholder="Image URL"
                value={editingProject.image}
                onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editingProject.featured}
                onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
              />
              <span>Mark as Flagship / Featured System</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── CERTIFICATE EDITOR MODAL ── */}
      {editingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleSaveCert} className="w-full max-w-lg bg-[#0D0F17] border border-emerald-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">{editingCert.id ? 'Edit Certificate' : 'Add Certificate'}</h3>
              <button type="button" onClick={() => setEditingCert(null)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Certificate Title"
              value={editingCert.title}
              onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Issuer (e.g. AWS)"
                value={editingCert.issuer}
                onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Year / Date"
                value={editingCert.date}
                onChange={(e) => setEditingCert({ ...editingCert, date: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <input
              type="url"
              placeholder="Credential URL (optional)"
              value={editingCert.credentialUrl}
              onChange={(e) => setEditingCert({ ...editingCert, credentialUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={editingCert.description}
              onChange={(e) => setEditingCert({ ...editingCert, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditingCert(null)} className="px-4 py-2 rounded-xl bg-white/5 text-xs font-semibold text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs">
                Save Certificate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── AWARD EDITOR MODAL ── */}
      {editingAward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleSaveAward} className="w-full max-w-lg bg-[#0D0F17] border border-emerald-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">{editingAward.id ? 'Edit Award' : 'Add Award'}</h3>
              <button type="button" onClick={() => setEditingAward(null)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Award Title"
              value={editingAward.title}
              onChange={(e) => setEditingAward({ ...editingAward, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Organization"
                value={editingAward.organization}
                onChange={(e) => setEditingAward({ ...editingAward, organization: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Year / Date"
                value={editingAward.date}
                onChange={(e) => setEditingAward({ ...editingAward, date: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Description"
              value={editingAward.description}
              onChange={(e) => setEditingAward({ ...editingAward, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-white/10 text-sm text-white"
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditingAward(null)} className="px-4 py-2 rounded-xl bg-white/5 text-xs font-semibold text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs">
                Save Award
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
