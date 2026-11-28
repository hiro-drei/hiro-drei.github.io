export const portfolioData = {
  name: "James Andrei Magallano",
  role: "IT Student & Software Developer",
  tagline:
    "Building practical web applications, backend systems, and game mechanics.",
  about:
    "I'm a Information Technology student focused on full-stack web development and systems programming. I enjoy turning real-world problems into clean, maintainable software—from database-backed web apps to custom Luau game systems.",
  email: "jamagallano07@gmail.com",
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
      isPrivate: false,
      githubUrl: "https://github.com/joaquingabrielcruz54-jpg/Financial-tracker",
      previewUrl: "./previews/financial-tracker/index.html",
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
        "A collection of modular Luau scripts and gameplay systems—covering player state management, UI interactions, and server-client communication. Game Client peneratrion and Game manipulation codes.",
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
          id: "Sentinel",
          title: "Clover RPG Script",
          subtitle: "Luau / Client-Server",
          description:
            "A script that has auto-parry system and Mob ESP. It has its own timing adjustment system for auto-parry and has a custom ESP system that can be used in Roblox Clover RPG game.",
          tech: ["Luau", "RemoteEvents", "Roblox UI", "Exploit Methods"],
          isPrivate: false,
          githubUrl: "https://gist.githubusercontent.com/hiro-drei/c4c3c8ac6d6d84e35aade88c6e5e8d86/raw/33c4fe6ed8b56f45bfeda03fcaed7440bf596c51/gistfile1.txt",
          previewUrl: null,
          previewImage: null,
          previewPdf: "./previews/Sentinel/Sentinel_v5.8_GUI.pdf",
          highlights: [
            "Self Parry Timing Learning",
            "Mob ESP with Custom UI",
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
          previewImage: null,
          previewPdf: null,
          highlights: [
            "Reusable cooldown manager across abilities",
            "Clean state-machine pattern for player actions",
          ],
        },
        {
          id: "luau-server-list",
          title: "Server List Menu",
          subtitle: "Luau / Roblox UI",
          description:
            "A client-side Roblox server browser UI that fetches active server instances, displays region and player counts, and teleports players on click.",
          tech: ["Luau", "Roblox UI", "TeleportService"],
          isPrivate: false,
          githubUrl: "https://gist.githubusercontent.com/hiro-drei/51a55e9b5a6c61da8ecd97d755387eb7/raw/3c8a6cefa70b3f3f223aa5b0bcd56ad82abd3484/gistfile1.txt",
          previewUrl: null,
          previewImage: null,
          previewPdf: null,
          highlights: [
            "Dynamic ScrollingFrame populated via RemoteFunction",
            "One-click TeleportToPlaceInstance integration",
          ],
        },
        {
          id: "luau-inventory-menu",
          title: "Inventory Menu",
          subtitle: "Luau / Roblox UI",
          description:
            "A grid-based Roblox inventory menu with Tab keybind toggle, item quantity display, and server-synced equip actions.",
          tech: ["Luau", "UIGridLayout", "RemoteEvents"],
          isPrivate: false,
          githubUrl: "https://gist.githubusercontent.com/hiro-drei/dcb2af6319ded15c3316a6f1df7cc004/raw/043e2a1dd257ef2a4482a46e4292d0cf90cd45c4/gistfile1.txt",
          previewUrl: null,
          previewImage: null,
          previewPdf: null,
          highlights: [
            "UIGridLayout slot rendering with item counts",
            "Tab keybind toggle and RemoteEvent equip hook",
          ],
        },
      ],
    },
  ],
};
