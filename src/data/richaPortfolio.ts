import type { PortfolioState } from '../types';

export const RICHA_PORTFOLIO_DEFAULT: PortfolioState = {
  name: 'Richa Rana',
  headline: 'Engineering intelligent systems with clarity, poise, and human-centered craft.',
  degreeLine: 'B.Tech CSE · Specialization in AI & ML',
  university: 'Karnavati University · UIT (United Institute of Technology)',
  semester: 'Learning Year 1 · Sem 1',
  location: 'Gujarat, India',
  bio: 'I am a first-year Computer Science & Engineering undergraduate specializing in Artificial Intelligence and Machine Learning at Karnavati University. From placing in the Top 52 at the Smart India Hackathon to building my active Design Thinking & Innovation (DTI) project and completing industry certifications on LinkedIn Learning, I love turning ambitious ideas into thoughtful, living technology.',
  email: 'richarana301108@gmail.com',
  linkedinUrl: 'https://www.linkedin.com',
  githubUrl: 'https://github.com',
  sparklesEnabled: true,
  highlights: [
    {
      id: 'sih-52',
      kicker: 'National Hackathon',
      title: 'Smart India Hackathon',
      metric: 'Top 52',
      summary:
        'Built an Iron Ore Transfer Belt System with Team RuptureX at Smart India Hackathon 2026, advancing into the Top 52.',
      details: [
        'Engineered an iron ore transfer belt solution with Team RuptureX at Karnavati University.',
        'Focused on reliable bulk ore transfer flow, industrial feasibility, and team pitch delivery.',
        'Earned official Smart India Hackathon 2026 Certificate of Appreciation in Semester 1.',
      ],
      actionLabel: 'Open SIH 3D Model, Videos & PPT',
      targetSection: '#sih-showcase',
    },
    {
      id: 'dti-project',
      kicker: 'Active College Build',
      title: 'SYGE · DTI Smart Electronics',
      metric: 'DTI Lab',
      summary:
        'Built an Arduino Uno + Laptop + 16x2 LCD & LED classroom hand-raise detection system for DTI.',
      details: [
        'Detects student hand raises over a live video call on laptop and transmits serial triggers.',
        'Arduino Uno drives a 4-LED array and 16x2 LCD showing help requests (S4, S1, S2, S3) in exact arrival order.',
        'Syncs simultaneously with the SYGE Teacher Web Dashboard for real-time classroom visibility.',
      ],
      actionLabel: 'Open DTI 3D Model, Video & PPT',
      targetSection: '#dti-showcase',
    },
    {
      id: 'aiml-track',
      kicker: 'CSE Specialization',
      title: 'AI & Machine Learning',
      metric: 'Sem 1',
      summary:
        'Building a strong mathematical and computational foundation in Python, data structures, and applied AI.',
      details: [
        'Exploring supervised learning intuition, neural network building blocks, and prompt engineering.',
        'Pairing university CSE coursework with self-paced LinkedIn Learning AI tracks.',
        'Experimenting with interactive front-end interfaces that make AI approachable.',
      ],
      actionLabel: 'View AI & Tech Skills',
      targetSection: '#skills',
    },
    {
      id: 'certs-vault',
      kicker: 'Verified Credentials',
      title: 'Certificates & Learning',
      metric: '04+',
      summary:
        'Official SIH 2026 Team RuptureX certificate alongside verified LinkedIn Learning credentials.',
      details: [
        'Preliminary Smart India Hackathon 2026 — Team RuptureX (KU-SIH36H-ACH-2026-0312)',
        'LinkedIn Learning — Complete Guide to C Programming Foundations (Nov 21, 2026)',
        'LinkedIn Learning — Leadership through Feedback (Nov 15, 2026)',
        'Dedicated space ready to upload additional certificates and badges.',
      ],
      actionLabel: 'Open Certificate Vault',
      targetSection: '#certificates',
    },
  ],
  projects: [
    {
      id: 'project-sih',
      title: 'BeltGuard AI — Iron Ore Transfer Belt (Team RuptureX)',
      subtitle: 'SIH26008 · Preliminary Smart India Hackathon 2026 · Karnavati University',
      category: 'Hackathon',
      year: '2026',
      badge: 'Top 52 Finalist',
      summary:
        'Built BeltGuard AI with Team RuptureX for PS SIH26008: an intelligent iron ore conveyor belt health monitoring system combining ESP32 multi-sensor fusion with OpenCV + YOLO computer vision.',
      challenge:
        'Manual inspection rounds miss belt joint ruptures, misalignment, and overheating between checks on high-throughput iron ore mining conveyors.',
      approach:
        'Paired an overhead USB inspection camera (OpenCV + YOLO) with ESP32 data acquisition—ADXL345 vibration, INA219 motor current, dual VL53L0X alignment, MLX90614 IR temperature, and rotary encoder—feeding live React dashboard alerts and relay motor stop.',
      outcome:
        'Ranked Top 52 at Karnavati University’s SIH 2026 sprint and received official Certificate of Appreciation (ID: KU-SIH36H-ACH-2026-0312).',
      highlights: ['BeltGuard AI', 'ESP32 + OpenCV/YOLO', 'Team RuptureX', 'SIH26008'],
      photoUrl: '/assets/aistudio/PHOTO-2026-08-29-11-59-07_17ed926e.jpg',
    },
    {
      id: 'project-dti',
      title: 'SYGE — Smart Electronics Classroom System (DTI)',
      subtitle: 'Karnavati University · Semester 1 Design Thinking & Innovation',
      category: 'Design Thinking',
      year: '2026',
      badge: 'Live Hardware Demo',
      summary:
        'Arduino-based smart classroom system that detects live hand raises during video calls and responds instantly across a 4-LED breadboard array, a 16x2 LCD queue display, and the SYGE Teacher Dashboard.',
      challenge:
        'Helping instructors spot student help requests immediately in hybrid or noisy classroom setups without missing who raised their hand first.',
      approach:
        'Paired laptop computer-vision hand-raise detection with an Arduino Uno microcontroller, breadboard LED array, 16x2 character LCD queue readout (S4, S1, S2, S3), and a live SYGE web dashboard.',
      outcome:
        'Validated end-to-end with live LED self-test sequences ("ALL LEDs ON / TEST SUCCESS"), real-time hand demonstration tests, and FIFO help-request queueing.',
      highlights: ['SYGE Smart Classroom', 'Arduino Uno', '16x2 LCD & LEDs', 'Live Hand Detection'],
    },
    {
      id: 'project-aiml-lab',
      title: 'Foundational AI & Interactive Model Sandbox',
      subtitle: 'CSE (AI/ML) Self-Directed Exploration',
      category: 'AI & ML',
      year: '2026',
      badge: 'AI / ML Lab',
      summary:
        'Hands-on exploration combining Python fundamentals, machine learning concepts from LinkedIn Learning, and responsive UI experiments.',
      challenge:
        'Bridging theoretical Semester 1 computer science concepts with tangible, interactive visual demonstrations.',
      approach:
        'Documenting core ML concepts—classification, feature scaling, and prompt workflows—while building clean, interactive web experiences.',
      outcome:
        'Establishing an early technical portfolio foundation ahead of upcoming internships and research projects.',
      highlights: ['Python Foundations', 'ML Intuition', 'Prompt Engineering', 'Interactive UI'],
    },
  ],
  certificates: [
    {
      id: 'cert-sih',
      title: 'Preliminary Smart India Hackathon 2026 — Team RuptureX',
      issuer: 'Smart India Hackathon · Karnavati University & MoE’s Innovation Cell',
      date: '10–11 Sept 2026',
      category: 'Hackathon',
      credentialNote:
        'Certificate of Appreciation (ID: KU-SIH36H-ACH-2026-0312) — Team RuptureX, nominated at Karnavati University & ranked Top 52.',
      skills: ['Team RuptureX', 'SIH 2026', 'KU-SIH36H-ACH-2026-0312'],
      imageUrl: '/assets/aistudio/sih_certificate_rupturex.png',
      pdfUrl: '/assets/aistudio/Richa_Rana_-_RuptureX_390e90b2.pdf',
    },
    {
      id: 'cert-li-ai',
      title: 'Leadership through Feedback',
      issuer: 'LinkedIn Learning',
      date: '15 Nov 2026',
      category: 'LinkedIn Learning',
      credentialNote:
        'Completed by Richa Rana (1h 21m) · Certificate ID: 20e5a0f2cb66b3aaf3119a590d49ac9ca67e7f3be16dafa63628628ee060a705',
      skills: ['Constructive Feedback', 'Leadership', 'Team Collaboration'],
      pdfUrl: '/assets/aistudio/RICHA_RANA_LINKEDIN_LEARNING_CERTIFICATE__154224e8.pdf',
    },
    {
      id: 'cert-li-py',
      title: 'Complete Guide to C Programming Foundations',
      issuer: 'LinkedIn Learning',
      date: '21 Nov 2026',
      category: 'LinkedIn Learning',
      credentialNote:
        'Completed by Richa Rana (5h 52m) · Certificate ID: 513738906e5551dc926e5b26a645f55c3d1a3ae25e1e67c09f84f9fcf23d607f',
      skills: ['C (Programming Language)', 'Programming Foundations', 'Core Logic'],
      pdfUrl: '/assets/aistudio/RICHA_RANA_LINKEDIN_CERTIFICATE__KU202602408_88859391.pdf',
    },
    {
      id: 'cert-dti-ku',
      title: 'Design Thinking & Innovation Studio',
      issuer: 'Karnavati University',
      date: '2026',
      category: 'Academic & DTI',
      credentialNote: 'Active studio participation in human-centered research, ideation, and prototyping.',
      skills: ['Design Thinking', 'User Research', 'Prototyping'],
    },
    {
      id: 'cert-slot-open',
      title: 'Upcoming Certification / Workshop',
      issuer: 'Ready for Upload',
      date: '2026–2027',
      category: 'Open Slot',
      credentialNote: 'Dedicated space reserved for upcoming LinkedIn Learning, Google, or university certificates.',
      skills: ['Upload Image', 'Add Credential'],
    },
  ],
  skills: [
    {
      id: 'skill-python',
      name: 'Python & Core Logic',
      group: 'AI & Machine Learning',
      levelLabel: 'Active Foundation',
      focus: 'Writing clean algorithmic scripts, functions, and structured data exercises.',
      appliedIn: 'LinkedIn Learning tracks & Semester 1 CSE lab work.',
    },
    {
      id: 'skill-ml-concepts',
      name: 'Machine Learning Intuition',
      group: 'AI & Machine Learning',
      levelLabel: 'Specializing',
      focus: 'Supervised vs. unsupervised paradigms, data preparation, and model evaluation metrics.',
      appliedIn: 'AI/ML specialization coursework & SIH ideation.',
    },
    {
      id: 'skill-prompt',
      name: 'Generative AI & Prompt Systems',
      group: 'AI & Machine Learning',
      levelLabel: 'Hands-On',
      focus: 'Structured prompting, workflow automation, and designing reliable AI-assisted user flows.',
      appliedIn: 'Rapid prototyping and hackathon concept validation.',
    },
    {
      id: 'skill-data',
      name: 'Data Handling & Analysis',
      group: 'AI & Machine Learning',
      levelLabel: 'Building',
      focus: 'Cleaning datasets, spotting patterns, and framing quantitative insights clearly.',
      appliedIn: 'DTI user survey synthesis & AI foundations.',
    },
    {
      id: 'skill-c-cpp',
      name: 'C / Problem Solving',
      group: 'Core Engineering',
      levelLabel: 'Semester 1 Core',
      focus: 'Memory basics, loops, arrays, and disciplined debugging habits.',
      appliedIn: 'Karnavati University B.Tech CSE curriculum.',
    },
    {
      id: 'skill-web',
      name: 'Interactive Web & UI',
      group: 'Core Engineering',
      levelLabel: 'Creative Build',
      focus: 'Crafting responsive, motion-rich web experiences that feel tactile and memorable.',
      appliedIn: 'Personal portfolio & project showcase prototypes.',
    },
    {
      id: 'skill-git',
      name: 'Git & Collaborative Workflow',
      group: 'Core Engineering',
      levelLabel: 'Active',
      focus: 'Version control fundamentals and structured team collaboration.',
      appliedIn: 'Hackathon sprints & college group builds.',
    },
    {
      id: 'skill-dti',
      name: 'Design Thinking (DTI)',
      group: 'Design & Innovation',
      levelLabel: 'Active Project',
      focus: 'Empathy interviews, problem definition, crazy-8 ideation, and iterative prototyping.',
      appliedIn: 'Karnavati University Semester 1 DTI project.',
    },
    {
      id: 'skill-pitch',
      name: 'Storytelling & Pitching',
      group: 'Design & Innovation',
      levelLabel: 'Top 52 Tested',
      focus: 'Distilling technical solutions into crisp narratives for juries and mentors.',
      appliedIn: 'Smart India Hackathon Top 52 evaluation.',
    },
  ],
  experiences: [
    {
      id: 'exp-sih',
      period: '2026 · Sem 1',
      role: 'Team RuptureX — Iron Ore Transfer Belt (Top 52)',
      organization: 'Smart India Hackathon 2026',
      location: 'Karnavati University · National Track',
      status: 'Completed Milestone',
      details:
        'Engineered an iron ore transfer belt system with Team RuptureX during the 36-hour SIH 2026 sprint, advancing into the Top 52.',
    },
    {
      id: 'exp-dti',
      period: '2026 · Ongoing',
      role: 'Design Thinking & Innovation Builder',
      organization: 'Karnavati University — DTI Studio',
      location: 'Gujarat, India',
      status: 'Active Project',
      details:
        'Leading user discovery, framing problem statements, and building an interactive college innovation prototype.',
    },
    {
      id: 'exp-internship',
      period: 'Upcoming · 2027',
      role: 'AI / ML & Software Engineering Internships',
      organization: 'Open for Summer / Remote Opportunities',
      location: 'India / Remote',
      status: 'Space Reserved',
      details:
        'Eager to contribute curiosity, fast learning, and AI/ML enthusiasm to real-world engineering teams. Future internship records and offer highlights can be added right here.',
    },
  ],
  photos: [
    {
      id: 'photo-campus',
      title: 'Karnavati University Moments',
      caption: 'Space reserved for campus life, CSE labs, and DTI team snapshots.',
    },
    {
      id: 'photo-sih',
      title: 'SIH 2026 · Team RuptureX',
      caption: 'Space reserved for our Iron Ore Transfer Belt build and SIH presentation moments.',
    },
    {
      id: 'photo-dti',
      title: 'DTI Prototype & Sketches',
      caption: 'Space reserved for Design Thinking empathy boards and prototype photos.',
    },
  ],
  sihVideos: [
    {
      id: 'sih-vid-1',
      title: 'BeltGuard AI — Working Iron Ore Belt Testbed',
      caption: 'Physical motor-driven conveyor belt hardware build filmed during SIH 2026 prototyping.',
      videoUrl: '/assets/aistudio/VIDEO-2026-09-05-19-28-57_4fc99866.mp4',
      fileName: 'VIDEO-2026-09-05-19-28-57.mp4',
    },
    {
      id: 'sih-vid-2',
      title: 'Additional Sensor Run / Field Test Clip',
      caption: 'Space reserved for an extra prototype angle, sensor dashboard run, or team demo.',
    },
  ],
  sihDeck: {
    title: 'BeltGuard AI — Team RuptureX (SIH26008)',
    subtitle: 'Official Smart India Hackathon 2026 Presentation Deck (6 Slides)',
    fileName: 'BeltGuard_AI_SIH2026_impact_revision.pdf',
    fileUrl: '/assets/aistudio/BeltGuard_AI_SIH2026_impact_revision_d28dee90.pdf',
    fileType: 'pdf',
  },
  sihBlueprintUrl: '/assets/aistudio/PHOTO-2026-08-29-11-59-07_17ed926e.jpg',
  dtiVideoUrl: '/assets/aistudio/VID_20261125_175956_979_bsl_3ef2160d.mp4',
  dtiVideoName: 'VID_20261125_175956_979_bsl.mp4',
  dtiDeck: {
    title: 'Smart Electronics Project — SYGE (Arduino Based System)',
    subtitle: 'Design Thinking & Innovation (DTI) Presentation Deck (10 Slides)',
    fileName: 'Smart_Electronics_Project_deck.pdf',
    fileUrl: '/assets/aistudio/Smart_Electronics_Project_deck_b1afadf7.pdf',
    fileType: 'pdf',
  },
};
