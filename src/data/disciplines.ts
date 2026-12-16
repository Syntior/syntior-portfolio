import {
  AppWindow,
  CheckCheck,
  DatabaseZap,
  LayoutTemplate,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/**
 * The disciplines shown as cards on the home page. Tags whose name matches a
 * technology in `data/technologies.ts` link to that technology's page.
 */
export type Discipline = {
  title: string;
  description: string;
  icon: LucideIcon;
  tags: string[];
  /** The service page the card title links to (a name from serviceCatalog). */
  service: string;
};

export const disciplines: Discipline[] = [
  {
    title: "Front-end development",
    description:
      "Fast, accessible interfaces that work on every screen, built with modern frameworks.",
    icon: AppWindow,
    tags: ["React", "Next.js", "TypeScript", "JavaScript", "Angular", "Vue.js"],
    service: "Front-end Development",
  },
  {
    title: "Back-end development",
    description:
      "APIs, databases and integrations that stay secure and reliable as your traffic grows.",
    icon: DatabaseZap,
    tags: ["Node.js", "NestJS", "Python", ".NET", "Java", "Golang", "PHP"],
    service: "Back-end Development",
  },
  {
    title: "AI and machine learning",
    description:
      "AI features that hold up in production, from LLM assistants to data pipelines.",
    icon: Sparkles,
    tags: ["AI", "Machine Learning", "Python", "LLMs"],
    service: "AI Development",
  },
  {
    title: "Mobile development",
    description:
      "iOS and Android apps with smooth performance, stable sessions and secure data handling.",
    icon: Smartphone,
    tags: ["Kotlin", "Xamarin", "iOS", "Android"],
    service: "Mobile App Development",
  },
  {
    title: "UX/UI design",
    description:
      "Clear user flows, reusable components and accessible layouts, designed before we build.",
    icon: LayoutTemplate,
    tags: ["UX design", "UI design", "Design systems"],
    service: "UX/UI Design",
  },
  {
    title: "QA and testing",
    description:
      "Manual and automated tests that check the core flows end to end before every release.",
    icon: CheckCheck,
    tags: ["Automated testing", "CI/CD", "Quality assurance"],
    service: "QA Testing & Automation",
  },
];
