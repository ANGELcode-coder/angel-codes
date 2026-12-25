import { DEV_TO_URL, GITHUB_URL, LINKEDIN_URL } from "./site";

export const personalInfo = {
  name: "Angel Zee Ngoh",
  tagline:
    "Computer Engineering graduate and full-stack engineer building secure, scalable banking and fintech systems, from REST APIs and databases to production deployments.",
  email: "ngohangelzee@gmail.com",
  phone: "+237 681 286 500",
  location: "Yaoundé, Cameroon",
  roles: [
    "Software Engineering Professional",
    "Full-Stack Developer",
    "Backend & REST API Engineer",
    "Banking Technology Enthusiast",
  ],
  social: {
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    devto: DEV_TO_URL,
    email: "mailto:ngohangelzee@gmail.com",
  },
};

export const statistics = [
  { label: "Certificates", value: 24, suffix: "+" },
  { label: "Projects Shipped", value: 18, suffix: "+" },
  { label: "Years Building", value: 3, suffix: "+" },
  { label: "Passion", value: 100, suffix: "%" },
];

export const featuredTech = [
  { name: "MongoDB", icon: "SiMongodb" },
  { name: "Express.js", icon: "SiExpress" },
  { name: "React", icon: "SiReact" },
  { name: "Node.js", icon: "SiNodedotjs" },
  { name: "Next.js", icon: "SiNextdotjs" },
  { name: "TypeScript", icon: "SiTypescript" },
  { name: "Java", icon: "FaJava" },
  { name: "Python", icon: "SiPython" },
  { name: "PostgreSQL", icon: "SiPostgresql" },
  { name: "Tailwind", icon: "SiTailwindcss" },
  { name: "Docker", icon: "SiDocker" },
  { name: "Git", icon: "SiGit" },
  { name: "Vercel", icon: "SiVercel" },
  { name: "React Native", icon: "SiReact" },
];

export const mernStack = [
  { name: "MongoDB", icon: "SiMongodb" },
  { name: "Express.js", icon: "SiExpress" },
  { name: "React", icon: "SiReact" },
  { name: "Node.js", icon: "SiNodedotjs" },
] as const;

export const skillCategories = [
  {
    title: "Languages",
    icon: "code",
    skills: ["JavaScript", "TypeScript", "Python", "PHP", "Java", "Kotlin", "SQL"],
    color: "#4F46E5",
  },
  {
    title: "Frontend",
    icon: "layout",
    skills: ["React", "Next.js", "Vite", "Tailwind CSS", "Bootstrap", "HTML/CSS", "Framer Motion"],
    color: "#E11D48",
  },
  {
    title: "Backend",
    icon: "server",
    skills: ["MERN Stack", "Node.js", "Express.js", "NestJS", "REST APIs", "JWT Auth", "RBAC", "Python"],
    color: "#4F46E5",
  },
  {
    title: "Databases",
    icon: "database",
    skills: ["MongoDB", "PostgreSQL", "MySQL", "Supabase", "Database Design"],
    color: "#E11D48",
  },
  {
    title: "Mobile",
    icon: "smartphone",
    skills: ["React Native", "Expo", "Android Studio", "Kotlin"],
    color: "#4F46E5",
  },
  {
    title: "AI & Prompt Engineering",
    icon: "sparkles",
    skills: [
      "Generative AI", "Prompt Engineering", "Google Gemini", "Vertex AI",
      "TensorFlow", "Pandas", "Scikit-learn", "Google Colab",
    ],
    color: "#E11D48",
  },
  {
    title: "Cloud & Deployment",
    icon: "cloud",
    skills: ["Vercel", "Netlify", "Railway", "Docker", "Linux", "Firebase"],
    color: "#4F46E5",
  },
  {
    title: "Tools & Methods",
    icon: "wrench",
    skills: ["Git", "GitHub", "VS Code", "Postman", "DBeaver", "Figma", "Agile", "Technical Writing"],
    color: "#E11D48",
  },
] as const;

