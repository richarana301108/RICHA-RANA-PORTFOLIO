export type ProjectCategory = 'Hackathon' | 'Design Thinking' | 'AI & ML';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  badge: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  highlights: string[];
  photoUrl?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: 'Hackathon' | 'LinkedIn Learning' | 'Academic & DTI' | 'Open Slot';
  credentialNote: string;
  skills: string[];
  imageUrl?: string;
  pdfUrl?: string;
}

export interface SkillNode {
  id: string;
  name: string;
  group: 'AI & Machine Learning' | 'Core Engineering' | 'Design & Innovation';
  levelLabel: string;
  focus: string;
  appliedIn: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  status: string;
  details: string;
}

export interface PhotoSlot {
  id: string;
  title: string;
  caption: string;
  imageUrl?: string;
}

export interface SihVideoItem {
  id: string;
  title: string;
  caption: string;
  videoUrl?: string;
  fileName?: string;
}

export interface SihDeckItem {
  title: string;
  subtitle: string;
  fileName?: string;
  fileUrl?: string;
  fileType?: 'pdf' | 'ppt';
}

export interface HeroHighlight {
  id: string;
  kicker: string;
  title: string;
  metric: string;
  summary: string;
  details: string[];
  actionLabel: string;
  targetSection: string;
}

export interface PortfolioState {
  name: string;
  headline: string;
  degreeLine: string;
  university: string;
  semester: string;
  location: string;
  bio: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  portraitUrl?: string;
  sparklesEnabled: boolean;
  highlights: HeroHighlight[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  skills: SkillNode[];
  experiences: ExperienceItem[];
  photos: PhotoSlot[];
  sihVideos: SihVideoItem[];
  sihDeck: SihDeckItem;
  sihBlueprintUrl?: string;
  dtiVideoUrl?: string;
  dtiVideoName?: string;
  dtiDeck: SihDeckItem;
}
