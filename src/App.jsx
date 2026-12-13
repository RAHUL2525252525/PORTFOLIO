import React, { useEffect, useRef, useState } from "react";

import ShopSphere from "./projects/ShopSphere";
import BankSphere from "./projects/BankSphere";
import LifeDecisionAssistant from "./projects/LifeDecisionAssistant";
import AIExamCompanion from "./projects/AIExamCompanion";
import DigitalAnalyticsDashboard from "./projects/DigitalAnalyticsDashboard";
import GymSync from "./projects/GymSync";
import ResumeIQ from "./projects/ResumeIQ";
import PlantDiseaseDetection from "./projects/PlantDiseaseDetection";
import { ROLE_TABS, PROJECTS, SKILL_GROUPS, EXPERIENCES, CERTIFICATIONS, INTERNSHIP_CERTIFICATES, RESUMES } from "./data";
import "./index.css";

const ROUTES = {
  shopsphere: ShopSphere,
  banksphere: BankSphere,
  lifedecisionassistant: LifeDecisionAssistant,
  aiexamcompanion: AIExamCompanion,
  digitalanalyticsdashboard: DigitalAnalyticsDashboard,
  gymsync: GymSync,
  resumeiq: ResumeIQ,
  plantdiseasedetection: PlantDiseaseDetection,
};

/* ---------- ROUTING ---------- */
const getHashRoute = () => window.location.hash.replace(/^#\/?/, "").toLowerCase();
const isRole = (route) => ROLE_TABS.some((tab) => tab.id === route);

function scrollToRoute(route) {
  if (!route) return window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById(isRole(route) ? "projects" : route)?.scrollIntoView({ behavior: "smooth" });
}

function goTo(hash) {
  return (event) => {
    event.preventDefault();
    if (getHashRoute() === hash) scrollToRoute(hash);
    else window.location.hash = hash;
  };
}

function useHashRoute() {
  const [route, setRoute] = useState(getHashRoute);

  useEffect(() => {
    const change = () => {
      const next = getHashRoute();
      setRoute(next);
      if (ROUTES[next]) window.scrollTo({ top: 0 });
      else requestAnimationFrame(() => scrollToRoute(next));
    };
    window.addEventListener("hashchange", change);
    const timer = setTimeout(() => {
      const start = getHashRoute();
      if (start && !ROUTES[start]) scrollToRoute(start);
    }, 50);
    return () => {
      window.removeEventListener("hashchange", change);
      clearTimeout(timer);
    };
  }, []);

  return route;
}

/* ---------- EFFECTS ---------- */
function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`reveal ${inView ? "in-view" : ""} ${className}`}>{children}</div>;
}

function useMouseEffects() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    let last = null;
    const move = (e) => {
      const stage = document.querySelector(".hero3d");
      stage?.style.setProperty("--mx", e.clientX / window.innerWidth - 0.5);
      stage?.style.setProperty("--my", e.clientY / window.innerHeight - 0.5);

      const card = e.target.closest?.(".project-showcase-card, .stat-card");
      if (last && last !== card) {
        last.style.setProperty("--rx", "0deg");
        last.style.setProperty("--ry", "0deg");
      }
      last = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
      card.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);
}

function Heading({ number, label, first, second }) {
  return (
    <Reveal>
      <div className="section-kicker"><span>{number}</span>{label}</div>
      <h2 className="massive-title">{first}<br /><span>{second}</span></h2>
    </Reveal>
  );
}

const Chips = ({ className, items }) => (
  <div className={className}>{items.map((item) => <span key={item}>{item}</span>)}</div>
);

/* ---------- APP ---------- */
export default function App() {
  const route = useHashRoute();
  const ProjectPage = ROUTES[route];
  if (ProjectPage) return <ProjectPage />;
  return <Home />;
}