export const experiences = [
  {
    title: "Software Developer",
    company: "Digimark Consulting SARL",
    period: "2025 - Present",
    location: "Yaoundé, Cameroon",
    achievements: [
      "Develop and support full-stack and MERN software solutions spanning frontend interfaces, backend services, databases and APIs",
      "Work across authentication, application workflows, testing, debugging and technical documentation",
      "Contribute to management platforms, dashboards and internal digital solutions using Git/GitHub and modern tooling",
    ],
    technologies: ["React", "Next.js", "Node.js", "Express.js", "MongoDB", "NestJS", "PostgreSQL", "Docker"],
  },
  {
    title: "Engineering Intern",
    company: "NFC Bank SA",
    period: "Jul - Sep 2025",
    location: "Cameroon",
    achievements: [
      "Completed an engineering internship inside a live banking environment, gaining hands-on exposure to enterprise technology workflows",
      "Gained professional familiarity with the operational context in which secure, reliable digital banking systems are delivered",
      "Applied software engineering practices such as requirements, testing, deployment discipline and documentation within a regulated organisation",
    ],
    technologies: ["Banking Systems", "Secure Development", "Enterprise Workflows", "Documentation"],
  },
  {
    title: "Freelance Software Developer",
    company: "Project-based",
    period: "Ongoing",
    location: "Yaoundé, Cameroon",
    achievements: [
      "Build web applications, dashboards, APIs and digital platforms for practical business and academic requirements",
      "Handle frontend/backend implementation, database connectivity, testing and deployment across projects",
      "Work directly with clients to translate requirements into working, documented software",
    ],
    technologies: ["JavaScript", "Node.js", "React", "PostgreSQL", "REST APIs", "Vercel"],
  },
  {
    title: "B.Sc. Software Engineering",
    company: "YIBS, Yaoundé International Business School",
    period: "2025 - 2026",
    location: "Yaoundé, Cameroon",
    achievements: [
      "Graduated in Computer Engineering after studying software engineering principles, systems design and enterprise application development",
      "Led student technology initiatives and organised Hackathon 2026 at YIBS (planning, coordination, sponsorship, engagement)",
      "Built academic full-stack projects and competed in hackathons and coding challenges",
    ],
    technologies: ["Software Engineering", "Systems Design", "Project Management"],
  },
];

export const certifications = [
  { title: "AI Fundamentals", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "Azure AI Fundamentals", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "Generative AI", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "Responsible AI", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "AI for All", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "AI Basics", category: "artificial-intelligence", issuer: "Microsoft", year: "2026" },
  { title: "Python for Data Science", category: "artificial-intelligence", issuer: "IBM", year: "2025" },
  { title: "Meta Front-End Developer", category: "software", issuer: "Meta", year: "2025" },
  { title: "AWS Cloud Practitioner", category: "cloud", issuer: "Amazon", year: "2025" },
  { title: "Java Programming", category: "software", issuer: "Oracle", year: "2025" },
  { title: "Boost Your Productivity with Copilot", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Collaborating With Microsoft 365", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Digital Essentials: Top Apps & Internet Skills", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Getting Started With Microsoft 365", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Internet Fundamentals", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Internet Search and Beyond", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Internet Skills for Everyday Use", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Managing Data With Microsoft 365", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Managing Projects with Microsoft 365", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Optimising Your Work with Microsoft 365", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Working and Collaborating Online", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Working With Computers and Devices", category: "digital-skills", issuer: "Microsoft", year: "2026" },
  { title: "Google Digital Marketing", category: "digital-skills", issuer: "Google", year: "2024" },
  { title: "Microsoft Office Specialist", category: "digital-skills", issuer: "Microsoft", year: "2024" },
];

export const upcomingCertifications = [
  { title: "AWS Solutions Architect", category: "cloud", issuer: "Amazon" },
  { title: "Google Cloud Associate Engineer", category: "cloud", issuer: "Google" },
  { title: "React Native Specialist (Expo)", category: "software", issuer: "Meta" },
  { title: "Docker Certified Associate", category: "cloud", issuer: "Docker" },
  { title: "Spring Professional Certification", category: "software", issuer: "VMware" },
];


export {
  projects,
  archivedProjects,
  openSourceRepos,
  type Project,
  type ProjectStatus,
} from "./data.projects";

export const timelineEvents = [
  { year: "2023", event: "Started Computer Software Engineering at YIBS" },
  { year: "2025", event: "Engineering Internship at NFC Bank, banking systems exposure" },
  { year: "2025", event: "Joined Digimark Consulting as Software Developer" },
  { year: "2026", event: "Graduated in Computer Engineering, B.Sc. Software Engineering and 24+ Microsoft certifications" },
  { year: "2026", event: "Organised Hackathon 2026 at YIBS" },
  { year: "Future", event: "Building secure fintech products for Africa" },
];

/** Content for the pinned horizontal scroller. */
export const capabilities = [
  {
    label: "REST APIs",
    detail: "Designed around real consumers: validation, versioning, documented contracts.",
  },
  {
    label: "PostgreSQL",
    detail: "Relational modelling that holds up under real data volume and change.",
  },
  {
    label: "Authentication",
    detail: "JWT, OAuth 2.0 and role-based access control built in, not bolted on.",
  },
  {
    label: "React & TypeScript",
    detail: "Interfaces that turn complex functionality into clear user journeys.",
  },
  {
    label: "Testing",
    detail: "Unit, integration, API and end-to-end coverage as part of the build.",
  },
  {
    label: "Digital Identity",
    detail: "Verifiable credentials, revocation and privacy-preserving verification.",
  },
  {
    label: "Fintech Systems",
    detail: "Ledgers, mobile money, KYC/AML flows and auditable transaction records.",
  },
  {
    label: "Deployment",
    detail: "Taking applications from local build to a working production environment.",
  },
  {
    label: "Technical Writing",
    detail: "SRS, API references and system docs another developer can act on.",
  },
  {
    label: "Open Source",
    detail: "Building in public, reviewing, and helping first-time contributors.",
  },
];

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Blog", href: "#blog" },
  { label: "Resume", href: "#resume" },
  { label: "Contact", href: "#contact" },
];
