import { portfolioData } from "./data/portfolio";

export default function App() {
  const { name, role, tagline, about, email, githubUrl, skills, projects } =
    portfolioData;

  return (
    <>
      <header className="header">
        <div className="container nav">
          <a href="#top" className="nav-brand">
            <span className="brand-dot" aria-hidden="true" />
            {name}
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <div className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              {role}
            </div>
            <h1 className="hero-title">
              Hi, I&apos;m <span className="gradient-text">{name}</span>.
            </h1>
            <p className="hero-tagline">{tagline}</p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">
                View Projects &rarr;
              </a>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                GitHub Profile
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container">
            <div className="section-header">
              <p className="section-label">01 / About</p>
              <h2 className="section-title">Background &amp; Stack</h2>
            </div>
            <div className="about-grid">
              <p className="about-text">{about}</p>
              <div className="skills-card">
                <p className="skills-card-title">Core Technologies</p>
                <ul className="skills-list">
                  {skills.map((skill) => (
                    <li key={skill} className="skill-tag">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="container">
            <div className="section-header">
              <p className="section-label">02 / Projects</p>
              <h2 className="section-title">Selected Work</h2>
            </div>
            <div className="projects-grid">
              {projects.map((project, idx) => (
                <article key={project.id} className="project-card">
                  <div>
                    <div className="project-top">
                      <span className="project-index">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {project.isPrivate && (
                        <span className="badge-private">Private Repo</span>
                      )}
                    </div>
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-subtitle">{project.subtitle}</p>
                    <p className="project-desc">{project.description}</p>
                    <ul className="project-highlights">
                      {project.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-footer">
                    <div className="tech-row">
                      {project.tech.map((t) => (
                        <span key={t} className="tech-pill">
                          {t}
                        </span>
                      ))}
                    </div>

                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="project-link"
                      >
                        View on GitHub &rarr;
                      </a>
                    ) : (
                      <span className="project-note">
                        Case study &bull; Source repository is private
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <div className="container">
            <div className="section-header">
              <p className="section-label">03 / Contact</p>
              <h2 className="section-title">Get in Touch</h2>
            </div>
            <div className="contact-box">
              <div>
                <h3 className="contact-heading">Let&apos;s build something.</h3>
                <p className="contact-text">
                  Open to collaborating on software projects, internships, and
                  college coursework.
                </p>
              </div>
              <div className="hero-actions">
                <a href={`mailto:${email}`} className="btn btn-primary">
                  Email Me
                </a>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          &copy; {new Date().getFullYear()} {name}. Built with React &amp; Vite.
        </div>
      </footer>
    </>
  );
}
