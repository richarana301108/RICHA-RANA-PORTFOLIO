import { useEffect, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Download, ImagePlus, X } from 'lucide-react';
import type { CertificateItem, HeroHighlight, ProjectItem, SkillNode } from '../types';
import { ChromeFourPointStar, ChromeHeartSculpt } from './ChromeMotifs';
import { PdfPageCanvas } from './PdfPageCanvas';

function readFileAsDataUrl(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') onDone(reader.result);
  };
  reader.readAsDataURL(file);
}

/* 1. Hero Highlight Popup */
interface HighlightModalProps {
  highlight: HeroHighlight | null;
  onClose: () => void;
  onNavigate: (selector: string) => void;
}

export function HighlightModal({ highlight, onClose, onNavigate }: HighlightModalProps) {
  useEffect(() => {
    if (!highlight) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [highlight, onClose]);

  return (
    <AnimatePresence>
      {highlight && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e1045]/45 backdrop-blur-md p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-purple-200/80 bg-[#fdf4ff] p-6 sm:p-8 shadow-2xl space-y-6 text-[#261033]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#7e22ce]">
                  {highlight.kicker} · {highlight.metric}
                </p>
                <h3 className="mt-1.5 font-display text-3xl font-semibold chrome-text">
                  {highlight.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close popup"
                className="w-10 h-10 rounded-lg border border-purple-200/80 flex items-center justify-center text-[#4c1d6e] hover:bg-purple-100/70 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#4c1d6e] leading-relaxed">{highlight.summary}</p>

            <ul className="space-y-3 border-t border-purple-200/70 pt-4">
              {highlight.details.map((line) => (
                <li key={line} className="flex items-start gap-3 text-sm text-[#3b1554]">
                  <ChromeFourPointStar variant="pink" className="w-3.5 h-3.5 mt-1 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(highlight.targetSection);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] rounded-lg hover:brightness-110 transition-all cursor-pointer"
              >
                <span>{highlight.actionLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 2. Project Case Study Popup */
interface ProjectPopupProps {
  project: ProjectItem | null;
  onClose: () => void;
  onUploadPhoto: (projectId: string, dataUrl: string) => void;
}

export function ProjectPopup({ project, onClose, onUploadPhoto }: ProjectPopupProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project) return;
    readFileAsDataUrl(file, (url) => onUploadPhoto(project.id, url));
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e1045]/50 backdrop-blur-md p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-purple-200/80 bg-[#fdf4ff] shadow-2xl text-[#261033]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 sm:px-8 py-4 bg-[#fdf4ff]/95 backdrop-blur-md border-b border-purple-200/70">
              <div className="text-xs font-mono tabular-nums text-[#7e22ce]">
                {project.year} · {project.category} · {project.badge}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project popup"
                className="w-10 h-10 rounded-lg border border-purple-200/80 flex items-center justify-center text-[#4c1d6e] hover:bg-purple-100/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Project Photo / Upload Space */}
              <div className="relative rounded-xl border border-purple-200/80 bg-gradient-to-br from-pink-100/70 via-white to-purple-100/70 overflow-hidden min-h-[200px] flex items-center justify-center">
                {project.photoUrl ? (
                  <img
                    src={project.photoUrl}
                    alt={project.title}
                    className="w-full max-h-[320px] object-cover"
                  />
                ) : (
                  <div className="py-10 px-6 text-center space-y-2">
                    <ChromeHeartSculpt variant="pink" className="w-14 h-12 mx-auto opacity-90" />
                    <p className="text-xs text-[#58296e]">
                      Space reserved for {project.title} snapshot or prototype slide
                    </p>
                  </div>
                )}
                <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 border border-purple-300/80 text-xs font-semibold text-[#3b0764] hover:bg-[#581c87] hover:text-white transition-colors cursor-pointer shadow-sm">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{project.photoUrl ? 'Replace Photo' : 'Attach Photo'}</span>
                  <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
                </label>
              </div>

              <div>
                <h3 className="font-display text-3xl font-semibold chrome-text">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-[#7e22ce]">{project.subtitle}</p>
                <p className="mt-4 text-sm sm:text-base text-[#3b1554] leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-purple-200/70">
                <div>
                  <p className="text-xs font-semibold text-[#261033]">Challenge</p>
                  <p className="mt-2 text-sm text-[#4c1d6e] leading-relaxed">{project.challenge}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#261033]">Approach</p>
                  <p className="mt-2 text-sm text-[#4c1d6e] leading-relaxed">{project.approach}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-purple-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#7e22ce]">Outcome</p>
                  <p className="mt-1 text-sm font-medium text-[#261033]">{project.outcome}</p>
                </div>
                <p className="text-xs font-mono text-[#6b21a8] shrink-0">
                  {project.highlights.join(' · ')}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 3. Certificate Lightbox Modal */
interface CertificateModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
  onUploadImage: (certId: string, dataUrl: string) => void;
}

export function CertificateModal({
  certificate,
  onClose,
  onUploadImage,
}: CertificateModalProps) {
  useEffect(() => {
    if (!certificate) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certificate, onClose]);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !certificate) return;
    readFileAsDataUrl(file, (url) => onUploadImage(certificate.id, url));
  };

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e1045]/50 backdrop-blur-md p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-purple-200/80 bg-[#fdf4ff] p-6 sm:p-8 shadow-2xl space-y-6 text-[#261033]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono tabular-nums text-[#7e22ce]">
                  {certificate.category} · {certificate.date}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold chrome-text">
                  {certificate.title}
                </h3>
                <p className="mt-1 text-sm text-[#58296e]">{certificate.issuer}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate"
                className="w-10 h-10 rounded-lg border border-purple-200/80 flex items-center justify-center text-[#4c1d6e] hover:bg-purple-100/70 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-xl border border-purple-200/80 bg-gradient-to-br from-pink-100/70 via-white to-purple-100/70 overflow-hidden min-h-[240px] flex items-center justify-center">
              {certificate.imageUrl ? (
                <img
                  src={certificate.imageUrl}
                  alt={certificate.title}
                  className="w-full max-h-[380px] object-contain"
                />
              ) : certificate.pdfUrl ? (
                <div className="w-full h-[360px] p-3">
                  <PdfPageCanvas
                    pdfUrl={certificate.pdfUrl}
                    pageNumber={1}
                    alt={certificate.title}
                  />
                </div>
              ) : (
                <div className="py-12 px-6 text-center space-y-3">
                  <ChromeHeartSculpt variant="pink" className="w-16 h-14 mx-auto" />
                  <p className="font-display text-xl text-[#261033]">{certificate.issuer}</p>
                  <p className="text-xs text-[#58296e] max-w-sm mx-auto">
                    Upload your official certificate image or screenshot here to display it in full resolution.
                  </p>
                </div>
              )}

              <div className="absolute bottom-3 right-3 flex flex-wrap items-center gap-2">
                {certificate.pdfUrl && (
                  <a
                    href={certificate.pdfUrl}
                    download={`${certificate.title.replace(/[^a-z0-9]+/gi, '_')}.pdf`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/95 border border-purple-200 text-[#3b0764] text-xs font-semibold hover:bg-purple-50 transition-all shadow-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                )}
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#581c87] via-[#be185d] to-[#6b21a8] text-white text-xs font-semibold hover:brightness-110 transition-all cursor-pointer shadow-lg">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{certificate.imageUrl || certificate.pdfUrl ? 'Update Certificate Image' : 'Upload Certificate Photo'}</span>
                  <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
                </label>
              </div>
            </div>

            <div className="space-y-2 border-t border-purple-200/70 pt-4">
              <p className="text-sm text-[#3b1554] leading-relaxed">{certificate.credentialNote}</p>
              <p className="text-xs font-mono text-[#7e22ce]">
                Focus: {certificate.skills.join(' · ')}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 4. Skill Detail Popup */
interface SkillModalProps {
  skill: SkillNode | null;
  onClose: () => void;
}

export function SkillModal({ skill, onClose }: SkillModalProps) {
  useEffect(() => {
    if (!skill) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [skill, onClose]);

  return (
    <AnimatePresence>
      {skill && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e1045]/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-purple-200/80 bg-[#fdf4ff] p-6 shadow-2xl space-y-4 text-[#261033]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#7e22ce]">
                  {skill.group} · {skill.levelLabel}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold chrome-text">
                  {skill.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close skill popup"
                className="w-9 h-9 rounded-lg border border-purple-200/80 flex items-center justify-center text-[#4c1d6e] hover:bg-purple-100/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#3b1554] leading-relaxed">{skill.focus}</p>

            <div className="pt-3 border-t border-purple-200/70">
              <p className="text-xs text-[#7e22ce]">Applied In</p>
              <p className="mt-1 text-sm font-medium text-[#261033]">{skill.appliedIn}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
