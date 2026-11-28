export const portfolioData = {
  name: "James Andrei Magallano",
  role: "IT Student & Software Developer",
  tagline:
    "Building practical web applications, backend systems, and game mechanics.",
  about:
    "I'm a Information Technology 2nd Year student focused on full-stack web development and systems programming. I enjoy turning real-world problems into clean, maintainable software—from database-backed web apps to custom Luau game systems.",
  email: "jamagallano07@gmai.com",
  githubUrl: "https://github.com/hiro-drei",
  skills: [
    "C#",
    "JavaScript",
    "React",
    "HTML & CSS",
    "MySQL",
    "Luau",
    "Git & GitHub",
  ],
  projects: [
    {
      id: "financial-tracker",
      title: "Financial Tracker",
      subtitle: "Full-Stack Personal Finance App",
      description:
        "A locally hosted financial tracking application built to record, categorize, and analyze income and expenses with persistent relational storage.",
      tech: ["C#", "JavaScript", "HTML", "CSS", "MySQL"],
      isPrivate: true,
      githubUrl: "https://github.com/joaquingabrielcruz54-jpg/Financial-tracker.git",
      highlights: [
        "Designed relational MySQL schema for transactions and categories",
        "Built C# backend endpoints with a responsive HTML/CSS/JS frontend",
      ],
    },
    {
      id: "luau-projects",
      title: "Luau Game Systems",
      subtitle: "Roblox Studio / Luau",
      description:
        "A collection of modular Luau scripts and gameplay systems—covering player state management, UI interactions, and server-client communication.",
      tech: ["Luau", "Roblox Studio"],
      isPrivate: false,
      githubUrl: "https://github.com/your-username/luau-projects",
      highlights: [
        "Modular client-server architecture using RemoteEvents",
        "Clean, reusable utility modules for gameplay mechanics",
      ],
    },
  ],
};
