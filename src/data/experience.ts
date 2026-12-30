// Work and study by organization, newest first, so an employer appears
// once with its roles below it.  Shown on the home and About pages
// (src/components/Experience.astro).

export interface Role {
  title: string;
  period: string;
  summary: string;
}

export interface Organization {
  name: string;
  roles: Role[];
}

export const experience: Organization[] = [
  {
    name: "Almato",
    roles: [
      {
        title: "Software Engineer",
        period: "2026–present",
        summary:
          "Modernized a large Java and Spring backend, develop web components with Lit, and work with Go on Bardioc, Almato’s semantic platform.",
      },
    ],
  },
  {
    name: "Primion Technology GmbH",
    roles: [
      {
        title: "Java Developer",
        period: "2023–2025",
        summary:
          "Designed modular access-control architectures and developed workflow-management and configuration systems with Java, REST services, and Angular.",
      },
      {
        title: "Software Engineer",
        period: "2022–2023",
        summary:
          "Worked on physical-security management software, mobile and desktop applications, an OPC UA integration, and DevOps processes for Java and .NET projects.",
      },
      {
        title: "Thesis and Internship",
        period: "2020–2021",
        summary:
          "Researched embedded software architectures, built a Jira Cloud migration tool, containerized test environments, and designed a Git workflow around the team’s release process.",
      },
    ],
  },
  {
    name: "Vinnova",
    roles: [
      {
        title: "Full-stack Web Developer",
        period: "2024",
        summary:
          "Helped build a Node.js and React platform for detecting, mapping, and documenting damage to transport infrastructure.",
      },
    ],
  },
  {
    name: "Albstadt-Sigmaringen University",
    roles: [
      {
        title: "University Tutor",
        period: "2020–2021",
        summary:
          "Supported and assessed students in a practical course on discrete-event systems.",
      },
      {
        title: "B.Eng. Technical Computer Science",
        period: "2018–2021",
        summary:
          "Studied software engineering, operating and distributed systems, databases, web development, and applied mathematics. My thesis compared threads, RPC, IPC, and MQTT for an embedded access controller, and the cost of running it in containers.",
      },
    ],
  },
];
