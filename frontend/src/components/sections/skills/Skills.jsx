
import "./Skills.css";

const skillGroups = [
  {
    id: 1,
    title: "Programming & Web Development",
    subtitle: "Software and web application development",
    icon: "code",
    color: "blue",
    skills: [
      { name: "Java", icon: "coffee" },
      { name: "Spring Boot", icon: "leaf" },
      { name: "JavaScript", icon: "javascript" },
      { name: "React", icon: "atom" },
      { name: "HTML", icon: "html" },
      { name: "CSS", icon: "css" },
    ],
  },
  {
    id: 2,
    title: "AI & Artificial Intelligence",
    subtitle: "Building a foundation in intelligent technologies",
    icon: "brain",
    color: "purple",
    skills: [
      { name: "Python", icon: "python" },
      { name: "AI Fundamentals", icon: "brain" },
      { name: "Prompt Engineering", icon: "message" },
      { name: "Machine Learning", icon: "network" },
    ],
  },
  {
    id: 3,
    title: "Software & Infrastructure",
    subtitle: "Managing databases, servers and development platforms",
    icon: "server",
    color: "green",
    skills: [
      { name: "Database Configuration", icon: "database" },
      { name: "Server Management", icon: "server" },
      { name: "Website Hosting", icon: "globe" },
      { name: "Git & GitHub", icon: "github" },
      { name: "Linux & Command Line", icon: "terminal" },
      { name: "System Troubleshooting", icon: "settings" },
    ],
  },
  {
    id: 4,
    title: "Creative & Media Skills",
    subtitle: "Visual storytelling, design and content production",
    icon: "camera",
    color: "orange",
    skills: [
      { name: "Videography", icon: "video" },
      { name: "Video Editing", icon: "edit" },
      { name: "Content Creation", icon: "image" },
      { name: "Decoration & Event Design", icon: "palette" },
    ],
  },
  {
    id: 5,
    title: "Financial & Economic Skills",
    subtitle: "Understanding financial markets and investments",
    icon: "chart",
    color: "gold",
    skills: [
      { name: "Forex Trading", icon: "trending" },
      { name: "Economic Analysis", icon: "chart" },
      { name: "Investment Principles", icon: "wallet" },
      { name: "Financial Management", icon: "coins" },
    ],
  },
  {
    id: 6,
    title: "Practical & Technical Skills",
    subtitle: "Hands-on abilities and everyday technical knowledge",
    icon: "tools",
    color: "red",
    skills: [
      { name: "Motorcycle Riding", icon: "bike" },
      { name: "Computer Hardware Repair", icon: "cpu" },
      { name: "Software Troubleshooting", icon: "settings" },
      { name: "PC Maintenance", icon: "monitor" },
    ],
  },
];

