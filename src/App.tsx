import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  FileText,
  ImagePlus,
  Plus,
  Presentation,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { RICHA_PORTFOLIO_DEFAULT } from './data/richaPortfolio';
import type {
  CertificateItem,
  HeroHighlight,
  PortfolioState,
  ProjectCategory,
  ProjectItem,
  SkillNode,
} from './types';
import { Header } from './components/Header';
import {
  ChromeFourPointStar,
  ChromeHeartSculpt,
} from './components/ChromeMotifs';
import { Real3DChromeStage } from './components/Real3DChromeStage';
import { IronOreBelt3D } from './components/IronOreBelt3D';
import { DtiSmartSystem3D } from './components/DtiSmartSystem3D';
import { PdfPageCanvas } from './components/PdfPageCanvas';
import { ChromeTouchCanvas } from './components/ChromeTouchCanvas';
import {
  CertificateModal,
  HighlightModal,
  ProjectPopup,
  SkillModal,
} from './components/InteractiveModals';
import { EditPortfolioDrawer } from './components/EditPortfolioDrawer';
import { clearMediaBlobs, loadMediaBlobUrl, saveMediaBlob } from './utils/mediaStore';

const STORAGE_KEY = 'richa_chrome_portfolio_v2';

const PROJECT_FILTERS: Array<'All' | ProjectCategory> = [
  'All',
  'Hackathon',
  'Design Thinking',
  'AI & ML',
];

function loadState(): PortfolioState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortfolioState>;
      if (parsed && typeof parsed.name === 'string') {
        const merged = { ...RICHA_PORTFOLIO_DEFAULT, ...parsed };
        if (Array.isArray(parsed.certificates)) {
          merged.certificates = parsed.certificates.map((cert) => {
            const def = RICHA_PORTFOLIO_DEFAULT.certificates.find((c) => c.id === cert.id);
            if (!def) return cert;
            if (cert.id === 'cert-sih' && (!cert.imageUrl || !cert.pdfUrl)) {
              return { ...cert, ...def };
            }
            if ((cert.id === 'cert-li-ai' || cert.id === 'cert-li-py') && !cert.pdfUrl && !cert.imageUrl) {
              return { ...def };
            }
            return cert;
          });
        }
        if (Array.isArray(parsed.projects)) {
          const defaultSihProject = RICHA_PORTFOLIO_DEFAULT.projects.find((p) => p.id === 'project-sih');
          merged.projects = parsed.projects.map((proj) => {
            if (
              proj.id === 'project-sih' &&
              defaultSihProject &&
              !proj.title.includes('BeltGuard')
            ) {
              return { ...defaultSihProject, photoUrl: proj.photoUrl || defaultSihProject.photoUrl };
            }
            const defaultDtiProject = RICHA_PORTFOLIO_DEFAULT.projects.find((p) => p.id === 'project-dti');
            if (
              proj.id === 'project-dti' &&
              defaultDtiProject &&
              !proj.title.includes('SYGE')
            ) {
              return { ...defaultDtiProject, photoUrl: proj.photoUrl };
            }
            return proj;
          });
        }
        if (Array.isArray(parsed.highlights)) {
          merged.highlights = parsed.highlights.map((item) => {
            if (item.id === 'sih-52') {
              const defSih = RICHA_PORTFOLIO_DEFAULT.highlights.find((h) => h.id === 'sih-52');
              if (defSih && !item.summary.includes('Iron Ore')) return defSih;
            }
            if (item.id === 'dti-project') {
              const defDti = RICHA_PORTFOLIO_DEFAULT.highlights.find((h) => h.id === 'dti-project');
              if (defDti && !item.summary.includes('Arduino Uno')) return defDti;
            }
            if (item.id === 'certs-vault') {
              const defCerts = RICHA_PORTFOLIO_DEFAULT.highlights.find((h) => h.id === 'certs-vault');
              if (defCerts && !item.details.some((d) => d.includes('Leadership through Feedback'))) {
                return defCerts;
              }
            }
            return item;
          });
        }
        if (Array.isArray(parsed.experiences)) {
          const defaultSihExp = RICHA_PORTFOLIO_DEFAULT.experiences.find((e) => e.id === 'exp-sih');
          merged.experiences = parsed.experiences.map((exp) => {
            if (exp.id === 'exp-sih' && defaultSihExp && !exp.role.includes('Iron Ore')) {
              return defaultSihExp;
            }
            return exp;
          });
        }
        if (Array.isArray(parsed.sihVideos)) {
          const defaultVid1 = RICHA_PORTFOLIO_DEFAULT.sihVideos[0];
          merged.sihVideos = parsed.sihVideos.map((v, idx) => {
            const cleanUrl = v.videoUrl?.startsWith('blob:') ? undefined : v.videoUrl;
            if (idx === 0 && !cleanUrl && defaultVid1?.videoUrl) {
              return { ...defaultVid1 };
            }
            return { ...v, videoUrl: cleanUrl };
          });
        }
        if (parsed.sihDeck) {
          const cleanDeckUrl = parsed.sihDeck.fileUrl?.startsWith('blob:')
            ? undefined
            : parsed.sihDeck.fileUrl;
          merged.sihDeck = cleanDeckUrl
            ? { ...RICHA_PORTFOLIO_DEFAULT.sihDeck, ...parsed.sihDeck, fileUrl: cleanDeckUrl }
            : RICHA_PORTFOLIO_DEFAULT.sihDeck;
        }
        if (!parsed.sihBlueprintUrl) {
          merged.sihBlueprintUrl = RICHA_PORTFOLIO_DEFAULT.sihBlueprintUrl;
        }
        if (!parsed.dtiVideoUrl || parsed.dtiVideoUrl.startsWith('blob:')) {
          merged.dtiVideoUrl = RICHA_PORTFOLIO_DEFAULT.dtiVideoUrl;
          merged.dtiVideoName = RICHA_PORTFOLIO_DEFAULT.dtiVideoName;
        }
        if (parsed.dtiDeck) {
          const cleanDtiDeckUrl = parsed.dtiDeck.fileUrl?.startsWith('blob:')
            ? undefined
            : parsed.dtiDeck.fileUrl;
          merged.dtiDeck = cleanDtiDeckUrl
            ? { ...RICHA_PORTFOLIO_DEFAULT.dtiDeck, ...parsed.dtiDeck, fileUrl: cleanDtiDeckUrl }
            : RICHA_PORTFOLIO_DEFAULT.dtiDeck;
        } else {
          merged.dtiDeck = RICHA_PORTFOLIO_DEFAULT.dtiDeck;
        }
        if (!parsed.email || parsed.email === '2000015492@karnavatiuniversity.edu.in') {
          merged.email = RICHA_PORTFOLIO_DEFAULT.email;
        }
        return merged;
      }
    }
    const legacyRaw = window.localStorage.getItem('richa_chrome_portfolio_v1');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<PortfolioState>;
      return {
        ...RICHA_PORTFOLIO_DEFAULT,
        portraitUrl: legacy.portraitUrl,
        photos: legacy.photos ?? RICHA_PORTFOLIO_DEFAULT.photos,
      };
    }
    return RICHA_PORTFOLIO_DEFAULT;
  } catch {
    return RICHA_PORTFOLIO_DEFAULT;
  }
}

