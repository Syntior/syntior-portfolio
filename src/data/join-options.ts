/**
 * Choices for the join form's "Area of interest" and "Skills" fields.
 *
 * Both fields are searchable, and applicants can type their own when nothing
 * fits, so these lists only need to cover the common cases. The seven
 * community tracks (interestAreas in lib/validation.ts) come first in the
 * area list, so the track cards on the Community page pre-select them.
 */

export const areaOptions: string[] = [
  // The community tracks.
  "Full-Stack",
  "Frontend",
  "Backend",
  "Mobile",
  "QA",
  "UI/UX",
  "DevOps",
  // Other areas.
  "AI / Machine Learning",
  "Data Science",
  "Data Engineering",
  "Data Analytics",
  "Cloud Engineering",
  "Cybersecurity",
  "Blockchain / Web3",
  "Game Development",
  "Embedded / IoT",
  "AR / VR",
  "Site Reliability (SRE)",
  "Database Administration",
  "Software Architecture",
  "Technical Writing",
  "Product Management",
  "Project Management",
  "Graphic Design",
  "Developer Relations",
  "Open Source",
];

/** "Which AI tools do you use?" Applicants tick any number. */
export const aiToolOptions: string[] = [
  "ChatGPT",
  "Claude",
  "Gemini",
  "GitHub Copilot",
  "Cursor",
  "Claude Code",
  "Windsurf",
  "Microsoft Copilot",
  "Perplexity",
  "DeepSeek",
  "Grok",
  "Meta AI",
  "Mistral",
  "Replit AI",
  "v0",
  "Lovable",
  "Bolt.new",
  "Tabnine",
];

/** The "I don't use any" choice; it clears the others. */
export const AI_TOOLS_NONE = "None yet";

export const skillOptions: string[] = [
  // Languages
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C",
  "C++",
  "C#",
  "Go",
  "Rust",
  "PHP",
  "Ruby",
  "Kotlin",
  "Swift",
  "Dart",
  "SQL",
  "HTML",
  "CSS",
  // Frontend
  "React",
  "Next.js",
  "Vue.js",
  "Angular",
  "Svelte",
  "Tailwind CSS",
  "Redux",
  // Backend
  "Node.js",
  "Express",
  "NestJS",
  "Django",
  "Flask",
  "FastAPI",
  "Spring Boot",
  ".NET",
  "Laravel",
  "Ruby on Rails",
  "GraphQL",
  "REST APIs",
  // Mobile
  "React Native",
  "Flutter",
  "Android",
  "iOS",
  // Data and AI
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Firebase",
  "Supabase",
  "Pandas",
  "NumPy",
  "TensorFlow",
  "PyTorch",
  "LLMs / Prompt Engineering",
  "Power BI",
  // DevOps and cloud
  "Git",
  "GitHub Actions",
  "Docker",
  "Kubernetes",
  "Linux",
  "AWS",
  "Google Cloud",
  "Microsoft Azure",
  "Vercel",
  "Terraform",
  "CI/CD",
  // Testing
  "Jest",
  "Playwright",
  "Cypress",
  "Selenium",
  "Manual Testing",
  // Design
  "Figma",
  "Adobe XD",
  "Photoshop",
  "UI Design",
  "UX Research",
];
