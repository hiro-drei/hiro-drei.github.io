import { useState } from "react";
import { portfolioData } from "./data/portfolio";

export default function App() {
  const { name, role, tagline, about, email, githubUrl, skills, projects } =
    portfolioData;

  const [activeFolder, setActiveFolder] = useState(null);
  const [previewProject, setPreviewProject] = useState(null);

  const displayedProjects = activeFolder ? activeFolder.subProjects : projects;

  const handleCardClick = (project) => {
    if (project.hasSubProjects && project.subProjects?.length) {
      setActiveFolder(project);
    } else {
      setPreviewProject(project);
    }
  };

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
              {activeFolder ? (
                <div className="folder-header">
                  <button
                    type="button"
                    className="back-btn"
                    onClick={() => setActiveFolder(null)}
                  >
                    &lt; Back to Projects
                  </button>
                  <p className="section-label">02 / Projects / {activeFolder.title}</p>
                  <h2 className="section-title">{activeFolder.title}</h2>
                </div>
              ) : (
                <>
                  <p className="section-label">02 / Projects</p>
                  <h2 className="section-title">Selected Work</h2>
                </>
              )}
            </div>

            <div className="projects-grid">
              {displayedProjects.map((project, idx) => (
                <article
                  key={project.id}
                  className="project-card project-card-clickable"
                  onClick={() => handleCardClick(project)}
                >
                  <div>
                    <div className="project-top">
                      <span className="project-index">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="project-badges">
                        {project.hasSubProjects && (
                          <span className="badge-folder">
                            {project.subProjects?.length || 0} Projects
                          </span>
                        )}
                        {project.isPrivate && (
                          <span className="badge-private">Private Repo</span>
                        )}
                      </div>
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

                    <div className="project-actions">
                      <button
                        type="button"
                        className="project-link-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(project);
                        }}
                      >
                        {project.hasSubProjects ? "Open Folder →" : "Preview →"}
                      </button>

                      {project.githubUrl ? (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="project-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          GitHub &rarr;
                        </a>
                      ) : (
                        <span className="project-note">Private repo</span>
                      )}
                    </div>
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

      {previewProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewProject.title} Preview`}
          onClick={() => setPreviewProject(null)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">{previewProject.title}</h3>
                <p className="modal-subtitle">{previewProject.subtitle}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPreviewProject(null)}
                aria-label="Close preview"
              >
                &times;
              </button>
            </div>

            {previewProject.previewUrl ? (
              <div className="modal-iframe-wrap">
                <iframe
                  src={previewProject.previewUrl}
                  title={previewProject.title}
                  className="modal-iframe"
                />
              </div>
            ) : previewProject.previewPdf ? (
              <div className="modal-iframe-wrap">
                <iframe
                  src={`${previewProject.previewPdf}#toolbar=0&navpanes=0`}
                  title={`${previewProject.title} PDF`}
                  className="modal-iframe"
                />
              </div>
            ) : previewProject.previewImage ? (
              <div className="modal-body">
                <img
                  src={previewProject.previewImage}
                  alt={previewProject.title}
                  className="modal-image"
                />
              </div>
            ) : (
              <div className="modal-body">
                <p className="modal-desc">{previewProject.description}</p>
                <div className="modal-section">
                  <p className="modal-label">Key Highlights</p>
                  <ul className="project-highlights">
                    {previewProject.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="modal-section">
                  <p className="modal-label">Tech Stack</p>
                  <div className="tech-row">
                    {previewProject.tech.map((t) => (
                      <span key={t} className="tech-pill">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="modal-hint">
                  Live site preview will appear here once a{" "}
                  <code>previewUrl</code> is added in{" "}
                  <code>src/data/portfolio.js</code>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