function Home() {
  useMouseEffects();
  return (
    <div className="portfolio">
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Education />
      <Certifications />
      <Resumes />
      <Contact />
      <footer className="footer">
        <div>RAHUL.</div>
        <p>Built with React.js</p>
        <span>© 2026 Rahul S. All rights reserved.</span>
      </footer>
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <div className="nav-container">
        <a href="#" className="nav-logo" onClick={goTo("")}>RAHUL<span className="logo-dot">.</span></a>
        <div className={`nav-links ${open ? "mobile-open" : ""}`}>
          {["About", "Skills", "Experience", "Projects", "Education", "Certifications", "Resumes", "Contact"].map((name) => (
            <a key={name} href={`#${name.toLowerCase()}`} onClick={(e) => { setOpen(false); goTo(name.toLowerCase())(e); }}>{name}</a>
          ))}
        </div>
        <button type="button" className="mobile-menu-button" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-grid-background" />
      <div className="hero-content">
        <Reveal className="hero-topline">
          <span className="hero-line" />
          <span>PYTHON FULL STACK DEVELOPER</span>
        </Reveal>

        <div className="hero-main">
          <Reveal>
            <p className="hero-eyebrow">FLASK · DJANGO · FASTAPI</p>
            <div className="hero-copy">
              <h1>Rahul<br /><span>S.</span></h1>
            </div>
            <p className="hero-title">Python Full Stack Developer | Flask · Django · FastAPI</p>
            <p className="hero-description">
              I build scalable, secure web applications with <strong>Flask, Django and FastAPI</strong>, with
              React.js frontends, <strong>CNN models and multi-LLM features</strong>. I also bring side
              experience in <strong>Java (Spring Boot)</strong>.
            </p>
            <div className="hero-actions">
              <a href="#projects" className="hero-primary-button" onClick={goTo("projects")}>View Projects ↗</a>
              <a href="#resumes" className="hero-secondary-button" onClick={goTo("resumes")}>Download Resume</a>
            </div>
            <div className="hero-meta">
              <span><i />Bengaluru, India</span>
              <span>Open to Python Full Stack roles</span>
            </div>
          </Reveal>

          <Reveal className="hero-profile-area">
            <div className="hero3d" aria-hidden="true">
              <div className="h3-stage">
                {["r1", "r2", "r3"].map((r) => <div key={r} className={`h3-ring ${r}`} />)}
                {["o1", "o2", "o3"].map((o) => <div key={o} className={`h3-orb ${o}`} />)}
                {["c1", "c2", "c3"].map((c) => (
                  <div key={c} className={`h3-cube ${c}`}>
                    {["front", "back", "left", "right", "top", "bottom"].map((f) => <span key={f} className={`f ${f}`} />)}
                  </div>
                ))}
              </div>
            </div>
            <div className="profile-frame">
              <div className="profile-inner">
                <img src="/rahul-profile.jpg" alt="Rahul S" className="profile-image" />
              </div>
            </div>
          </Reveal>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <div className="scroll-line"><span /></div>
          <span>2026</span>
        </div>
      </div>
    </section>
  );
}

