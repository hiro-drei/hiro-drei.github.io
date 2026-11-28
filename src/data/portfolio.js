export const portfolioData = {
  name: "Your Name",
  role: "CS Student & Software Developer",
  tagline:
    "Building practical web applications, backend systems, and game mechanics.",
  about:
    "I'm a computer science student focused on full-stack web development and systems programming. I enjoy turning real-world problems into clean, maintainable software—from database-backed web apps to custom Luau game systems.",
  email: "you@example.com",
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
      githubUrl: null,
      previewUrl: null,
      hasSubProjects: false,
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
      githubUrl: "https://github.com/hiro-drei",
      previewUrl: null,
      hasSubProjects: true,
      highlights: [
        "Modular client-server architecture using RemoteEvents",
        "Clean, reusable utility modules for gameplay mechanics",
      ],
      subProjects: [
        {
          id: "luau-inventory",
          title: "Inventory & Hotbar System",
          subtitle: "Luau / Client-Server",
          description:
            "A modular inventory system with item stacking, drag-and-drop hotbar slots, and server-validated item usage.",
          tech: ["Luau", "RemoteEvents", "Roblox UI"],
          isPrivate: false,
          githubUrl: "https://github.com/hiro-drei",
          previewUrl: null,
          highlights: [
            "Server-authoritative item validation to prevent exploits",
            "Responsive hotbar keybind support",
          ],
        },
        {
          id: "luau-combat",
          title: "Combat & Cooldown Framework",
          subtitle: "Luau / Gameplay",
          description:
            "Lightweight combat handler managing hitboxes, ability cooldowns, and state-machine transitions.",
          tech: ["Luau", "ModuleScripts"],
          isPrivate: false,
          githubUrl: "https://github.com/hiro-drei",
          previewUrl: null,
          highlights: [
            "Reusable cooldown manager across abilities",
            "Clean state-machine pattern for player actions",
          ],
        },
      ],
    },
  ],
};