function readPhotoFile(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') onDone(reader.result);
  };
  reader.readAsDataURL(file);
}

export default function App() {
  const [data, setData] = useState<PortfolioState>(loadState);
  const [projectFilter, setProjectFilter] = useState<'All' | ProjectCategory>('All');
  const [activeHighlight, setActiveHighlight] = useState<HeroHighlight | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [activeSkill, setActiveSkill] = useState<SkillNode | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deckSlide, setDeckSlide] = useState(1);
  const [deckTotalSlides, setDeckTotalSlides] = useState(6);
  const [dtiDeckSlide, setDtiDeckSlide] = useState(1);
  const [dtiDeckTotalSlides, setDtiDeckTotalSlides] = useState(10);
  const [blueprintZoomOpen, setBlueprintZoomOpen] = useState(false);

  // Subtle hero parallax for chrome liquid backdrop
  const [heroOffset, setHeroOffset] = useState({ x: 0, y: 0 });

  // Moving DTI interactive stage selector
  const [dtiStage, setDtiStage] = useState(0);
  const dtiStages = [
    { step: '01', name: 'Empathize', note: 'Campus interviews & observing real friction points.' },
    { step: '02', name: 'Define', note: 'Framing an actionable, human-centered problem statement.' },
    { step: '03', name: 'Ideate', note: 'Divergent sketching & AI-assisted concept exploration.' },
    { step: '04', name: 'Prototype', note: 'Building tangible flows & interactive mockups.' },
    { step: '05', name: 'Test', note: 'Gathering feedback & iterating for Semester 1 demo.' },
  ];

  const certScrollRef = useRef<HTMLDivElement>(null);

  // Contact form
  const [copied, setCopied] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');
  const contactInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const serializable: PortfolioState = {
        ...data,
        sihVideos: data.sihVideos.map((v) => ({
          ...v,
          videoUrl: v.videoUrl?.startsWith('blob:') ? undefined : v.videoUrl,
        })),
        sihDeck: {
          ...data.sihDeck,
          fileUrl: data.sihDeck.fileUrl?.startsWith('blob:') ? undefined : data.sihDeck.fileUrl,
        },
        dtiVideoUrl: data.dtiVideoUrl?.startsWith('blob:') ? undefined : data.dtiVideoUrl,
        dtiDeck: {
          ...data.dtiDeck,
          fileUrl: data.dtiDeck.fileUrl?.startsWith('blob:') ? undefined : data.dtiDeck.fileUrl,
        },
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota exceeded
    }
  }, [data]);

  // Re-hydrate uploaded videos & PPT/PDF blobs stored in IndexedDB across refreshes
  useEffect(() => {
    let active = true;
    const hydrateMedia = async () => {
      const loadedVideos = await Promise.all(
        data.sihVideos.map(async (vid) => {
          if (vid.videoUrl) return vid;
          const stored = await loadMediaBlobUrl(`sih-video-${vid.id}`);
          return stored ? { ...vid, videoUrl: stored.url, fileName: stored.name } : vid;
        })
      );
      const storedDeck = !data.sihDeck.fileUrl
        ? await loadMediaBlobUrl('sih-deck')
        : null;

      if (!active) return;
      setData((prev) => ({
        ...prev,
        sihVideos: prev.sihVideos.map((v) => {
          const match = loadedVideos.find((lv) => lv.id === v.id);
          return match?.videoUrl && !v.videoUrl ? match : v;
        }),
        sihDeck:
          storedDeck && !prev.sihDeck.fileUrl
            ? {
                ...prev.sihDeck,
                fileUrl: storedDeck.url,
                fileName: storedDeck.name,
                fileType: storedDeck.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'ppt',
              }
            : prev.sihDeck,
      }));
    };
    void hydrateMedia();
    return () => {
      active = false;
    };
    // Run once on mount to rehydrate IndexedDB blobs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSihVideoUpload = async (videoId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await saveMediaBlob(`sih-video-${videoId}`, file);
    setData((prev) => ({
      ...prev,
      sihVideos: prev.sihVideos.map((v) =>
        v.id === videoId ? { ...v, videoUrl: url, fileName: file.name } : v
      ),
    }));
  };

  const handleAddSihVideoSlot = () => {
    setData((prev) => ({
      ...prev,
      sihVideos: [
        ...prev.sihVideos,
        {
          id: `sih-vid-${Date.now()}`,
          title: `SIH Model Clip ${prev.sihVideos.length + 1}`,
          caption: 'Prototype run, test angle, or iron ore transfer demonstration.',
        },
      ],
    }));
  };

  const handleSihDeckUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await saveMediaBlob('sih-deck', file);
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    setData((prev) => ({
      ...prev,
      sihDeck: {
        ...prev.sihDeck,
        fileUrl: url,
        fileName: file.name,
        fileType: isPdf ? 'pdf' : 'ppt',
      },
    }));
  };

  const handleDtiVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await saveMediaBlob('dti-video', file);
    setData((prev) => ({
      ...prev,
      dtiVideoUrl: url,
      dtiVideoName: file.name,
    }));
  };

  const handleDtiDeckUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await saveMediaBlob('dti-deck', file);
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    setData((prev) => ({
      ...prev,
      dtiDeck: {
        ...prev.dtiDeck,
        fileUrl: url,
        fileName: file.name,
        fileType: isPdf ? 'pdf' : 'ppt',
      },
    }));
  };

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return data.projects;
    return data.projects.filter((p) => p.category === projectFilter);
  }, [data.projects, projectFilter]);

  const skillGroups = useMemo(() => {
    const groups: Array<SkillNode['group']> = [
      'AI & Machine Learning',
      'Core Engineering',
      'Design & Innovation',
    ];
    return groups.map((group) => ({
      group,
      items: data.skills.filter((s) => s.group === group),
    }));
  }, [data.skills]);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConnect = () => {
    scrollToSection('#contact');
    window.setTimeout(() => contactInputRef.current?.focus(), 350);
  };

  const handleHeroMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroOffset({ x: nx * -16, y: ny * -16 });
  };

  const handlePortraitUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readPhotoFile(file, (url) => setData((prev) => ({ ...prev, portraitUrl: url })));
  };

  const handlePhotoSlotUpload = (slotId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readPhotoFile(file, (url) =>
      setData((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => (p.id === slotId ? { ...p, imageUrl: url } : p)),
      }))
    );
  };

  const handleProjectPhotoUpload = (projectId: string, dataUrl: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, photoUrl: dataUrl } : p)),
    }));
    setActiveProject((prev) => (prev && prev.id === projectId ? { ...prev, photoUrl: dataUrl } : prev));
  };

  const handleCertImageUpload = (certId: string, dataUrl: string) => {
    setData((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) =>
        c.id === certId ? { ...c, imageUrl: dataUrl } : c
      ),
    }));
    setActiveCert((prev) => (prev && prev.id === certId ? { ...prev, imageUrl: dataUrl } : prev));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactNote.trim()) {
      setContactError('Please enter your name, email, and a quick message.');
      return;
    }
    setContactError('');
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactNote('');
  };

  const scrollCerts = (dir: -1 | 1) => {
    if (!certScrollRef.current) return;
    certScrollRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen dreamy-pink-silver-bg text-[#261033] relative overflow-x-hidden">
      {/* Tap Sparkles & Pink Chrome Hearts */}
      <ChromeTouchCanvas enabled={data.sparklesEnabled} />

      <Header brandName={data.name} onConnect={handleConnect} />

      <main>
        {/* PAGE 1 — CENTERED DREAMY PASTEL PINK, PURPLE & LIQUID SILVER CHROME ENTRANCE */}
        <section
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={() => setHeroOffset({ x: 0, y: 0 })}
          className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-6 py-10 overflow-hidden"
        >
          {/* Living Dreamy Pink, Lavender-Purple & Silver Liquid Chrome Backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-[-6%] transition-transform duration-500 ease-out"
              style={{
                transform: `translate3d(${heroOffset.x}px, ${heroOffset.y}px, 0)`,
              }}
            >
              <img
                src="/assets/aistudio/7f919453c5bb5bafdbb47ec474ca0a90_7f62bb41.jpg"
                alt=""
                className="w-full h-full object-cover opacity-90 animate-backdrop-breathe select-none"
              />
              <img
                src="/assets/aistudio/025ded327dbe90339cf5e38ab795ccff_ebd94c21.jpg"
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-[0.22] mix-blend-screen select-none"
              />
            </div>

            {/* Dreamy Pink, Lavender-Purple & Pearlescent Blooms */}
            <div className="absolute -top-16 left-1/5 w-[32rem] h-[32rem] rounded-full bg-pink-300/35 blur-[110px]" />
            <div className="absolute bottom-1/5 right-1/6 w-[28rem] h-[28rem] rounded-full bg-purple-300/35 blur-[110px]" />
            <div className="absolute top-1/3 right-1/3 w-96 h-96 rounded-full bg-white/30 blur-[100px]" />

            {/* Soft luminous pearl-lavender veil preserving liquid chrome ripples & crisp center readability */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,247,252,0.28)_0%,rgba(250,232,255,0.22)_58%,rgba(243,232,255,0.48)_100%)]" />
          </div>

          {/* Classy Outer Editorial Pink-Purple-Silver Metallic Frame Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 sm:inset-6 rounded-3xl p-[1.5px] prism-border-frame opacity-95 shadow-[0_8px_32px_rgba(192,132,252,0.2)]"
          >
            <div className="w-full h-full rounded-[22px] bg-transparent border border-white/60 relative">
              <ChromeFourPointStar variant="pink" className="w-5 h-5 absolute -top-2.5 -left-2.5 drop-shadow-[0_0_10px_rgba(244,114,182,0.8)]" />
              <ChromeFourPointStar variant="silver" className="w-5 h-5 absolute -top-2.5 -right-2.5 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)]" />
              <ChromeFourPointStar variant="silver" className="w-5 h-5 absolute -bottom-2.5 -left-2.5 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)]" />
              <ChromeFourPointStar variant="pink" className="w-5 h-5 absolute -bottom-2.5 -right-2.5 drop-shadow-[0_0_10px_rgba(244,114,182,0.8)]" />
            </div>
          </div>

          {/* Real 3D 360-Degree Rotating Pink Liquid-Chrome Bubble Hearts */}
          <Real3DChromeStage variant="pinkDouble" />

          {/* Centered Identity & Aesthetic Portrait Cameo */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto mt-4"
          >
            {/* Aesthetic Sculpted Chrome & Prism Cameo Portrait Space */}
            <div className="relative mb-7 group">
              {/* Dreamy Pink, Lavender & Silver Glow Halo */}
              <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-pink-300/60 via-white/55 to-purple-300/60 blur-2xl group-hover:opacity-100 opacity-90 transition-opacity duration-500" />

              {/* Orbiting outer hairline ring */}
              <div className="pointer-events-none absolute -inset-3.5 rounded-[999px] border border-white/75" />

              {/* Mini 4-Point Star & Chrome Heart accents on Cameo Rim */}
              <div className="pointer-events-none absolute -top-2 -left-4 z-20">
                <ChromeFourPointStar variant="silver" className="w-6 h-6 drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
              </div>
              <div className="pointer-events-none absolute -bottom-4 -right-6 z-20 w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_8px_20px_rgba(236,72,153,0.35)]">
                <Real3DChromeStage variant="miniPink" />
              </div>

              {/* Double Metallic Pink-Purple-Silver Bevelled Cameo Frame */}
              <div className="relative w-44 h-56 sm:w-52 sm:h-64 rounded-[999px] p-[3.5px] chrome-cameo-ring shadow-[0_20px_50px_rgba(168,85,247,0.28),0_0_40px_rgba(249,168,212,0.45)]">
                <div className="relative w-full h-full rounded-[999px] overflow-hidden bg-gradient-to-b from-white/85 via-pink-50/85 to-purple-100/85 border border-white/90 flex flex-col items-center justify-center">
                  {data.portraitUrl ? (
                    <>
                      <img
                        src={data.portraitUrl}
                        alt={data.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3b0764]/30 via-transparent to-white/15" />
                      <label className="absolute bottom-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 border border-purple-200 text-[11px] font-semibold text-[#3b0764] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#581c87] hover:text-white transition-all cursor-pointer whitespace-nowrap shadow-sm">
                        <ImagePlus className="w-3 h-3" />
                        <span>Change Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePortraitUpload}
                          className="sr-only"
                        />
                      </label>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center p-5 text-center cursor-pointer hover:bg-white/40 transition-colors relative">
                      <div className="animate-float-slow mb-2.5">
                        <ChromeHeartSculpt variant="pink" className="w-14 h-12 opacity-95" />
                      </div>
                      <span className="text-xs font-semibold text-[#3b0764] tracking-wide">
                        Add Your Photo
                      </span>
                      <span className="mt-1 text-[11px] text-[#6b21a8]">
                        Tap to place portrait
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePortraitUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Handwritten Liquid Chrome Name */}
            <h1
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: 'clamp(4rem, 9.5vw, 6.85rem)',
              }}
              className="leading-[0.95] chrome-text chrome-script-glow px-4 select-none"
            >
              {data.name}
            </h1>

            {/* Dreamy Pink, Lavender-Purple & Silver Metallic Academic Credentials Plaque */}
            <div className="relative mt-6 space-y-2 px-8 sm:px-10 py-5 rounded-3xl border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.82)_0%,rgba(252,231,243,0.78)_42%,rgba(243,232,255,0.78)_74%,rgba(241,245,249,0.84)_100%)] shadow-[0_16px_45px_rgba(192,132,252,0.28),0_6px_22px_rgba(244,114,182,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)] overflow-hidden group">
              <span
                aria-hidden="true"
                className="chrome-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full"
              />
              <ChromeFourPointStar
                variant="silver"
                className="w-3.5 h-3.5 absolute top-3 left-3.5 opacity-90 drop-shadow-[0_0_6px_rgba(168,85,247,0.45)]"
              />
              <ChromeFourPointStar
                variant="pink"
                className="w-3.5 h-3.5 absolute bottom-3 right-3.5 opacity-90 drop-shadow-[0_0_6px_rgba(236,72,153,0.45)]"
              />

              <p
                style={{
                  fontFamily: '"Times New Roman", Times, serif',
                  fontStyle: 'normal',
                  fontWeight: 'normal',
                }}
                className="text-base sm:text-lg tracking-[0.05em] text-[#261033]"
              >
                {data.degreeLine}
              </p>

              <span
                aria-hidden="true"
                className="block w-28 h-px mx-auto bg-gradient-to-r from-transparent via-purple-400/60 to-transparent"
              />

              <p
                style={{
                  fontFamily: '"Times New Roman", Times, serif',
                }}
                className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#7e22ce]"
              >
                {data.semester}
              </p>

              <p
                style={{
                  fontFamily: '"Times New Roman", Times, serif',
                }}
                className="text-sm sm:text-base tracking-wide text-[#4c1d6e]"
              >
                {data.university}
              </p>
            </div>
          </motion.div>

          {/* Subtle Animated Scroll Cue at bottom of Page 1 */}
          <a
            href="#about-details"
            className="relative z-10 mt-9 inline-flex flex-col items-center gap-2 text-xs font-mono text-[#3b0764] hover:text-[#1e0933] transition-colors group"
          >
            <span className="px-3.5 py-1 rounded-full bg-white/65 border border-white/85 shadow-sm">
              Explore Projects, Certificates &amp; Skills
            </span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-8 h-8 rounded-full border border-white/90 bg-white/75 flex items-center justify-center group-hover:bg-white transition-colors shadow-sm"
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#4c1d6e]" />
            </motion.div>
          </a>
        </section>

        {/* Moving Chrome Hearts Marquee Ribbon */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-purple-200/80 bg-gradient-to-r from-pink-100/80 via-white/80 to-purple-100/80 py-3.5 select-none"
        >
          <div className="animate-marquee text-xs font-medium tracking-wider text-[#4c1d6e]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-7 pr-7 whitespace-nowrap">
                <span className="font-semibold text-[#261033]">{data.name}</span>
                <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5" />
                <span className="text-[#9d174d]">UIT · United Institute of Technology</span>
                <ChromeFourPointStar variant="silver" className="w-3.5 h-3.5" />
                <span>Karnavati University</span>
                <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5" />
                <span className="text-[#6b21a8]">CSE AI &amp; Machine Learning</span>
                <ChromeFourPointStar variant="silver" className="w-3.5 h-3.5" />
                <span className="font-semibold text-[#261033]">Smart India Hackathon Top 52</span>
                <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5" />
                <span className="text-[#9d174d]">Design Thinking &amp; Innovation</span>
                <ChromeFourPointStar variant="silver" className="w-3.5 h-3.5" />
                <span>LinkedIn Learning Certified</span>
                <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5" />
              </div>
            ))}
          </div>
        </div>

        {/* PAGE 2 — ABOUT & INTERACTIVE POP-UP HIGHLIGHTS */}
        <section
          id="about-details"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 space-y-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-mono text-[#7e22ce]">Introduction</p>
              <h2
                style={{ fontFamily: '"Great Vibes", var(--font-script), cursive' }}
                className="text-[2.5rem] sm:text-[3.1rem] font-normal leading-[1.14] tracking-[0.01em] metallic-purple-text px-1 text-balance"
              >
                {data.headline}
              </h2>
              <p className="text-sm sm:text-base text-[#4c1d6e] leading-relaxed max-w-2xl">
                {data.bio}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-purple-200/90 bg-white/80 text-[#3b0764] hover:border-purple-400 hover:bg-white transition-all cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Add Photos &amp; Certificates</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setData((prev) => ({ ...prev, sparklesEnabled: !prev.sparklesEnabled }))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-purple-200/80 bg-white/60 text-[#4c1d6e] hover:text-[#261033] hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#be185d]" />
                  <span>{data.sparklesEnabled ? 'Tap Sparkles On' : 'Sparkles Paused'}</span>
                </button>
              </div>
            </div>

            {/* Real 3D Rotating Liquid-Chrome Heart Showcase on Page 2 */}
            <div className="lg:col-span-5 relative h-72 sm:h-80 w-full rounded-3xl border border-white/90 bg-[linear-gradient(145deg,rgba(255,255,255,0.84)_0%,rgba(252,231,243,0.72)_48%,rgba(243,232,255,0.8)_100%)] shadow-[0_18px_48px_rgba(168,85,247,0.18),0_6px_24px_rgba(244,114,182,0.14)] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.65)_0%,rgba(251,207,232,0.22)_52%,transparent_80%)]"
              />
              <ChromeFourPointStar
                variant="pink"
                className="w-4 h-4 absolute top-4 left-4 z-10 opacity-85 drop-shadow-[0_0_8px_rgba(244,114,182,0.55)]"
              />
              <ChromeFourPointStar
                variant="silver"
                className="w-4 h-4 absolute bottom-4 right-4 z-10 opacity-90 drop-shadow-[0_0_8px_rgba(168,85,247,0.45)]"
              />
              <Real3DChromeStage />
            </div>
          </div>

          {/* 4 Interactive Pop-Up Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.highlights.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                onClick={() => setActiveHighlight(item)}
                className="group relative overflow-hidden text-left rounded-2xl border border-white/90 chrome-surface p-5 hover:border-purple-300 shadow-[0_8px_28px_rgba(168,85,247,0.12)] transition-colors cursor-pointer"
              >
                <div className="chrome-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent -translate-x-full" />
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#7e22ce]">
                  <span>{item.kicker}</span>
                  <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5 opacity-90 group-hover:rotate-45 transition-transform duration-300" />
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight chrome-text tabular-nums">
                  {item.metric}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#261033]">{item.title}</p>
                <p className="mt-1.5 text-xs text-[#58296e] line-clamp-2 leading-relaxed">
                  {item.summary}
                </p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* PAGE 3 — DEDICATED SIH 2026 TEAM RUPTUREX: BELTGUARD AI 3D MODEL, VIDEO, CIRCUIT & PPT */}
        <section
          id="sih-showcase"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 space-y-10 border-t border-purple-200/70"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <p className="text-xs font-mono text-[#7e22ce]">
                Smart India Hackathon 2026 · PS SIH26008 · Team RuptureX · Top 52
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight chrome-text text-balance">
                BeltGuard AI — Iron Ore Belt 3D Model, Video &amp; Pitch Deck
              </h2>
              <p className="text-sm sm:text-base text-[#4c1d6e] leading-relaxed">
                Intelligent monitoring and prediction of conveyor belt joint rupture and damages in
                the iron ore mining industry. Explore our interactive 3D BeltGuard AI testbed, real
                hardware video, ESP32 + OpenCV/YOLO circuit blueprint, and 6-slide SIH deck.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {(() => {
                const sihCert = data.certificates.find((c) => c.id === 'cert-sih');
                return sihCert ? (
                  <button
                    type="button"
                    onClick={() => setActiveCert(sihCert)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-purple-200/90 bg-white/85 text-[#3b0764] hover:border-purple-400 hover:bg-white transition-all cursor-pointer shadow-sm"
                  >
                    <Award className="w-3.5 h-3.5 text-[#be185d]" />
                    <span>View Official SIH Certificate</span>
                  </button>
                ) : null;
              })()}
            </div>
          </div>

          {/* Interactive 3D BeltGuard AI Conveyor Belt Model */}
          <IronOreBelt3D />

          {/* 3D Circuit Design Blueprint + Live Working Hardware Video */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 3D Circuit Design & Sensor Architecture Card (5 cols) */}
            <div className="lg:col-span-5 rounded-2xl border border-white/90 chrome-surface p-6 space-y-4 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6b21a8] to-[#ec4899] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#261033]">
                    3D Circuit &amp; Sensor Architecture
                  </h3>
                  <p className="text-xs text-[#58296e]">
                    ESP32 · USB Camera (OpenCV/YOLO) · ADXL345 · INA219 · VL53L0X
                  </p>
                </div>
              </div>

              {data.sihBlueprintUrl && (
                <button
                  type="button"
                  onClick={() => setBlueprintZoomOpen(true)}
                  className="group relative w-full rounded-xl border border-purple-200/80 bg-white overflow-hidden cursor-pointer block text-left"
                >
                  <img
                    src={data.sihBlueprintUrl}
                    alt="BeltGuard AI 3D Circuit Design — Components, Connections & Purpose"
                    className="w-full h-64 sm:h-72 object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-white/90 border border-purple-200 text-[11px] font-semibold text-[#3b0764] shadow-sm">
                    Tap to zoom blueprint
                  </span>
                </button>
              )}

              <p className="text-xs text-[#4c1d6e] leading-relaxed">
                Synchronizes rotary encoder belt position with ADXL345 vibration, INA219 motor
                load, dual VL53L0X alignment, MLX90614 thermal readings, and live USB camera
                damage detection.
              </p>
            </div>

            {/* Working Model Videos Card (7 cols) */}
            <div className="lg:col-span-7 rounded-2xl border border-white/90 chrome-surface p-6 space-y-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#581c87] to-[#be185d] text-white flex items-center justify-center shadow-sm">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#261033]">
                      Working Model &amp; Iron Belt Videos
                    </h3>
                    <p className="text-xs text-[#58296e]">
                      Live motor-driven hardware testbed clips from Team RuptureX
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddSihVideoSlot}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 bg-white/85 text-xs font-semibold text-[#3b0764] hover:border-purple-400 hover:bg-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Video Slot</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.sihVideos.map((vid) => (
                  <div
                    key={vid.id}
                    className="rounded-xl border border-purple-200/80 bg-white/80 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-video bg-[#190924] relative flex items-center justify-center overflow-hidden">
                      {vid.videoUrl ? (
                        <video
                          src={vid.videoUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-contain bg-[#190924]"
                        />
                      ) : (
                        <label className="w-full h-full bg-gradient-to-br from-pink-100/75 via-white to-purple-100/75 flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-white/45 transition-colors">
                          <div className="w-10 h-10 rounded-full bg-white/90 border border-purple-200 flex items-center justify-center text-[#be185d] mb-2 shadow-sm">
                            <Upload className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-[#3b0764]">
                            Upload Model Video
                          </span>
                          <span className="mt-0.5 text-[11px] text-[#6b21a8]">
                            MP4, MOV, or WebM
                          </span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleSihVideoUpload(vid.id, e)}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>

                    <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#261033] line-clamp-1">
                          {vid.title}
                        </p>
                        <p className="text-xs text-[#58296e] line-clamp-2 mt-0.5">
                          {vid.caption}
                        </p>
                      </div>

                      {vid.videoUrl && (
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7e22ce] hover:text-[#261033] cursor-pointer pt-1">
                          <Upload className="w-3 h-3" />
                          <span>Replace Video</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleSihVideoUpload(vid.id, e)}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive BeltGuard AI Presentation Deck Viewer (6 Slides) */}
          <div className="rounded-2xl border border-white/90 chrome-surface p-6 sm:p-7 space-y-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7e22ce] to-[#ec4899] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Presentation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#261033]">
                    {data.sihDeck.title}
                  </h3>
                  <p className="text-xs text-[#58296e]">{data.sihDeck.subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {data.sihDeck.fileUrl && data.sihDeck.fileType === 'pdf' && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white/90 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setDeckSlide((s) => Math.max(1, s - 1))}
                      disabled={deckSlide <= 1}
                      aria-label="Previous slide"
                      className="w-7 h-7 rounded flex items-center justify-center text-[#3b0764] hover:bg-purple-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono text-[#3b0764] px-1.5 tabular-nums">
                      Slide {deckSlide} / {deckTotalSlides}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDeckSlide((s) => Math.min(deckTotalSlides, s + 1))}
                      disabled={deckSlide >= deckTotalSlides}
                      aria-label="Next slide"
                      className="w-7 h-7 rounded flex items-center justify-center text-[#3b0764] hover:bg-purple-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {data.sihDeck.fileUrl && (
                  <a
                    href={data.sihDeck.fileUrl}
                    download={data.sihDeck.fileName || 'BeltGuard_AI_SIH2026_Deck.pdf'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-purple-200 bg-white/90 text-xs font-semibold text-[#3b0764] hover:bg-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Deck</span>
                  </a>
                )}

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold hover:brightness-110 transition-all cursor-pointer shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{data.sihDeck.fileUrl ? 'Replace Deck' : 'Upload PPT / PDF'}</span>
                  <input
                    type="file"
                    accept=".ppt,.pptx,.pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/pdf"
                    onChange={(e) => {
                      setDeckSlide(1);
                      void handleSihDeckUpload(e);
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-purple-200/80 bg-white overflow-hidden">
              {data.sihDeck.fileUrl && data.sihDeck.fileType === 'pdf' ? (
                <div className="w-full aspect-[16/9] max-h-[520px] bg-white">
                  <PdfPageCanvas
                    pdfUrl={data.sihDeck.fileUrl}
                    pageNumber={deckSlide}
                    alt={`${data.sihDeck.title} — Slide ${deckSlide}`}
                    onNumPages={(n) => setDeckTotalSlides(n)}
                  />
                </div>
              ) : data.sihDeck.fileUrl ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 border border-purple-200 flex items-center justify-center text-[#581c87]">
                    <FileText className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#261033] break-all">
                    {data.sihDeck.fileName}
                  </p>
                  <a
                    href={data.sihDeck.fileUrl}
                    download={data.sihDeck.fileName || 'Team_RuptureX_SIH_2026.pptx'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Presentation</span>
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center space-y-3">
                  <ChromeHeartSculpt variant="pink" className="w-12 h-11 mx-auto opacity-90" />
                  <p className="text-sm font-semibold text-[#261033]">
                    Upload Team RuptureX Presentation (.PPTX / .PDF)
                  </p>
                </div>
              )}
            </div>

            {data.sihDeck.fileUrl && data.sihDeck.fileType === 'pdf' && deckTotalSlides > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: deckTotalSlides }, (_, i) => i + 1).map((slideNum) => (
                  <button
                    key={slideNum}
                    type="button"
                    onClick={() => setDeckSlide(slideNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      deckSlide === slideNum
                        ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white shadow-sm'
                        : 'bg-white/80 border border-purple-200 text-[#4c1d6e] hover:bg-white'
                    }`}
                  >
                    Slide {slideNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* DTI PROJECT SHOWCASE — SYGE SMART ELECTRONICS 3D MODEL, VIDEO & 10-SLIDE DECK */}
        <section
          id="dti-showcase"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 space-y-10 border-t border-purple-200/70"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <p className="text-xs font-mono text-[#7e22ce]">
                Design Thinking &amp; Innovation (DTI) · SYGE · Arduino Based System
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight chrome-text text-balance">
                SYGE Smart Electronics — Interactive 3D Model, Demo Video &amp; Deck
              </h2>
              <p className="text-sm sm:text-base text-[#4c1d6e] leading-relaxed">
                A live smart classroom electronics build combining video-call hand-raise detection,
                an Arduino Uno controller, a 4-LED breadboard array, a 16x2 character LCD queue
                display, and the SYGE Teacher Web Dashboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-purple-200/90 bg-white/85 text-[#3b0764] hover:border-purple-400 hover:bg-white transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#be185d]" />
                <span>Explore 5-Stage DTI Process</span>
              </a>
            </div>
          </div>

          {/* Interactive 3D Movable SYGE Arduino & 16x2 LCD Hardware Model */}
          <DtiSmartSystem3D />

          {/* Hardware System Architecture + Live Demonstration Video */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Hardware Video Card (7 cols) */}
            <div className="lg:col-span-7 rounded-2xl border border-white/90 chrome-surface p-6 space-y-4 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#581c87] to-[#be185d] text-white flex items-center justify-center shadow-sm">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#261033]">
                      SYGE Live Hardware &amp; Hand-Detection Video
                    </h3>
                    <p className="text-xs text-[#58296e]">
                      Arduino Uno LED self-test, live hand-raise demo, 16x2 LCD &amp; Teacher Portal
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 bg-white/85 text-xs font-semibold text-[#3b0764] hover:border-purple-400 hover:bg-white transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{data.dtiVideoUrl ? 'Replace Video' : 'Upload Video'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => void handleDtiVideoUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="aspect-[16/10] rounded-xl border border-purple-200/80 bg-[#190924] overflow-hidden flex items-center justify-center">
                {data.dtiVideoUrl ? (
                  <video
                    src={data.dtiVideoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain bg-[#190924]"
                  />
                ) : (
                  <p className="text-xs font-mono text-purple-200">
                    Upload DTI demonstration video
                  </p>
                )}
              </div>
            </div>

            {/* Hardware Architecture & Live Signal Flow Card (5 cols) */}
            <div className="lg:col-span-5 rounded-2xl border border-white/90 chrome-surface p-6 space-y-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6b21a8] to-[#ec4899] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#261033]">
                    Arduino Hardware Architecture
                  </h3>
                  <p className="text-xs text-[#58296e]">
                    Laptop Vision Input -&gt; Arduino Uno -&gt; LCD &amp; LED Array
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    step: '01 · Laptop Input',
                    title: 'Live Video Call Hand Detection',
                    desc: 'Detects raised student hands (S1–S4) in real time and transmits seat triggers via USB Serial.',
                  },
                  {
                    step: '02 · Controller',
                    title: 'Arduino Uno + Breadboard Array',
                    desc: 'Processes serial commands and drives digital LED status channels with instant test-sequence verification.',
                  },
                  {
                    step: '03 · Display & Web',
                    title: '16x2 LCD & SYGE Teacher Portal',
                    desc: 'Prints help requests (e.g. "Help Requests: S4,S1,S2,S3") in arrival order while updating the online teacher dashboard.',
                  },
                ].map((block) => (
                  <div
                    key={block.step}
                    className="rounded-xl border border-purple-200/80 bg-white/80 p-3.5 space-y-1"
                  >
                    <p className="text-[11px] font-mono text-[#7e22ce]">{block.step}</p>
                    <p className="text-sm font-semibold text-[#261033]">{block.title}</p>
                    <p className="text-xs text-[#4c1d6e] leading-relaxed">{block.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive 10-Slide DTI Presentation Deck Viewer */}
          <div className="rounded-2xl border border-white/90 chrome-surface p-6 sm:p-7 space-y-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7e22ce] to-[#ec4899] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Presentation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#261033]">{data.dtiDeck.title}</h3>
                  <p className="text-xs text-[#58296e]">{data.dtiDeck.subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {data.dtiDeck.fileUrl && data.dtiDeck.fileType === 'pdf' && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white/90 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setDtiDeckSlide((s) => Math.max(1, s - 1))}
                      disabled={dtiDeckSlide <= 1}
                      aria-label="Previous DTI slide"
                      className="w-7 h-7 rounded flex items-center justify-center text-[#3b0764] hover:bg-purple-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono text-[#3b0764] px-1.5 tabular-nums">
                      Slide {dtiDeckSlide} / {dtiDeckTotalSlides}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDtiDeckSlide((s) => Math.min(dtiDeckTotalSlides, s + 1))}
                      disabled={dtiDeckSlide >= dtiDeckTotalSlides}
                      aria-label="Next DTI slide"
                      className="w-7 h-7 rounded flex items-center justify-center text-[#3b0764] hover:bg-purple-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {data.dtiDeck.fileUrl && (
                  <a
                    href={data.dtiDeck.fileUrl}
                    download={data.dtiDeck.fileName || 'Smart_Electronics_Project_deck.pdf'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-purple-200 bg-white/90 text-xs font-semibold text-[#3b0764] hover:bg-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Deck</span>
                  </a>
                )}

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold hover:brightness-110 transition-all cursor-pointer shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{data.dtiDeck.fileUrl ? 'Replace Deck' : 'Upload PPT / PDF'}</span>
                  <input
                    type="file"
                    accept=".ppt,.pptx,.pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/pdf"
                    onChange={(e) => {
                      setDtiDeckSlide(1);
                      void handleDtiDeckUpload(e);
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-purple-200/80 bg-white overflow-hidden">
              {data.dtiDeck.fileUrl && data.dtiDeck.fileType === 'pdf' ? (
                <div className="w-full aspect-[16/9] max-h-[520px] bg-white">
                  <PdfPageCanvas
                    pdfUrl={data.dtiDeck.fileUrl}
                    pageNumber={dtiDeckSlide}
                    alt={`${data.dtiDeck.title} — Slide ${dtiDeckSlide}`}
                    onNumPages={(n) => setDtiDeckTotalSlides(n)}
                  />
                </div>
              ) : (
                <div className="p-8 text-center space-y-3">
                  <FileText className="w-8 h-8 mx-auto text-[#7e22ce]" />
                  <p className="text-sm font-semibold text-[#261033]">
                    {data.dtiDeck.fileName || 'DTI Presentation Deck'}
                  </p>
                </div>
              )}
            </div>

            {data.dtiDeck.fileUrl && data.dtiDeck.fileType === 'pdf' && dtiDeckTotalSlides > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: dtiDeckTotalSlides }, (_, i) => i + 1).map((slideNum) => (
                  <button
                    key={slideNum}
                    type="button"
                    onClick={() => setDtiDeckSlide(slideNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      dtiDeckSlide === slideNum
                        ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white shadow-sm'
                        : 'bg-white/80 border border-purple-200 text-[#4c1d6e] hover:bg-white'
                    }`}
                  >
                    Slide {slideNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* PROJECTS & ACTIVE DTI STUDIO */}
        <section id="projects" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 space-y-12 border-t border-purple-200/70">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[#7e22ce]">Projects &amp; College Builds</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight chrome-text text-balance">
                Hackathons, DTI &amp; AI Explorations
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/70 border border-purple-200/80 self-start md:self-auto"
            >
              {PROJECT_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={projectFilter === cat}
                  onClick={() => setProjectFilter(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    projectFilter === cat
                      ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white shadow-sm'
                      : 'text-[#58296e] hover:text-[#261033]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -5 }}
                className="group relative rounded-2xl border border-white/90 chrome-surface overflow-hidden hover:border-purple-300 shadow-[0_8px_28px_rgba(168,85,247,0.12)] transition-colors flex flex-col"
              >
                <div className="chrome-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent -translate-x-full" />
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  className="text-left flex flex-col h-full cursor-pointer"
                >
                  <div className="h-44 w-full border-b border-purple-200/60 bg-gradient-to-br from-pink-100/80 via-white/70 to-purple-100/80 relative overflow-hidden flex items-center justify-center">
                    {project.photoUrl ? (
                      <img
                        src={project.photoUrl}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#58296e] group-hover:text-[#261033] transition-colors">
                        <div className="group-hover:animate-spin-360">
                          <ChromeHeartSculpt variant="pink" className="w-12 h-11 opacity-90" />
                        </div>
                        <span className="text-xs font-mono text-[#7e22ce]">{project.badge}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4 w-full">
                    <div className="space-y-2">
                      <p className="text-xs font-mono tabular-nums text-[#7e22ce]">
                        {project.year} · {project.category}
                      </p>
                      <h3 className="text-lg font-semibold text-[#261033] group-hover:chrome-text">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#4c1d6e] leading-relaxed line-clamp-3">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-purple-200/60 flex items-center justify-between text-xs font-medium text-[#58296e]">
                      <span>Tap to open details &amp; photos</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              </motion.article>
            ))}
          </div>

          {/* Interactive DTI 5-Stage Explorer */}
          <div className="rounded-2xl border border-white/90 chrome-surface p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_rgba(168,85,247,0.12)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#7e22ce]">
                  Active Semester 1 Studio · UIT, Karnavati University
                </p>
                <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-[#261033]">
                  Design Thinking &amp; Innovation (DTI) Live Process
                </h3>
              </div>
              <span className="text-xs font-mono text-[#6b21a8]">
                Select any phase to inspect
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {dtiStages.map((stage, i) => (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setDtiStage(i)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    dtiStage === i
                      ? 'bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white border-transparent shadow-[0_8px_24px_rgba(168,85,247,0.28)]'
                      : 'bg-white/75 text-[#3b0764] border-purple-200/80 hover:border-purple-400 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-mono opacity-80">{stage.step}</p>
                  <p className="mt-1 text-sm font-semibold">{stage.name}</p>
                </button>
              ))}
            </div>

            <p className="text-sm text-[#4c1d6e] pt-2 border-t border-purple-200/70">
              <span className="font-semibold text-[#261033]">
                {dtiStages[dtiStage].step}. {dtiStages[dtiStage].name}:
              </span>{' '}
              {dtiStages[dtiStage].note}
            </p>
          </div>
        </section>

        {/* MOVING CERTIFICATES SHOWCASE */}
        <section
          id="certificates"
          className="border-t border-purple-200/70 bg-gradient-to-b from-white/40 via-purple-100/35 to-transparent py-16 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[#7e22ce]">
                SIH · LinkedIn Learning · University Credentials
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight chrome-text">
                Moving Certificate Vault
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCerts(-1)}
                aria-label="Scroll certificates left"
                className="w-10 h-10 rounded-lg border border-purple-200/90 bg-white/75 flex items-center justify-center text-[#4c1d6e] hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCerts(1)}
                aria-label="Scroll certificates right"
                className="w-10 h-10 rounded-lg border border-purple-200/90 bg-white/75 flex items-center justify-center text-[#4c1d6e] hover:bg-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shadow-sm"
              >
                + Add Certificate
              </button>
            </div>
          </div>

          <div ref={certScrollRef} className="overflow-x-auto px-6 lg:px-10">
            <div className="animate-cert-track gap-5 py-2">
              {[...data.certificates, ...data.certificates].map((cert, i) => (
                <motion.button
                  key={`${cert.id}-${i}`}
                  type="button"
                  whileHover={{ y: -4, scale: 1.01 }}
                  onClick={() => setActiveCert(cert)}
                  className="group w-[300px] sm:w-[330px] shrink-0 text-left rounded-2xl border border-white/90 bg-white/80 p-5 hover:border-purple-300 shadow-[0_8px_28px_rgba(168,85,247,0.12)] transition-colors cursor-pointer space-y-4"
                >
                  <div className="h-36 rounded-xl border border-purple-200/70 bg-gradient-to-br from-pink-100/70 via-white to-purple-100/70 overflow-hidden flex items-center justify-center relative">
                    {cert.imageUrl ? (
                      <img
                        src={cert.imageUrl}
                        alt={cert.title}
                        className="w-full h-full object-cover"
                      />
                    ) : cert.pdfUrl ? (
                      <div className="w-full h-full p-1.5 bg-white">
                        <PdfPageCanvas
                          pdfUrl={cert.pdfUrl}
                          pageNumber={1}
                          alt={cert.title}
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#58296e]">
                        <Award className="w-6 h-6 text-[#be185d]" strokeWidth={1.5} />
                        <span className="text-xs font-mono">{cert.issuer}</span>
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 text-[11px] font-mono text-[#6b21a8] bg-white/80 px-1.5 py-0.5 rounded">
                      {cert.date}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-mono text-[#7e22ce]">{cert.category}</p>
                    <h3 className="mt-1 text-base font-semibold text-[#261033] line-clamp-2">
                      {cert.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#58296e] line-clamp-2">
                      {cert.credentialNote}
                    </p>
                  </div>

                  <p className="text-xs font-medium text-[#58296e] group-hover:text-[#261033] flex items-center justify-between pt-2 border-t border-purple-200/60">
                    <span>Click to inspect or upload image</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </p>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE SKILLS, AI/ML & INTERNSHIP SPACE */}
        <section id="skills" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 space-y-14 border-t border-purple-200/70">
          <div>
            <p className="text-xs font-mono text-[#7e22ce]">
              Tap any skill to see what I am building
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight chrome-text">
              AI/ML Stack &amp; Capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skillGroups.map(({ group, items }) => (
              <div
                key={group}
                className="rounded-2xl border border-white/90 chrome-surface p-6 space-y-5 shadow-[0_8px_28px_rgba(168,85,247,0.12)]"
              >
                <div className="flex items-center justify-between border-b border-purple-200/70 pb-3">
                  <h3 className="text-lg font-semibold text-[#261033]">{group}</h3>
                  <ChromeFourPointStar variant="pink" className="w-4 h-4 opacity-90" />
                </div>

                <div className="space-y-2.5">
                  {items.map((skill) => (
                    <motion.button
                      key={skill.id}
                      type="button"
                      whileHover={{ x: 4 }}
                      onClick={() => setActiveSkill(skill)}
                      className="w-full text-left p-3.5 rounded-xl border border-purple-200/70 bg-white/75 hover:border-purple-400 hover:bg-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#261033]">{skill.name}</p>
                        <p className="text-xs text-[#6b21a8]">{skill.levelLabel}</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#7e22ce] shrink-0" />
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Internships, Milestones & Photo Spaces */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-[#7e22ce]">Journey &amp; Readiness</p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight chrome-text">
                  Experience &amp; Internships
                </h3>
              </div>

              <div className="divide-y divide-purple-200/70 border-y border-purple-200/70">
                {data.experiences.map((exp) => (
                  <div key={exp.id} className="py-5 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs font-mono text-[#7e22ce] tabular-nums">
                        {exp.period} · {exp.status}
                      </p>
                      <span className="text-xs text-[#6b21a8]">{exp.location}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#261033]">{exp.role}</h4>
                    <p className="text-xs text-[#6b21a8]">{exp.organization}</p>
                    <p className="text-sm text-[#4c1d6e] leading-relaxed">{exp.details}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-[#7e22ce]">
                  Upload photos directly or send more anytime
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight chrome-text">
                  Gallery &amp; Moments
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {data.photos.map((slot) => (
                  <div
                    key={slot.id}
                    className="group relative rounded-2xl border border-white/90 chrome-surface overflow-hidden flex flex-col justify-between min-h-[220px] hover:border-purple-300 shadow-[0_8px_28px_rgba(168,85,247,0.12)] transition-colors"
                  >
                    {slot.imageUrl ? (
                      <>
                        <img
                          src={slot.imageUrl}
                          alt={slot.title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#261033]/85 via-[#261033]/25 to-transparent" />
                      </>
                    ) : (
                      <div className="p-4 flex-1 flex items-center justify-center">
                        <div className="group-hover:animate-spin-360">
                          <ChromeHeartSculpt variant="pink" className="w-12 h-11 opacity-90" />
                        </div>
                      </div>
                    )}

                    <div className="relative z-10 p-4 space-y-2">
                      <p
                        className={`text-xs font-semibold ${
                          slot.imageUrl ? 'text-white' : 'text-[#261033]'
                        }`}
                      >
                        {slot.title}
                      </p>
                      {!slot.imageUrl && (
                        <p className="text-[11px] text-[#58296e] leading-snug">{slot.caption}</p>
                      )}
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/85 border border-purple-200 text-[11px] font-semibold text-[#3b0764] hover:bg-[#581c87] hover:text-white transition-colors cursor-pointer">
                        <ImagePlus className="w-3 h-3" />
                        <span>{slot.imageUrl ? 'Replace' : 'Add Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoSlotUpload(slot.id, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONNECT & INQUIRY SECTION */}
        <section id="contact" className="border-t border-purple-200/70 bg-white/35">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="w-fit animate-spin-360-slow">
                <ChromeHeartSculpt variant="pink" className="w-14 h-12" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight chrome-text text-balance">
                Let’s collaborate &amp; build something remarkable.
              </h2>
              <p className="text-sm sm:text-base text-[#4c1d6e] leading-relaxed">
                Open to AI/ML internships, college hackathon collaborations, and innovative software
                projects.
              </p>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-purple-200/90 bg-white/80 text-xs font-mono text-[#3b0764] hover:border-purple-400 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied {data.email}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{data.email}</span>
                  </>
                )}
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/90 chrome-surface p-6 sm:p-8 shadow-[0_12px_36px_rgba(168,85,247,0.12)]">
                {contactSent ? (
                  <div className="py-8 space-y-3">
                    <h3 className="text-2xl font-semibold chrome-text">Message Saved</h3>
                    <p className="text-sm text-[#4c1d6e]">
                      Thank you for reaching out to {data.name}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSent(false)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-purple-300 bg-white text-[#3b0764] hover:bg-purple-50 cursor-pointer"
                    >
                      Send Another Note
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="c-name" className="block text-xs text-[#4c1d6e] mb-1.5">
                          Name
                        </label>
                        <input
                          ref={contactInputRef}
                          id="c-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-purple-200 bg-white/85 text-[#261033] focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-email" className="block text-xs text-[#4c1d6e] mb-1.5">
                          Email
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-purple-200 bg-white/85 text-[#261033] focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-note" className="block text-xs text-[#4c1d6e] mb-1.5">
                        Message
                      </label>
                      <textarea
                        id="c-note"
                        rows={4}
                        value={contactNote}
                        onChange={(e) => setContactNote(e.target.value)}
                        placeholder="Internship opportunity, hackathon team-up, or collaboration note..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-purple-200 bg-white/85 text-[#261033] focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    </div>

                    {contactError && (
                      <p role="alert" className="text-xs text-rose-700">
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="px-6 py-3 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all cursor-pointer shadow-sm"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-purple-200/70 bg-white/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#58296e]">
          <p>
            © {new Date().getFullYear()} {data.name} · {data.university}
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={data.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#261033] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={data.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#261033] transition-colors"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="hover:text-[#261033] underline underline-offset-4 transition-colors cursor-pointer"
            >
              Edit &amp; Upload Content
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Popups */}
      <HighlightModal
        highlight={activeHighlight}
        onClose={() => setActiveHighlight(null)}
        onNavigate={scrollToSection}
      />
      <ProjectPopup
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onUploadPhoto={handleProjectPhotoUpload}
      />
      <CertificateModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
        onUploadImage={handleCertImageUpload}
      />
      <SkillModal skill={activeSkill} onClose={() => setActiveSkill(null)} />

      {/* Fullscreen Zoom Modal for BeltGuard AI 3D Circuit Blueprint */}
      {blueprintZoomOpen && data.sihBlueprintUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setBlueprintZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e1045]/60 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl border border-purple-200 bg-[#fdf4ff] p-3 sm:p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs sm:text-sm font-semibold text-[#261033]">
                BeltGuard AI — 3D Circuit Design &amp; ESP32 Multi-Sensor Architecture
              </p>
              <button
                type="button"
                onClick={() => setBlueprintZoomOpen(false)}
                aria-label="Close blueprint preview"
                className="w-9 h-9 rounded-lg border border-purple-200 flex items-center justify-center text-[#3b0764] hover:bg-purple-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={data.sihBlueprintUrl}
              alt="BeltGuard AI 3D Circuit Design Blueprint"
              className="w-full max-h-[78vh] object-contain rounded-xl bg-white"
            />
          </div>
        </div>
      )}

      {/* Studio Editor Drawer */}
      <EditPortfolioDrawer
        isOpen={editorOpen}
        data={data}
        onClose={() => setEditorOpen(false)}
        onUpdate={setData}
        onReset={() => {
          setData(RICHA_PORTFOLIO_DEFAULT);
          window.localStorage.removeItem(STORAGE_KEY);
          void clearMediaBlobs();
        }}
      />
    </div>
  );
}
