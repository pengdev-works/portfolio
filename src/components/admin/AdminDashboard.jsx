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
  CheckCircle2,
  X,
  MailOpen,
  Database,
  Upload,
  Sun,
  Moon,
} from 'lucide-react';
import profileImg from '../../assets/images/profile.jpg';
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
  logoutAdmin,
} from '../../utils/portfolioStore';
import { readUploadedFile } from '../../utils/fileUpload';

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'certificates', label: 'Certificates', icon: BadgeCheck },
  { id: 'awards', label: 'Awards', icon: Trophy },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'about', label: 'About', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export default function AdminDashboard({
  theme,
  toggleTheme,
  initialNotice = '',
  onClearNotice,
  onBackToSite,
  onLogout,
}) {
  const [state, setState] = useState(() => getPortfolioState());
  const [activeTab, setActiveTab] = useState('projects');
  const [toast, setToast] = useState(initialNotice);
  const [dbStatus, setDbStatus] = useState('checking');

  useEffect(() => {
    if (!initialNotice) return;
    setToast(initialNotice);
    const timer = setTimeout(() => {
      setToast('');
      onClearNotice?.();
    }, 3200);
    return () => clearTimeout(timer);
  }, [initialNotice, onClearNotice]);

  const [profileForm, setProfileForm] = useState(state.profile);
  const [coreStackText, setCoreStackText] = useState((state.profile.coreStack || []).join(', '));
  const [aboutForm, setAboutForm] = useState(state.about);

  const [editingProject, setEditingProject] = useState(null);
  const [editingCert, setEditingCert] = useState(null);
  const [editingAward, setEditingAward] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);
  const [newSkill, setNewSkill] = useState({
    category: state.skills[0]?.category || 'Frontend',
    name: '',
    level: 'Proficient',
    description: '',
  });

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
  const totalSkillsCount = state.skills.reduce((acc, g) => acc + (g.skills?.length || 0), 0);

  const tabCounts = {
    projects: state.projects.length,
    certificates: state.certificates.length,
    awards: state.awards.length,
    skills: totalSkillsCount,
    messages: unreadCount > 0 ? unreadCount : state.messages.length,
  };

  const handleFileSelect = async (e, onLoaded) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await readUploadedFile(file);
      onLoaded(result);
    } catch (err) {
      showToast(err.message || 'File upload failed');
    }
    e.target.value = '';
  };

  // ── Profile & About ──
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = {
      ...profileForm,
      coreStack: coreStackText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    const res = await saveProfile(updated);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Profile settings saved');
  };

  const handleSaveAbout = async (e) => {
    e.preventDefault();
    const res = await saveAbout(aboutForm);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'About section saved');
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

    const res = await upsertProject(clean, isEdit);
    if (res?.ok === false) {
      showToast(res.error);
      return;
    }
    setEditingProject(null);
    refreshLocal();
    showToast(isEdit ? 'Project updated' : 'Project added');
  };

  const handleDeleteProject = async (id) => {
    const res = await deleteProject(id);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Project deleted');
  };

  // ── Certificates CRUD ──
  const handleSaveCert = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingCert.id && state.certificates.some((c) => c.id === editingCert.id));
    const clean = {
      ...editingCert,
      id: editingCert.id || `cert-${Date.now()}`,
      fileData: editingCert.fileData || '',
      fileName: editingCert.fileName || '',
    };
    const res = await upsertCertificate(clean, isEdit);
    if (res?.ok === false) {
      showToast(res.error);
      return;
    }
    setEditingCert(null);
    refreshLocal();
    showToast(isEdit ? 'Certificate updated' : 'Certificate added');
  };

  const handleDeleteCert = async (id) => {
    const res = await deleteCertificate(id);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Certificate deleted');
  };

  // ── Awards CRUD ──
  const handleSaveAward = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingAward.id && state.awards.some((a) => a.id === editingAward.id));
    const clean = {
      ...editingAward,
      id: editingAward.id || `award-${Date.now()}`,
      fileData: editingAward.fileData || '',
      fileName: editingAward.fileName || '',
    };
    const res = await upsertAward(clean, isEdit);
    if (res?.ok === false) {
      showToast(res.error);
      return;
    }
    setEditingAward(null);
    refreshLocal();
    showToast(isEdit ? 'Award updated' : 'Award added');
  };

  const handleDeleteAward = async (id) => {
    const res = await deleteAward(id);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Award deleted');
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
      accent: 'zinc',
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

    const res = await saveSkills(nextSkills);
    setNewSkill({ ...newSkill, name: '', description: '' });
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Skill added');
  };

  const handleDeleteSkill = async (catName, skillName) => {
    const nextSkills = state.skills
      .map((g) =>
        g.category === catName
          ? { ...g, skills: g.skills.filter((s) => s.name !== skillName) }
          : g
      )
      .filter((g) => g.skills.length > 0);
    const res = await saveSkills(nextSkills);
    refreshLocal();
    showToast(res?.ok === false ? res.error : 'Skill removed');
  };

  const handleSaveEditedSkill = async (e) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name.trim()) return;

    const { originalCategory, originalName, category, name, level, description } = editingSkill;
    const targetCategory = category.trim() || 'General';
    const updatedObj = {
      name: name.trim(),
      level,
      icon: 'Code2',
      description: description.trim() || 'Updated via Admin Dashboard.',
      accent: 'zinc',
    };

    // Remove from original category first
    let nextSkills = state.skills
      .map((g) =>
        g.category === originalCategory
          ? { ...g, skills: g.skills.filter((s) => s.name !== originalName) }
          : g
      )
      .filter((g) => g.skills.length > 0);

    // Insert into target category
    const catIdx = nextSkills.findIndex((g) => g.category.toLowerCase() === targetCategory.toLowerCase());
    if (catIdx !== -1) {
      nextSkills = nextSkills.map((g, idx) =>
        idx === catIdx ? { ...g, skills: [...g.skills, updatedObj] } : g
      );
    } else {
      nextSkills = [
        ...nextSkills,
        { category: targetCategory, description: `${targetCategory} tools and technologies.`, skills: [updatedObj] },
      ];
    }

    const res = await saveSkills(nextSkills);
    if (res?.ok === false) {
      showToast(res.error);
      return;
    }
    setEditingSkill(null);
    refreshLocal();
    showToast('Skill updated');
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

  const handleLogout = () => {
    logoutAdmin();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 text-white font-semibold text-xs shadow-xl">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-300 flex-shrink-0">
              <img
                src={profileImg}
                alt="Jhon Christopher Paragas"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-zinc-900 tracking-tight leading-tight">
                {state.profile?.fullName || 'Jhon Christopher Paragas'}
              </h1>
              <p className="text-[11px] font-mono text-zinc-500">
                Admin Workspace · {state.profile?.handle || '@pengzzz'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono bg-zinc-100 border border-zinc-200 text-zinc-700"
              title="Database connection status"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{dbStatus === 'connected' ? 'Neon PostgreSQL' : 'Local Fallback (No DB)'}</span>
            </span>

            {toggleTheme && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200 transition-colors cursor-pointer"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Site</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold border border-zinc-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top KPI Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { id: 'projects', label: 'Projects', count: state.projects.length, icon: FolderKanban },
            { id: 'certificates', label: 'Certificates', count: state.certificates.length, icon: BadgeCheck },
            { id: 'awards', label: 'Awards', count: state.awards.length, icon: Trophy },
            { id: 'skills', label: 'Skills', count: totalSkillsCount, icon: Cpu },
            { id: 'messages', label: 'Messages', count: state.messages.length, sub: unreadCount ? `${unreadCount} unread` : 'Inbox', icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            const selected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  selected
                    ? 'bg-white border-zinc-900 shadow-sm'
                    : 'bg-white border-zinc-200 hover:border-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-zinc-500 uppercase">{item.label}</span>
                  <Icon className="w-4 h-4 text-zinc-700" />
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold font-mono text-zinc-900">{item.count}</span>
                  {item.sub && <span className="text-[11px] font-mono text-zinc-500">{item.sub}</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const badge = tabCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'bg-white text-zinc-700 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </span>

                  {badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                        active ? 'bg-white text-zinc-900' : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Active Panel */}
          <main className="lg:col-span-9 space-y-6">
            {/* ── PROJECTS TAB ── */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">Projects ({state.projects.length})</h2>
                    <p className="text-xs text-zinc-500">Add, edit, or remove portfolio projects and cover images.</p>
                  </div>
                  <button
                    onClick={openNewProject}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                {state.projects.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center space-y-2">
                    <FolderKanban className="w-8 h-8 text-zinc-400 mx-auto" />
                    <h3 className="text-sm font-bold text-zinc-900">No Projects Yet</h3>
                    <p className="text-xs text-zinc-500">Click "Add Project" to create your first system showcase.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.projects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-2xl bg-white border border-zinc-200 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-36 bg-zinc-100 border-b border-zinc-200 overflow-hidden">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop';
                              }}
                            />
                          </div>
                          <div className="p-5 space-y-2">
                            <h3 className="text-base font-bold text-zinc-900">{p.title}</h3>
                            <p className="text-xs text-zinc-500 line-clamp-2">{p.shortDescription || p.subtitle}</p>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {(p.technologies || []).slice(0, 4).map((t, i) => (
                                <span key={i} className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[10px] font-mono text-zinc-700">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="px-5 py-3 bg-zinc-50 border-t border-zinc-200 flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditProject(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 border border-zinc-200 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProject(p.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-600 border border-zinc-200 cursor-pointer"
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

            {/* ── CERTIFICATES TAB ── */}
            {activeTab === 'certificates' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">Certificates ({state.certificates.length})</h2>
                    <p className="text-xs text-zinc-500">Manage technical certifications and uploaded certificate files.</p>
                  </div>
                  <button
                    onClick={() =>
                      setEditingCert({ id: '', title: '', issuer: '', date: '2025', credentialUrl: '', fileData: '', fileName: '', description: '' })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Certificate
                  </button>
                </div>

                {state.certificates.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center space-y-2">
                    <BadgeCheck className="w-8 h-8 text-zinc-400 mx-auto" />
                    <h3 className="text-sm font-bold text-zinc-900">No Certificates Yet</h3>
                    <p className="text-xs text-zinc-500">Click "Add Certificate" to upload your first credential.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.certificates.map((c) => (
                      <div key={c.id} className="p-5 rounded-2xl bg-white border border-zinc-200 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                            <span>{c.issuer}</span>
                            <span>{c.date}</span>
                          </div>
                          <h3 className="text-base font-bold text-zinc-900">{c.title}</h3>
                          <p className="text-xs text-zinc-600">{c.description}</p>
                          {c.fileName && (
                            <span className="inline-block px-2.5 py-1 rounded bg-zinc-100 border border-zinc-200 text-[11px] font-mono text-zinc-700">
                              File: {c.fileName}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                          <button
                            onClick={() => setEditingCert(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 border border-zinc-200 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCert(c.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-600 border border-zinc-200 cursor-pointer"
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

            {/* ── AWARDS TAB ── */}
            {activeTab === 'awards' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">Awards & Honors ({state.awards.length})</h2>
                    <p className="text-xs text-zinc-500">Manage academic and professional recognitions.</p>
                  </div>
                  <button
                    onClick={() => setEditingAward({ id: '', title: '', organization: '', date: '2026', fileData: '', fileName: '', description: '' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Award
                  </button>
                </div>

                {state.awards.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center space-y-2">
                    <Trophy className="w-8 h-8 text-zinc-400 mx-auto" />
                    <h3 className="text-sm font-bold text-zinc-900">No Awards Yet</h3>
                    <p className="text-xs text-zinc-500">Click "Add Award" to record your achievements.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.awards.map((a) => (
                      <div key={a.id} className="p-5 rounded-2xl bg-white border border-zinc-200 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                            <span>{a.organization}</span>
                            <span>{a.date}</span>
                          </div>
                          <h3 className="text-base font-bold text-zinc-900">{a.title}</h3>
                          <p className="text-xs text-zinc-600">{a.description}</p>
                          {a.fileName && (
                            <span className="inline-block px-2.5 py-1 rounded bg-zinc-100 border border-zinc-200 text-[11px] font-mono text-zinc-700">
                              File: {a.fileName}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                          <button
                            onClick={() => setEditingAward(a)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 border border-zinc-200 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteAward(a.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-600 border border-zinc-200 cursor-pointer"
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

            {/* ── SKILLS TAB ── */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">Skills Manager ({totalSkillsCount})</h2>
                  <p className="text-xs text-zinc-500">Add or remove skills displayed in the Technical Arsenal marquee.</p>
                </div>

                <form onSubmit={handleAddSkill} className="p-5 rounded-2xl bg-white border border-zinc-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Skill name (e.g. TypeScript)"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g. Frontend)"
                    value={newSkill.category}
                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                  <select
                    value={newSkill.level}
                    onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="Advanced">Advanced</option>
                    <option value="Proficient">Proficient</option>
                    <option value="Intermediate">Intermediate</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Skill
                  </button>
                </form>

                <div className="space-y-4">
                  {state.skills.map((group) => (
                    <div key={group.category} className="p-5 rounded-2xl bg-white border border-zinc-200 space-y-3">
                      <h3 className="text-xs font-bold text-zinc-500 font-mono uppercase tracking-wider">{group.category}</h3>
                      <div className="flex flex-wrap gap-2">
                        {group.skills.map((s) => (
                          <span
                            key={s.name}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-900"
                          >
                            <span className="font-semibold">{s.name}</span>
                            <span className="text-[10px] font-mono text-zinc-500">({s.level})</span>
                            <button
                              onClick={() =>
                                setEditingSkill({
                                  originalCategory: group.category,
                                  originalName: s.name,
                                  category: group.category,
                                  name: s.name,
                                  level: s.level || 'Proficient',
                                  description: s.description || '',
                                })
                              }
                              className="text-zinc-400 hover:text-zinc-900 transition-colors cursor-pointer"
                              title="Edit skill"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteSkill(group.category, s.name)}
                              className="text-zinc-400 hover:text-zinc-900 transition-colors cursor-pointer"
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
              <form onSubmit={handleSaveAbout} className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">About Section</h2>
                    <p className="text-xs text-zinc-500">Update your bio paragraphs and featured quote.</p>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save About
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Headline Prefix</label>
                    <input
                      type="text"
                      value={aboutForm.sectionHeadlinePrefix}
                      onChange={(e) => setAboutForm({ ...aboutForm, sectionHeadlinePrefix: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Headline Highlight</label>
                    <input
                      type="text"
                      value={aboutForm.sectionHeadlineHighlight}
                      onChange={(e) => setAboutForm({ ...aboutForm, sectionHeadlineHighlight: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Lead Paragraph</label>
                  <textarea
                    rows={2}
                    value={aboutForm.leadParagraph}
                    onChange={(e) => setAboutForm({ ...aboutForm, leadParagraph: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Paragraph 2</label>
                  <textarea
                    rows={3}
                    value={aboutForm.paragraph2}
                    onChange={(e) => setAboutForm({ ...aboutForm, paragraph2: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Paragraph 3</label>
                  <textarea
                    rows={3}
                    value={aboutForm.paragraph3}
                    onChange={(e) => setAboutForm({ ...aboutForm, paragraph3: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Featured Quote</label>
                  <textarea
                    rows={2}
                    value={aboutForm.quote}
                    onChange={(e) => setAboutForm({ ...aboutForm, quote: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>
              </form>
            )}

            {/* ── PROFILE TAB ── */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">Profile & Hero Settings</h2>
                    <p className="text-xs text-zinc-500">Edit your name, role, location, contact email, and hero intro.</p>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Profile
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Brand / Short Name</label>
                    <input
                      type="text"
                      value={profileForm.shortName}
                      onChange={(e) => setProfileForm({ ...profileForm, shortName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Handle</label>
                    <input
                      type="text"
                      value={profileForm.handle}
                      onChange={(e) => setProfileForm({ ...profileForm, handle: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Role / Title</label>
                    <input
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Contact Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-600 mb-1.5">Location</label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Availability Pill Text</label>
                  <input
                    type="text"
                    value={profileForm.availabilityText}
                    onChange={(e) => setProfileForm({ ...profileForm, availabilityText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Hero Description</label>
                  <textarea
                    rows={3}
                    value={profileForm.heroDescription}
                    onChange={(e) => setProfileForm({ ...profileForm, heroDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-600 mb-1.5">Core Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={coreStackText}
                    onChange={(e) => setCoreStackText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                  />
                </div>
              </form>
            )}

            {/* ── MESSAGES TAB ── */}
            {activeTab === 'messages' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">Messages Inbox ({state.messages.length})</h2>
                  <p className="text-xs text-zinc-500">Inquiries submitted from the portfolio Contact form appear here.</p>
                </div>

                {state.messages.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center space-y-2">
                    <Mail className="w-8 h-8 text-zinc-400 mx-auto" />
                    <h3 className="text-sm font-bold text-zinc-900">No Messages Yet</h3>
                    <p className="text-xs text-zinc-500">Submissions from your portfolio contact form will show up here.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {state.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-5 rounded-2xl border transition-all space-y-3 bg-white ${
                          m.read ? 'border-zinc-200' : 'border-zinc-900 shadow-sm'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-zinc-900 text-sm">{m.name}</span>
                              {!m.read && (
                                <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono font-bold uppercase">
                                  New
                                </span>
                              )}
                            </div>
                            <a href={`mailto:${m.email}`} className="text-xs font-mono text-zinc-600 hover:underline">
                              {m.email}
                            </a>
                          </div>
                          <span className="text-[11px] font-mono text-zinc-500">
                            {new Date(m.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">{m.message}</p>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200">
                          <a
                            href={`mailto:${m.email}?subject=Re: Portfolio Inquiry`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold"
                          >
                            Reply
                          </a>
                          <button
                            onClick={() => handleToggleRead(m.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold border border-zinc-200 cursor-pointer"
                          >
                            <MailOpen className="w-3.5 h-3.5" />
                            {m.read ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(m.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-semibold border border-zinc-200 cursor-pointer"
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
      </div>

      {/* ── PROJECT EDITOR MODAL ── */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={handleSaveProject}
            className="w-full max-w-2xl bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-lg font-bold text-zinc-900">
                {editingProject.id ? 'Edit Project' : 'Add Project'}
              </h3>
              <button type="button" onClick={() => setEditingProject(null)} className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Category</label>
                <input
                  type="text"
                  value={editingProject.category}
                  onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Subtitle</label>
              <input
                type="text"
                value={editingProject.subtitle}
                onChange={(e) => setEditingProject({ ...editingProject, subtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Overview</label>
              <textarea
                rows={2}
                value={editingProject.overview}
                onChange={(e) => setEditingProject({ ...editingProject, overview: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Problem</label>
                <textarea
                  rows={2}
                  value={editingProject.problem}
                  onChange={(e) => setEditingProject({ ...editingProject, problem: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Solution</label>
                <textarea
                  rows={2}
                  value={editingProject.solution}
                  onChange={(e) => setEditingProject({ ...editingProject, solution: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Technologies (comma-separated)</label>
              <input
                type="text"
                value={editingProject.technologiesText}
                onChange={(e) => setEditingProject({ ...editingProject, technologiesText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Key Features (one per line)</label>
              <textarea
                rows={3}
                value={editingProject.keyFeaturesText}
                onChange={(e) => setEditingProject({ ...editingProject, keyFeaturesText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Live Demo URL (optional)</label>
              <input
                type="url"
                value={editingProject.liveUrl}
                onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            {/* Project Image File Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-mono text-zinc-600">Project Cover Image (Upload File)</label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-50 border border-dashed border-zinc-300 hover:border-zinc-900 text-xs font-semibold text-zinc-700 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-zinc-900" />
                <span>Choose Image File (PNG, JPG, WebP · max 5MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileSelect(e, ({ dataUrl }) =>
                      setEditingProject({ ...editingProject, image: dataUrl })
                    )
                  }
                />
              </label>
              {editingProject.image && (
                <div className="relative rounded-xl overflow-hidden border border-zinc-200 h-32 bg-zinc-100">
                  <img src={editingProject.image} alt="Project preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setEditingProject({ ...editingProject, image: '' })}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-zinc-700 hover:text-zinc-900 border border-zinc-200 cursor-pointer"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── CERTIFICATE EDITOR MODAL ── */}
      {editingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm">
          <form onSubmit={handleSaveCert} className="w-full max-w-lg bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-lg font-bold text-zinc-900">{editingCert.id ? 'Edit Certificate' : 'Add Certificate'}</h3>
              <button type="button" onClick={() => setEditingCert(null)} className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Certificate Title *</label>
              <input
                type="text"
                required
                value={editingCert.title}
                onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Issuer *</label>
                <input
                  type="text"
                  required
                  value={editingCert.issuer}
                  onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Year / Date</label>
                <input
                  type="text"
                  value={editingCert.date}
                  onChange={(e) => setEditingCert({ ...editingCert, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
            </div>

            {/* Certificate File Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-mono text-zinc-600">Certificate File (Image or PDF · max 5MB)</label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-50 border border-dashed border-zinc-300 hover:border-zinc-900 text-xs font-semibold text-zinc-700 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-zinc-900" />
                <span>{editingCert.fileName ? `Selected: ${editingCert.fileName}` : 'Upload Certificate File (Image / PDF)'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    handleFileSelect(e, ({ dataUrl, name }) =>
                      setEditingCert({ ...editingCert, fileData: dataUrl, fileName: name })
                    )
                  }
                />
              </label>
              {editingCert.fileData && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs">
                  <span className="text-zinc-900 font-mono truncate">{editingCert.fileName || 'Uploaded file'}</span>
                  <button
                    type="button"
                    onClick={() => setEditingCert({ ...editingCert, fileData: '', fileName: '' })}
                    className="text-zinc-600 hover:text-zinc-900 ml-2 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Description</label>
              <textarea
                rows={3}
                value={editingCert.description}
                onChange={(e) => setEditingCert({ ...editingCert, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
              <button type="button" onClick={() => setEditingCert(null)} className="px-4 py-2 rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer">
                Save Certificate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── AWARD EDITOR MODAL ── */}
      {editingAward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm">
          <form onSubmit={handleSaveAward} className="w-full max-w-lg bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-lg font-bold text-zinc-900">{editingAward.id ? 'Edit Award' : 'Add Award'}</h3>
              <button type="button" onClick={() => setEditingAward(null)} className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Award Title *</label>
              <input
                type="text"
                required
                value={editingAward.title}
                onChange={(e) => setEditingAward({ ...editingAward, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Organization *</label>
                <input
                  type="text"
                  required
                  value={editingAward.organization}
                  onChange={(e) => setEditingAward({ ...editingAward, organization: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Year / Date</label>
                <input
                  type="text"
                  value={editingAward.date}
                  onChange={(e) => setEditingAward({ ...editingAward, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
            </div>

            {/* Award File Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-mono text-zinc-600">Award File (Image or PDF · max 5MB)</label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-50 border border-dashed border-zinc-300 hover:border-zinc-900 text-xs font-semibold text-zinc-700 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-zinc-900" />
                <span>{editingAward.fileName ? `Selected: ${editingAward.fileName}` : 'Upload Award File (Image / PDF)'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    handleFileSelect(e, ({ dataUrl, name }) =>
                      setEditingAward({ ...editingAward, fileData: dataUrl, fileName: name })
                    )
                  }
                />
              </label>
              {editingAward.fileData && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs">
                  <span className="text-zinc-900 font-mono truncate">{editingAward.fileName || 'Uploaded file'}</span>
                  <button
                    type="button"
                    onClick={() => setEditingAward({ ...editingAward, fileData: '', fileName: '' })}
                    className="text-zinc-600 hover:text-zinc-900 ml-2 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Description</label>
              <textarea
                rows={3}
                value={editingAward.description}
                onChange={(e) => setEditingAward({ ...editingAward, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
              <button type="button" onClick={() => setEditingAward(null)} className="px-4 py-2 rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer">
                Save Award
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── SKILL EDITOR MODAL ── */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm">
          <form onSubmit={handleSaveEditedSkill} className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-lg font-bold text-zinc-900">Edit Skill</h3>
              <button type="button" onClick={() => setEditingSkill(null)} className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Skill Name *</label>
              <input
                type="text"
                required
                value={editingSkill.name}
                onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Category</label>
                <input
                  type="text"
                  value={editingSkill.category}
                  onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-600 mb-1">Level</label>
                <select
                  value={editingSkill.level}
                  onChange={(e) => setEditingSkill({ ...editingSkill, level: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
                >
                  <option value="Advanced">Advanced</option>
                  <option value="Proficient">Proficient</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={editingSkill.description}
                onChange={(e) => setEditingSkill({ ...editingSkill, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
              <button type="button" onClick={() => setEditingSkill(null)} className="px-4 py-2 rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer">
                Save Skill
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