function About() {
  const stats = [["8", "LIVE DEPLOYED APPLICATIONS"], ["90%", "CNN VALIDATION ACCURACY"], ["3", "CORE TRACKS: PYTHON, AI/ML, JAVA"], ["3", "INTERNSHIP EXPERIENCES"]];
  return (
    <section id="about" className="section">
      <div className="section-container">
        <Heading number="01" label="ABOUT ME" first="Python first." second="Builder always." />
        <div className="about-layout">
          <Reveal className="about-main">
            <p className="about-lead">I'm a Python full stack developer who ships complete products, from database design to live deployment, with AI/ML and Java experience alongside.</p>
            <p>My core work is in Python: REST APIs with FastAPI, Flask and Django REST Framework, React.js frontends, PostgreSQL and MySQL, JWT authentication and Docker. I automate deployments with GitHub Actions CI/CD and host apps on Render and Vercel. I have also built Java Spring Boot systems with Spring Security and Spring Data JPA in BankSphere and ShopSphere.</p>
            <p>During my AI internship at MR. TechLab LLP (AppMind AI) I built and deployed three full-stack web apps (AI Exam Companion, Life Decision Assistant and Digital Analytics Dashboard) using Flask, Firebase and Google Authentication, plus a companion Flutter Android APK. I orchestrated multi-LLM pipelines across Gemini, Groq and OpenRouter. I also completed two AI &amp; Data Science internship phases at Knowx Innovations, working with Python, SQL, machine learning, OpenCV, Keras and TensorFlow.</p>
            <p>For my B.E. major project, Plant Disease Detection, I trained a CNN on a 1.5 GB Kaggle crop-leaf image dataset, reaching 90% validation accuracy, with a Streamlit interface for live predictions and downloadable PDF reports.</p>
          </Reveal>
          <Reveal className="about-stats">
            {stats.map(([value, text]) => (
              <div key={text} className="stat-card"><strong>{value}</strong><span>{text}</span></div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="section">
      <div className="section-container">
        <Heading number="02" label="TECHNICAL SKILLS" first="Tools I use to" second="ship software." />
        {SKILL_GROUPS.map((group) => (
          <Reveal key={group.title} className="skill-row">
            <div className="skill-number">{group.number}</div>
            <div className="skill-heading"><h3>{group.title}</h3><p>{group.description}</p></div>
            <Chips className="skill-items" items={group.items} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="section">
      <div className="section-container">
        <Heading number="03" label="EXPERIENCE" first="Where I learned" second="to build." />
        <div className="experience-list">
          {EXPERIENCES.map((job) => (
            <Reveal key={job.date} className="experience-main-card">
              <div className="experience-top">
                <div>
                  <span className="experience-type">{job.type}</span>
                  <h3>{job.role}</h3>
                  <p className="experience-company">{job.company}</p>
                </div>
                <span className="experience-date">{job.date}</span>
              </div>
              <div className="experience-divider" />
              <div className="experience-content">
                <p>{job.summary}</p>
                <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects() {
  const [role, setRole] = useState(() => (isRole(getHashRoute()) ? getHashRoute() : sessionStorage.getItem("activeRole") || "all"));

  useEffect(() => {
    const sync = () => { if (isRole(getHashRoute())) setRole(getHashRoute()); };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const select = (id) => {
    setRole(id);
    sessionStorage.setItem("activeRole", id);
    window.history.replaceState(null, "", id === "all" ? "#projects" : `#${id}`);
  };
  const visible = PROJECTS.filter((p) => role === "all" || p.category === role);

  return (
    <section id="projects" className="section projects-section">
      <div className="section-container">
        <Heading number="04" label="PROJECTS" first="Things I've" second="built and shipped." />
        <p className="projects-intro">Eight deployed applications led by Python full-stack work and AI/ML projects, plus two Java/Spring Boot systems.</p>
        <div className="resume-tabs">
          {ROLE_TABS.map((tab) => (
            <button key={tab.id} type="button" className={`resume-tab ${tab.id === role ? "active" : ""}`} aria-pressed={tab.id === role} onClick={() => select(tab.id)}>{tab.label}</button>
          ))}
        </div>
        <div className="projects-showcase">
          {visible.map((p, i) => (
            <Reveal key={p.id} className="project-showcase-card">
              <button type="button" className="project-visual" onClick={goTo(p.id)} aria-label={`View ${p.title}`}>
                {p.image ? <img src={p.image} alt={p.title} /> : <div className="project-visual-placeholder">{p.title}</div>}
                <div className="project-image-shade" />
                <div className="project-image-top"><span>{p.label}</span><span>{i + 1} / {visible.length}</span></div>
                <div className="project-view">View Project ↗</div>
              </button>
              <div className="project-information">
                <div className="project-title-line"><h3>{p.title}</h3></div>
                <Chips className="project-tech-list" items={p.tech} />
                <p className="backend-note">{p.backendNote}</p>
                <div className="live-link-list">
                  {p.liveLinks.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}
                  <button type="button" className="project-open-button" onClick={goTo(p.id)}>Open Project ↗</button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education" className="section">
      <div className="section-container">
        <Heading number="05" label="EDUCATION" first="Where it" second="started." />
        <Reveal className="education-main">
          <div className="education-year">2026</div>
          <div className="education-info">
            <span>B.E. IN COMPUTER SCIENCE &amp; ENGINEERING</span>
            <h3>ACS College of Engineering, Bengaluru</h3>
            <p>Bachelor of Engineering in Computer Science &amp; Engineering (2023 – 2026). Preceded by a Diploma at PVP Polytechnic, Bengaluru (2020 – 2023), completed with First Class with Distinction.</p>
            <div className="education-bottom"><span>CGPA: <strong>8.00 / 10</strong></span><span>Bengaluru, India</span></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Certifications() {
  const [failed, setFailed] = useState([]);

  useEffect(() => {
    INTERNSHIP_CERTIFICATES.forEach((cert) => {
      const probe = new Image();
      probe.onerror = () => setFailed((previous) => [...previous, cert.image]);
      probe.src = cert.image;
    });
  }, []);

  const available = INTERNSHIP_CERTIFICATES.filter((cert) => !failed.includes(cert.image));

  return (
    <section id="certifications" className="section">
      <div className="section-container">
        <Heading number="06" label="CERTIFICATIONS" first="Proof of" second="continuous learning." />
        <div className="certification-grid">
          {CERTIFICATIONS.map((cert, i) => (
            <Reveal key={cert.title} className="certificate-item">
              <div className="certificate-number">0{i + 1}</div>
              <div className="certificate-content">
                <h3>{cert.title}</h3><strong>{cert.issuer}</strong><p>{cert.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
        {available.length > 0 && (
          <>
            <div className="certificate-book-heading"><h3>Flip through my certificates</h3><p>Click the arrows to turn the page.</p></div>
            <CertificateBook certificates={available} />
          </>
        )}
      </div>
    </section>
  );
}

function CertificateBook({ certificates }) {
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const current = Math.min(index, certificates.length - 1);
  const go = (next) => {
    if (flip || next === current || next < 0 || next >= certificates.length) return;
    setFlip({ next, direction: next > current ? "next" : "prev" });
    timer.current = setTimeout(() => { setIndex(next); setFlip(null); }, 900);
  };
  const page = (cert) => (
    <div className="book-page-inner">
      <div className="book-page-image-wrap"><img src={cert.image} alt={cert.title} /></div>
      <div className="book-page-caption"><h4>{cert.title}</h4><p>{cert.subtitle}</p></div>
    </div>
  );

  return (
    <div className="certificate-book">
      <div className="book-frame">
        {flip && <div className="book-page">{page(certificates[flip.next])}</div>}
        <div key={current} className={`book-page book-page-top ${flip ? `flip-${flip.direction}` : ""}`}>{page(certificates[current])}</div>
        <div className="book-spine" />
      </div>
      <button type="button" className="book-arrow" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous certificate">‹</button>
      <button type="button" className="book-arrow" onClick={() => go(current + 1)} disabled={current === certificates.length - 1} aria-label="Next certificate">›</button>
      <div className="book-footer">
        <div className="book-dots">
          {certificates.map((cert, i) => <button key={cert.title} type="button" className={i === current ? "active" : ""} onClick={() => go(i)} aria-label={`Certificate ${i + 1}`} />)}
        </div>
        <p>Page {current + 1} of {certificates.length}</p>
      </div>
    </div>
  );
}

function Resumes() {
  const [activeId, setActiveId] = useState("python");
  const [preview, setPreview] = useState(false);
  const active = RESUMES.find((r) => r.id === activeId);

  return (
    <section id="resumes" className="section">
      <div className="section-container">
        <Heading number="07" label="RESUMES" first="The right resume" second="for the right role." />
        <p className="resumes-intro">Choose a role, then preview or download the PDF.</p>
        <Reveal className="resume-panel">
          <div className="resume-tabs">
            {RESUMES.map((r) => (
              <button key={r.id} type="button" className={`resume-tab ${r.id === activeId ? "active" : ""}`} onClick={() => { setActiveId(r.id); setPreview(false); }}>{r.tab}</button>
            ))}
          </div>
          <div className="resume-details">
            <h3>{active.role}</h3>
            <p className="resume-headline">{active.headline}</p>
            <p className="resume-summary">{active.summary}</p>
            <div className="resume-block"><strong>Key skills</strong><Chips className="resume-chips" items={active.focus} /></div>
            <div className="resume-block"><strong>Featured projects</strong><ul>{active.projects.map((p) => <li key={p}>{p}</li>)}</ul></div>
            <div className="resume-block"><strong>Best for</strong><p>{active.target}</p></div>
            <div className="resume-actions">
              <a href={active.file} download className="resume-download">Download PDF ↓</a>
              <button type="button" className="resume-preview-toggle" onClick={() => setPreview(!preview)}>{preview ? "Hide preview" : "Preview resume"}</button>
              <a href={active.file} target="_blank" rel="noopener noreferrer" className="resume-open">Open in new tab ↗</a>
            </div>
          </div>
          {preview && <div className="resume-preview"><iframe src={`${active.file}#view=FitH`} title={`${active.role} resume preview`} /></div>}
        </Reveal>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section contact-section">
      <div className="contact-inner">
        <Heading number="08" label="CONTACT" first="Let's build" second="something together." />
        <p>Open to Python Full Stack Developer roles, with AI/ML and Java experience as added strengths. Whether it's a quick question or a project idea, my inbox is open.</p>
        <a href="mailto:srinivasrahul838@gmail.com" className="contact-email">srinivasrahul838@gmail.com ↗</a>
        <div className="contact-details"><span>Bengaluru, Karnataka, India</span><span>+91 73376 34886</span></div>
        <div className="social-links">
          <a href="https://www.linkedin.com/in/rahul-s-6460b1238" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://github.com/RAHUL2525252525" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </section>
  );
}