const iconPaths = {
  code: ["M8 8l-4 4 4 4", "M16 8l4 4-4 4", "M14 4l-4 16"],
  coffee: ["M5 8h12v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z", "M17 10h2a2 2 0 0 1 0 4h-2", "M8 3v2", "M12 3v2"],
  leaf: ["M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 8-8 8-16z", "M4 21c3-6 7-9 13-13"],
  javascript: ["M4 4h16v16H4z", "M10 9v7a2 2 0 0 1-4 0", "M17 12c-3-2-5 2-2 3l2 1"],
  atom: ["M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0", "M12 2a4 10 0 1 0 0 20a4 10 0 1 0 0-20", "M3.3 7a4 10 0 1 0 17.4 10a4 10 0 1 0-17.4-10"],
  html: ["M5 3h14l-1.5 17L12 22l-5.5-2L5 3z", "M8 8h8", "M8.5 12h7", "M9 16l3 1 3-1"],
  css: ["M5 3h14l-1.5 17L12 22l-5.5-2L5 3z", "M8 8h8", "M9 12h6", "M9 16h5"],
  brain: ["M12 4a4 4 0 0 0-7 3 4 4 0 0 0 0 7 4 4 0 0 0 7 3", "M12 4a4 4 0 0 1 7 3 4 4 0 0 1 0 7 4 4 0 0 1-7 3", "M12 4v16"],
  python: ["M12 3c-5 0-5 2-5 5v3h10V8", "M7 11H5a2 2 0 0 0-2 2v3c0 3 2 5 5 5h3v-5h4c3 0 5-2 5-5V9", "M9 6h.01", "M15 18h.01"],
  message: ["M21 11.5a8.5 8.5 0 0 1-9 8.5 9 9 0 0 1-4-.9L3 21l1.9-4.7A8.5 8.5 0 1 1 21 11.5z", "M8 11h8", "M8 14h5"],
  network: ["M12 3v5", "M5 19v-5h14v5", "M12 8l-7 6", "M12 8l7 6", "M12 8v6", "M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4", "M5 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4", "M19 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4"],
  server: ["M4 4h16v6H4z", "M4 14h16v6H4z", "M8 7h.01", "M8 17h.01", "M12 7h5", "M12 17h5"],
  database: ["M4 5c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3z", "M4 5v14c0 2 4 3 8 3s8-1 8-3V5", "M4 12c0 2 4 3 8 3s8-1 8-3"],
  globe: ["M12 22a10 10 0 1 0 0-20a10 10 0 1 0 0 20z", "M2 12h20", "M12 2a15 15 0 0 1 0 20", "M12 2a15 15 0 0 0 0 20"],
  github: ["M9 19c-5 1.5-5-2.5-7-3", "M16 22v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S18.6 1.2 16 3a13 13 0 0 0-7 0C6.4 1.2 5.2 1.5 5.2 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 9 18v4"],
  terminal: ["M4 5l6 6-6 6", "M12 19h8", "M3 3h18v18H3z"],
  settings: ["M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8", "M19 13.5l2 1.5-2 3.5-2.5-1-2 1.2-.5 2.8h-4l-.5-2.8-2-1.2-2.5 1L3 15l2-1.5v-3L3 9l2-3.5 2.5 1 2-1.2L10 2.5h4l.5 2.8 2 1.2 2.5-1L21 9l-2 1.5z"],
  camera: ["M3 7h4l2-3h6l2 3h4v13H3z", "M12 10a4 4 0 1 0 0 8a4 4 0 1 0 0-8"],
  video: ["M3 6h13v12H3z", "M16 10l5-3v10l-5-3z"],
  edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"],
  image: ["M3 3h18v18H3z", "M8.5 8.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3", "M21 15l-5-5L5 21"],
  palette: ["M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1.1A5 5 0 0 0 12 3z", "M7 10h.01", "M11 7h.01", "M16 9h.01"],
  chart: ["M3 3v18h18", "M8 16v-5", "M13 16V7", "M18 16v-9"],
  trending: ["M3 17l6-6 4 4 8-9", "M15 6h6v6"],
  wallet: ["M3 6h18v15H3z", "M3 6l2-3h15", "M16 13h5", "M16 13a1 1 0 1 0 0 2"],
  coins: ["M12 8c4 0 7-1.3 7-3s-3-3-7-3-7 1.3-7 3 3 3 7 3z", "M5 5v5c0 2 3 3 7 3", "M19 5v3", "M12 13c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3z", "M5 16v3c0 2 3 3 7 3"],
  bike: ["M5 17a3 3 0 1 0 0 6a3 3 0 1 0 0-6", "M19 17a3 3 0 1 0 0 6a3 3 0 1 0 0-6", "M5 20h4l4-8h4l2 8", "M9 12h4l-2-4H8"],
  cpu: ["M9 9h6v6H9z", "M9 2v3", "M15 2v3", "M9 19v3", "M15 19v3", "M2 9h3", "M2 15h3", "M19 9h3", "M19 15h3"],
  monitor: ["M3 3h18v14H3z", "M8 21h8", "M12 17v4"],
  tools: ["M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 12l-2-2z", "M19 3l2 2-5 5-2-2z"],
};

function SkillIcon({ name, size = 20 }) {
  const paths = iconPaths[name] || iconPaths.code;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((path, index) => (
        <path key={index} d={path} />
      ))}
    </svg>
  );
}

function Skills() {
  const totalSkills = skillGroups.reduce(
    (total, group) => total + group.skills.length,
    0
  );

  return (
    <main className="skills-page">

      <header className="skills-header">
        <div className="skills-heading">
          <span className="skills-eyebrow">2027 DEVELOPMENT PLAN</span>
          <h1>Skills & Growth</h1>
          {/* <p>
            Developing technical expertise, creative abilities
            and practical life skills.
          </p> */}
        </div>

        {/* <div className="skills-year-card">
          <span>MY TARGET YEAR</span>
          <strong>2027</strong>
        </div> */}
      </header>

      <section className="skills-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <SkillIcon name="code" size={23} />
          </div>
          <div>
            <span>Development Areas</span>
            <strong>{skillGroups.length}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <SkillIcon name="brain" size={23} />
          </div>
          <div>
            <span>Skills to Develop</span>
            <strong>{totalSkills}</strong>
          </div>
        </div>
      </section>

      <section className="skills-content">
        <div className="skills-section-title">
          <div>
            <h2>My Development Areas</h2>
            <p>
              The abilities I am committed to developing in 2027.
            </p>
          </div>
          <span>{totalSkills} SKILLS</span>
        </div>

        <div className="skills-grid">
          {skillGroups.map((group) => (
            <article
              className={`skill-card ${group.color}`}
              key={group.id}
            >
              <div className="skill-card-top">
                <div className="category-icon">
                  <SkillIcon name={group.icon} size={25} />
                </div>

                <span className="category-number">
                  AREA 0{group.id}
                </span>
              </div>

              <div className="category-details">
                <h3>{group.title}</h3>
                <p>{group.subtitle}</p>
              </div>

              <div className="skill-divider"></div>

              <div className="individual-skills">
                {group.skills.map((skill) => (
                  <div className="individual-skill" key={skill.name}>
                    <div className="individual-skill-icon">
                      <SkillIcon name={skill.icon} size={17} />
                    </div>
                    <span>{skill.name}</span>
                  </div>
                ))}
              </div>

              <div className="skill-card-bottom">
                <span>{group.skills.length} skills</span>
                <span className="skill-card-arrow">↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}

export default Skills;
