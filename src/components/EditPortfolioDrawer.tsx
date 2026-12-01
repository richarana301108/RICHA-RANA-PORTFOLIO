import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, ImagePlus, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import type { CertificateItem, PortfolioState, ProjectCategory } from '../types';

interface EditPortfolioDrawerProps {
  isOpen: boolean;
  data: PortfolioState;
  onClose: () => void;
  onUpdate: (next: PortfolioState) => void;
  onReset: () => void;
}

function readAsDataUrl(file: File, cb: (url: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') cb(reader.result);
  };
  reader.readAsDataURL(file);
}

export function EditPortfolioDrawer({
  isOpen,
  data,
  onClose,
  onUpdate,
  onReset,
}: EditPortfolioDrawerProps) {
  const [tab, setTab] = useState<'profile' | 'certificates' | 'projects'>('profile');

  // Add Certificate form
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('LinkedIn Learning');
  const [certDate, setCertDate] = useState('2026');
  const [certCategory, setCertCategory] =
    useState<CertificateItem['category']>('LinkedIn Learning');
  const [certNote, setCertNote] = useState('');

  // Add Project / Internship form
  const [projTitle, setProjTitle] = useState('');
  const [projSubtitle, setProjSubtitle] = useState('');
  const [projCategory, setProjCategory] = useState<ProjectCategory>('AI & ML');
  const [projSummary, setProjSummary] = useState('');

  if (!isOpen) return null;

  const handlePortraitUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAsDataUrl(file, (url) => onUpdate({ ...data, portraitUrl: url }));
  };

  const handleAddCertificate = (e: FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim()) return;
    const nextCert: CertificateItem = {
      id: `cert-${Date.now()}`,
      title: certTitle.trim(),
      issuer: certIssuer.trim() || 'Credential',
      date: certDate.trim() || '2026',
      category: certCategory,
      credentialNote: certNote.trim() || 'Verified course and achievement credential.',
      skills: [certCategory, 'Verified'],
    };
    onUpdate({
      ...data,
      certificates: [nextCert, ...data.certificates],
    });
    setCertTitle('');
    setCertNote('');
  };

  const handleAddProject = (e: FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projSummary.trim()) return;
    onUpdate({
      ...data,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: projTitle.trim(),
          subtitle: projSubtitle.trim() || 'Karnavati University · Build',
          category: projCategory,
          year: '2026',
          badge: projCategory,
          summary: projSummary.trim(),
          challenge: 'Defined clear technical goals and user requirements.',
          approach: 'Iterated rapidly with structured research and modern engineering.',
          outcome: 'Added to live portfolio showcase.',
          highlights: [projCategory, 'CSE AI/ML'],
        },
        ...data.projects,
      ],
    });
    setProjTitle('');
    setProjSubtitle('');
    setProjSummary('');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'richa-rana-portfolio.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2e1045]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Edit & Upload Portfolio Content"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-[#fdf4ff] border-l border-purple-200/80 flex flex-col shadow-2xl text-[#261033]"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-purple-200/70">
          <div>
            <h2 className="font-display text-2xl font-semibold chrome-text">
              Studio Editor &amp; Uploads
            </h2>
            <p className="text-xs text-[#6b21a8]">
              Add your photos, certificates, internships &amp; notes anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-10 h-10 rounded-lg border border-purple-200/80 flex items-center justify-center text-[#4c1d6e] hover:bg-purple-100/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-purple-100/70 border border-purple-200/80">
            {(['profile', 'certificates', 'projects'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`py-2 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                  tab === item
                    ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white shadow-sm'
                    : 'text-[#58296e] hover:text-[#261033]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-purple-200/80 bg-white/80 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#261033]">Portrait Photo</p>
                  <p className="text-xs text-[#6b21a8]">
                    {data.portraitUrl ? 'Custom portrait active' : 'Upload your photo for Page 1'}
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold cursor-pointer hover:brightness-110 transition-all shrink-0">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{data.portraitUrl ? 'Change' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="p-4 rounded-xl border border-purple-200/80 bg-white/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#be185d]" />
                  <div>
                    <p className="text-xs font-semibold text-[#261033]">
                      Touch Chrome Hearts &amp; Sparkles
                    </p>
                    <p className="text-xs text-[#6b21a8]">
                      Shimmer popups whenever visitors tap or click the screen
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({ ...data, sparklesEnabled: !data.sparklesEnabled })
                  }
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                    data.sparklesEnabled
                      ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white border-transparent'
                      : 'bg-white text-[#58296e] border-purple-300'
                  }`}
                >
                  {data.sparklesEnabled ? 'On' : 'Paused'}
                </button>
              </div>

              <div>
                <label className="block text-xs text-[#58296e] mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => onUpdate({ ...data, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#58296e] mb-1.5">Hero Statement</label>
                <textarea
                  rows={2}
                  value={data.headline}
                  onChange={(e) => onUpdate({ ...data, headline: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#58296e] mb-1.5">About Bio</label>
                <textarea
                  rows={4}
                  value={data.bio}
                  onChange={(e) => onUpdate({ ...data, bio: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#58296e] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => onUpdate({ ...data, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
              </div>
            </div>
          )}

          {tab === 'certificates' && (
            <div className="space-y-5">
              <form
                onSubmit={handleAddCertificate}
                className="p-4 rounded-xl border border-purple-200/80 bg-white/80 space-y-3"
              >
                <p className="text-xs font-semibold text-[#261033]">Add New Certificate</p>
                <input
                  type="text"
                  placeholder="Certificate title (e.g. Deep Learning Basics)"
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Issuer"
                    value={certIssuer}
                    onChange={(e) => setCertIssuer(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                  />
                  <input
                    type="text"
                    placeholder="Year"
                    value={certDate}
                    onChange={(e) => setCertDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033] font-mono"
                  />
                </div>
                <select
                  value={certCategory}
                  onChange={(e) =>
                    setCertCategory(e.target.value as CertificateItem['category'])
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                >
                  <option value="LinkedIn Learning">LinkedIn Learning</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Academic & DTI">Academic &amp; DTI</option>
                </select>
                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={certNote}
                  onChange={(e) => setCertNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Certificate</span>
                </button>
              </form>

              <ul className="divide-y divide-purple-200/70 border border-purple-200/80 rounded-xl overflow-hidden bg-white/75">
                {data.certificates.map((cert) => (
                  <li
                    key={cert.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#261033] truncate">{cert.title}</p>
                      <p className="text-xs text-[#6b21a8] truncate">
                        {cert.issuer} · {cert.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...data,
                          certificates: data.certificates.filter((c) => c.id !== cert.id),
                        })
                      }
                      disabled={data.certificates.length <= 1}
                      aria-label={`Remove ${cert.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6b21a8] hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'projects' && (
            <div className="space-y-5">
              <form
                onSubmit={handleAddProject}
                className="p-4 rounded-xl border border-purple-200/80 bg-white/80 space-y-3"
              >
                <p className="text-xs font-semibold text-[#261033]">Add Project</p>
                <input
                  type="text"
                  placeholder="Project title"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Context / Course"
                    value={projSubtitle}
                    onChange={(e) => setProjSubtitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                  />
                  <select
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value as ProjectCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                  >
                    <option value="AI & ML">AI &amp; ML</option>
                    <option value="Design Thinking">Design Thinking</option>
                    <option value="Hackathon">Hackathon</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Summary of what you built"
                  value={projSummary}
                  onChange={(e) => setProjSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-purple-200 bg-white text-[#261033]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              </form>

              <ul className="divide-y divide-purple-200/70 border border-purple-200/80 rounded-xl overflow-hidden bg-white/75">
                {data.projects.map((proj) => (
                  <li
                    key={proj.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#261033] truncate">{proj.title}</p>
                      <p className="text-xs text-[#6b21a8] truncate">
                        {proj.category} · {proj.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...data,
                          projects: data.projects.filter((p) => p.id !== proj.id),
                        })
                      }
                      disabled={data.projects.length <= 1}
                      aria-label={`Remove ${proj.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6b21a8] hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-purple-200/70 space-y-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="w-full py-2.5 px-4 text-xs font-medium rounded-lg border border-purple-300 bg-white/80 text-[#3b0764] hover:bg-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Portfolio Backup (JSON)</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="w-full py-2.5 px-4 text-xs font-medium rounded-lg border border-purple-200 text-[#6b21a8] hover:text-rose-600 hover:bg-rose-50/70 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Original</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
