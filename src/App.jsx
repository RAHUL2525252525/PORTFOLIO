import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ShopSphere from "./projects/ShopSphere";
import BankSphere from "./projects/BankSphere";
import LifeDecisionAssistant from "./projects/LifeDecisionAssistant";
import AIExamCompanion from "./projects/AIExamCompanion";
import DigitalAnalyticsDashboard from "./projects/DigitalAnalyticsDashboard";
import GymSync from "./projects/GymSync";
import ResumeIQ from "./projects/ResumeIQ";
import PlantDiseaseDetection from "./projects/PlantDiseaseDetection";

import { sortGlobImages } from "./projects/galleryUtils";

import "./index.css";
import "./portfolio-extra.css"; /* new 3D projects section + single-resume styles */

/* ---------- PROJECT PREVIEW IMAGES ---------- */
/* NOTE: folder names are case-sensitive on Linux hosts (Vercel/Render). */

const shopsphereRaw = import.meta.glob("./assets/projects/shopsphere/*.png", { eager: true, import: "default" });
const banksphereRaw = import.meta.glob("./assets/projects/banksphere/*.png", { eager: true, import: "default" });
const lifeDecisionRaw = import.meta.glob("./assets/projects/lifedecisionassistant/*.png", { eager: true, import: "default" });
const aiExamRaw = import.meta.glob("./assets/projects/aiexamcompanion/*.png", { eager: true, import: "default" });
const digitalAnalyticsRaw = import.meta.glob("./assets/projects/digitalanalyticsdashboard/*.png", { eager: true, import: "default" });
const gymSyncRaw = import.meta.glob("./assets/projects/gymsync/*.png", { eager: true, import: "default" });
const resumeiqRaw = import.meta.glob("./assets/projects/ResumeIQ/*.png", { eager: true, import: "default" });
const plantDiseaseRaw = import.meta.glob("./assets/projects/plantdiseasedetection/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });

const SHOPSPHERE_IMAGE = sortGlobImages(shopsphereRaw)[0] ?? null;
const BANKSPHERE_IMAGE = sortGlobImages(banksphereRaw)[0] ?? null;
const LIFEDECISION_IMAGE = sortGlobImages(lifeDecisionRaw)[0] ?? null;
const AIEXAM_IMAGE = sortGlobImages(aiExamRaw)[0] ?? null;
const DIGITALANALYTICS_IMAGE = sortGlobImages(digitalAnalyticsRaw)[0] ?? null;
const GYMSYNC_IMAGE = sortGlobImages(gymSyncRaw)[0] ?? null;
const RESUMEIQ_IMAGE = sortGlobImages(resumeiqRaw)[0] ?? null;
const PLANTDISEASE_IMAGE = sortGlobImages(plantDiseaseRaw)[0] ?? null;

/* ---------- PROJECT ROUTES ---------- */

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

const hasRoute = (route) => Object.prototype.hasOwnProperty.call(ROUTES, route);

/* ---------- HASH ROUTING ---------- */

function getHashRoute() {
  return window.location.hash.replace(/^#\/?/, "").toLowerCase();
}

function scrollToSection(route, smooth = true) {
  if (!route) {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  const section = document.getElementById(route);
  if (section) section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

function useHashRoute() {
  const [route, setRoute] = useState(() => {
    const initial = getHashRoute();
    return hasRoute(initial) ? initial : "";
  });

  useEffect(() => {
    let timer;

    const handleHashChange = () => {
      const newRoute = getHashRoute();
      clearTimeout(timer);

      if (hasRoute(newRoute)) {
        setRoute(newRoute);
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      setRoute("");
      timer = setTimeout(() => scrollToSection(newRoute, true), 60);
    };

    window.addEventListener("hashchange", handleHashChange);

    const initialRoute = getHashRoute();
    if (initialRoute && !hasRoute(initialRoute)) {
      timer = setTimeout(() => scrollToSection(initialRoute, false), 80);
    }

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      clearTimeout(timer);
    };
  }, []);

  return route;
}

/* ---------- SCROLL REVEAL ---------- */

function Reveal({ children, as: Tag = "div", className = "", ...rest }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -45px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${inView ? "in-view" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/* ---------- INTRO LOADER + SCROLL PROGRESS ---------- */

function IntroLoader() {
  const [visible, setVisible] = useState(() => {
    try {
      return !window.sessionStorage.getItem("introSeen");
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem("introSeen", "1");
      } catch {
        /* ignore */
      }
    }, 1900);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="intro-loader" aria-hidden="true">
      <div className="intro-loader-grid" />
      <div className="intro-loader-orbit intro-orbit-one" />
      <div className="intro-loader-orbit intro-orbit-two" />
      <div className="intro-loader-core">R</div>
      <p className="intro-loader-label">LOADING PORTFOLIO</p>
      <div className="intro-loader-track">
        <span />
      </div>
    </div>
  );
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div className="scroll-progress" style={{ width: `${progress}%` }} aria-hidden="true" />;
}

/* ---------- PURE CSS 3D ---------- */

function Cube({ className }) {
  return (
    <div className={`h3-cube ${className}`}>
      <span className="f front" />
      <span className="f back" />
      <span className="f left" />
      <span className="f right" />
      <span className="f top" />
      <span className="f bottom" />
    </div>
  );
}

function Hero3D() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const move = (e) => {
      el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div className="hero3d" ref={ref} aria-hidden="true">
      <div className="h3-stage">
        <div className="h3-ring r1" />
        <div className="h3-ring r2" />
        <div className="h3-ring r3" />
        <div className="h3-orb o1" />
        <div className="h3-orb o2" />
        <div className="h3-orb o3" />
        <Cube className="c1" />
        <Cube className="c2" />
        <Cube className="c3" />
      </div>
    </div>
  );
}

function Effects3D() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    let last = null;

    const reset = (el) => {
      if (!el) return;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    const move = (e) => {
      const el = e.target.closest?.(".stat-card");
      if (last && last !== el) reset(last);
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    };

    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return null;
}

/* ---------- MAIN APP ---------- */

export default function App() {
  const route = useHashRoute();
  const ProjectPage = hasRoute(route) ? ROUTES[route] : null;

  if (ProjectPage) return <ProjectPage />;

  return (
    <div className="portfolio futuristic-portfolio">
      <IntroLoader />
      <ScrollProgress />
      <Effects3D />
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Education />
      <Certifications />
      <Resume />
      <Contact />
      <Footer />
    </div>
  );
}

/* ---------- NAVBAR ---------- */

const NAV_ITEMS = [
  ["about", "About"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["certifications", "Certifications"],
  ["resume", "Resume"],
  ["contact", "Contact"],
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
      let current = "";
      for (const [id] of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    setMobileMenu(false);

    if (getHashRoute() === sectionId) {
      scrollToSection(sectionId, true);
      return;
    }
    window.location.hash = `#${sectionId}`;
  };

  const handleLogoClick = (event) => {
    event.preventDefault();
    setMobileMenu(false);

    if (window.location.hash) window.location.hash = "";
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <div className="nav-container">
        <a href="#" className="nav-logo" onClick={handleLogoClick} aria-label="Go to homepage">
          <span className="logo-name">RAHUL</span>
          <span className="logo-dot">.</span>
        </a>

        <div id="main-navigation" className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          {NAV_ITEMS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "active" : ""}
              aria-current={activeSection === id ? "true" : undefined}
              onClick={(e) => handleNavClick(e, id)}
            >
              {label}
            </a>
          ))}
        </div>

        <a href="#resume" className="nav-contact" onClick={(e) => handleNavClick(e, "resume")}>
          Get Resume
          <span>↗</span>
        </a>

        <button
          type="button"
          className={`mobile-menu-button ${mobileMenu ? "active" : ""}`}
          onClick={() => setMobileMenu((previous) => !previous)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenu}
          aria-controls="main-navigation"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}

/* ---------- HERO ---------- */

function Hero() {
  const goTo = (hash) => (event) => {
    event.preventDefault();
    window.location.hash = hash;
  };

  return (
    <section className="hero-section">
      <div className="hero-grid-background" />
      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />

      <div className="hero-content">
        <Reveal className="hero-topline">
          <span className="hero-line" />
          <span>PYTHON FULL STACK DEVELOPER</span>
        </Reveal>

        <div className="hero-main">
          <Reveal className="hero-copy">
            <p className="hero-eyebrow">FASTAPI · DJANGO · FLASK · REACT.JS · POSTGRESQL</p>

            <h1>
              Rahul
              <br />
              <span>S.</span>
            </h1>

            <p className="hero-title">Python Full Stack Developer | FastAPI, Django &amp; React.js</p>

            <p className="hero-description">
              I build and ship complete web products — from relational database
              design to live deployment — with
              <strong>{" "}FastAPI, Django REST Framework and Flask</strong>{" "}
              on the backend and
              <strong>{" "}React.js</strong>{" "}
              on the front. Every project goes live with JWT authentication,
              Docker and GitHub Actions CI/CD.
            </p>

            <div className="hero-actions">
              <a href="#projects" className="hero-primary-button" onClick={goTo("#projects")}>
                View Projects
                <span>↗</span>
              </a>

              <a href="#resume" className="hero-secondary-button" onClick={goTo("#resume")}>
                Download Resume
              </a>
            </div>

            <div className="hero-meta">
              <span>
                <i />
                Bengaluru, India
              </span>
              <span>Open to Python Full Stack roles</span>
            </div>
          </Reveal>

          <Reveal className="hero-profile-area">
            <Hero3D />

            <div className="hero-tech-float hero-tech-float-one">
              <span className="tech-pulse" />
              PYTHON BACKENDS
            </div>
            <div className="hero-tech-float hero-tech-float-two">
              FASTAPI <span>✦</span> REACT
            </div>

            <div className="profile-orbit orbit-one" />
            <div className="profile-orbit orbit-two" />

            <div className="profile-decoration profile-decoration-one" />
            <div className="profile-decoration profile-decoration-two" />

            <div className="profile-frame">
              <div className="profile-inner">
                <img src="/rahul-profile.jpg" alt="Rahul S" className="profile-image" />
              </div>
            </div>

            <div className="profile-number">01</div>
          </Reveal>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <div className="scroll-line">
            <span />
          </div>
          <span>2026</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- ABOUT ---------- */

function About() {
  return (
    <section id="about" className="section about-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker">
            <span>01</span>
            ABOUT ME
          </div>

          <h2 className="massive-title">
            Python first.
            <br />
            <span>Builder always.</span>
          </h2>
        </Reveal>

        <div className="about-layout">
          <Reveal className="about-main">
            <p className="about-lead">
              I'm a Python full stack developer who ships complete products —
              from database design to live deployment.
            </p>

            <p>
              My core work is REST APIs with FastAPI, Flask and Django REST
              Framework, React.js frontends, PostgreSQL and MySQL databases,
              JWT authentication and Docker. I automate deployments with
              GitHub Actions CI/CD and host apps on Render and Vercel.
            </p>

            <p>
              During my internship at MR. TechLab LLP (AppMind AI) in Bengaluru
              I built and deployed full-stack web apps using Python, Flask,
              Django REST Framework, Firebase and Google Authentication,
              containerised with Docker and shipped through automated pipelines.
            </p>

            <p>
              I graduated with a B.E. in Computer Science &amp; Engineering
              (2026, 8.00 CGPA) after a Diploma in Computer Science, and I keep
              building independent projects like GymSync to sharpen my
              backend and testing skills.
            </p>
          </Reveal>

          <Reveal className="about-stats">
            <div className="stat-card">
              <strong>8</strong>
              <span>LIVE DEPLOYED APPLICATIONS</span>
            </div>
            <div className="stat-card">
              <strong>3</strong>
              <span>PYTHON BACKEND FRAMEWORKS</span>
            </div>
            <div className="stat-card">
              <strong>3</strong>
              <span>INTERNSHIP EXPERIENCES</span>
            </div>
            <div className="stat-card">
              <strong>8.0</strong>
              <span>B.E. CGPA OUT OF 10</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- SKILLS ---------- */

const SKILL_GROUPS = [
  {
    number: "01",
    title: "PYTHON BACKEND",
    description: "Async and relational Python backends with secure API design.",
    items: ["Python", "FastAPI", "Django REST Framework", "Flask", "REST APIs", "JWT Authentication", "Async Programming", "Celery", "Pytest", "Pandas", "Streamlit"],
  },
  {
    number: "02",
    title: "FRONTEND",
    description: "Responsive interfaces that talk to the APIs I build.",
    items: ["React.js", "JavaScript (ES6+)", "TypeScript", "Tailwind CSS", "HTML5", "CSS3", "Node.js", "Responsive Web Design"],
  },
  {
    number: "03",
    title: "DATABASES & AUTH",
    description: "Normalised schemas, fast queries, caching and secure sign-in.",
    items: ["PostgreSQL", "MySQL", "Redis", "Firebase (Firestore & Auth)", "Relational Schema Design", "Deep SQL Querying", "Google OAuth"],
  },
  {
    number: "04",
    title: "DEVOPS & TOOLS",
    description: "Containerised builds and automated deployments.",
    items: ["Docker", "Git", "GitHub Actions (CI/CD)", "Render", "Vercel", "Postman"],
  },
];

function Skills() {
  return (
    <section id="skills" className="section skills-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker blue-kicker">
            <span>02</span>
            TECHNICAL SKILLS
          </div>

          <h2 className="massive-title light-title">
            Tools I use to
            <br />
            <span>ship software.</span>
          </h2>
        </Reveal>

        <div className="skills-list">
          {SKILL_GROUPS.map((group) => (
            <Reveal key={group.title} className="skill-row">
              <div className="skill-number">{group.number}</div>

              <div className="skill-heading">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>

              <div className="skill-items">
                {group.items.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- EXPERIENCE ---------- */

const EXPERIENCES = [
  {
    type: "PYTHON FULL-STACK INTERNSHIP",
    role: "Python Full-Stack Developer Intern",
    company: "MR. TechLab LLP (AppMind AI) · Bengaluru",
    date: "JAN 2026 — MAY 2026",
    summary:
      "Built and deployed production full-stack web apps using Python, Flask, Django REST Framework, React.js, Firebase and Docker.",
    points: [
      "Developed and deployed full-stack web apps using Python (Flask, Django REST Framework), React.js, Firebase, MySQL and Google Authentication.",
      "Containerised every build with Docker and hosted on Vercel (frontend) and Render (backend).",
      "Configured GitHub Actions CI/CD pipelines for automated deployments to Render and Vercel, and secured API endpoints with JWT authentication.",
    ],
  },
  {
    type: "PYTHON & DATA INTERNSHIP",
    role: "Python & Data Science Intern — Software Dev Project",
    company: "Knowx Innovations (P) Ltd · Bengaluru",
    date: "MAR 2023 — JUN 2023",
    summary:
      "Second internship phase: a Python-based software development project with hands-on practical training.",
    points: [
      "Built, trained and evaluated Python projects end to end using the Python data and scientific stack.",
      "Practised end-to-end project workflows, from data preparation to final delivery.",
    ],
  },
  {
    type: "PYTHON & DATA INTERNSHIP",
    role: "Python & Data Science Intern — Training",
    company: "Knowx Innovations (P) Ltd · Bengaluru",
    date: "OCT 2022 — JAN 2023",
    summary:
      "First internship phase: structured training in Python programming, SQL and data visualization.",
    points: [
      "Completed training in Python, SQL databases, cloud computing and data visualization.",
      "Applied regression, linear algebra and data preprocessing to analyse structured datasets.",
    ],
  },
];

function Experience() {
  return (
    <section id="experience" className="section experience-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker">
            <span>03</span>
            EXPERIENCE
          </div>

          <h2 className="massive-title">
            Where I learned
            <br />
            <span>to build.</span>
          </h2>
        </Reveal>

        <div className="experience-list">
          {EXPERIENCES.map((experience) => (
            <Reveal key={`${experience.company}-${experience.date}`} className="experience-main-card">
              <div className="experience-top">
                <div>
                  <span className="experience-type">{experience.type}</span>
                  <h3>{experience.role}</h3>
                  <p className="experience-company">{experience.company}</p>
                </div>

                <span className="experience-date">{experience.date}</span>
              </div>

              <div className="experience-divider" />

              <div className="experience-content">
                <p className="experience-summary">{experience.summary}</p>

                <ul>
                  {experience.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- PROJECTS (3D CAROUSEL) ---------- */
/* Project data is unchanged. */

const PROJECTS = [
  {
    id: "gymsync",
    label: "PYTHON FULL-STACK APPLICATION",
    title: "GymSync",
    image: GYMSYNC_IMAGE,
    tech: ["Python", "FastAPI", "JavaScript", "React + Vite", "PostgreSQL", "Docker", "JWT Authentication", "GitHub Actions", "Postman", "Pytest"],
    backendNote:
      "Containerised gym tracking application with an asynchronous FastAPI backend, PostgreSQL and a React.js frontend, deployed to Vercel and Render through a GitHub Actions CI/CD pipeline.",
    liveLinks: [{ label: "Live Demo", url: "https://gymsync-app.onrender.com" }],
  },
  {
    id: "resumeiq",
    label: "PYTHON FULL-STACK APPLICATION",
    title: "ResumeIQ",
    image: RESUMEIQ_IMAGE,
    tech: ["Python", "Django", "Django REST Framework", "React.js", "MySQL", "JWT Authentication", "Gemini API", "Postman", "Docker"],
    backendNote:
      "AI resume analyzer that parses PDF resumes and scores them against job descriptions, built on a JWT-secured Django REST Framework backend with a React.js frontend.",
    liveLinks: [{ label: "Live Demo", url: "https://resumeiq-wxje.onrender.com/app" }],
  },
  {
    id: "digitalanalyticsdashboard",
    label: "PYTHON FULL-STACK APPLICATION",
    title: "Digital Analytics Dashboard",
    image: DIGITALANALYTICS_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Postman", "Docker", "Pytest", "JWT Authentication"],
    backendNote:
      "Users upload CSV files that an automated pipeline cleans and turns into interactive charts, with an AI chatbot that answers questions about the uploaded data.",
    liveLinks: [{ label: "Live Demo", url: "https://digital-dashboard1.onrender.com" }],
  },
  {
    id: "aiexamcompanion",
    label: "AI / ML APPLICATION",
    title: "AI Exam Companion",
    image: AIEXAM_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Groq API", "OpenRouter API", "Docker"],
    backendNote:
      "AI exam preparation chatbot with 10-stage mock tests and a real-time performance dashboard, built on a Flask backend with Firebase and Google authentication.",
    liveLinks: [{ label: "Live Demo", url: "https://ai-exam-companion-ghzc.onrender.com" }],
  },
  {
    id: "lifedecisionassistant",
    label: "AI / ML APPLICATION",
    title: "Life Decision Assistant",
    image: LIFEDECISION_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Groq API", "OpenRouter API", "Flutter", "Docker"],
    backendNote:
      "Multi-LLM decision-support platform with a companion Flutter Android app, routing across the Groq, Gemini and OpenRouter APIs for comparisons, goal planning and risk scoring.",
    liveLinks: [{ label: "Live Demo", url: "https://life-decision-assistant-63pu.onrender.com" }],
  },
  {
    id: "plantdiseasedetection",
    label: "AI / ML APPLICATION",
    title: "Plant Disease Detection",
    image: PLANTDISEASE_IMAGE,
    tech: ["Python", "TensorFlow", "Keras", "CNN", "Streamlit", "Machine Learning", "Kaggle Dataset"],
    backendNote:
      "CNN-based plant leaf disease classifier trained on a 1.5 GB Kaggle dataset, reaching 90% validation accuracy, with a Streamlit interface for live predictions and PDF reports.",
    liveLinks: [
      {
        label: "Live Demo",
        url: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/",
      },
    ],
  },
  {
    id: "banksphere",
    label: "JAVA FULL-STACK APPLICATION",
    title: "BankSphere",
    image: BANKSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "REST APIs", "JWT Authentication", "RBAC", "Maven", "Docker", "Postman", "JUnit"],
    backendNote:
      "Online banking system built in Java/Spring Boot with JWT authentication, role-based access (user and admin), account and transaction management, and a React.js frontend served from the same Dockerized service.",
    liveLinks: [{ label: "Live Demo", url: "https://online-banking-system-17od.onrender.com" }],
  },
  {
    id: "shopsphere",
    label: "JAVA FULL-STACK APPLICATION",
    title: "ShopSphere",
    image: SHOPSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Data JPA", "React.js", "MySQL", "REST APIs", "RBAC", "JWT Authentication", "Maven", "Docker", "Postman", "JUnit"],
    backendNote:
      "Full-featured e-commerce platform built in Java/Spring Boot with product catalogs, cart and order workflows, role-based access control and a React.js storefront.",
    liveLinks: [{ label: "Live Demo", url: "https://shopsphere-c109.onrender.com" }],
  },
];

function openProject(projectId) {
  window.location.hash = `#${projectId}`;
}

function Projects() {
  const count = PROJECTS.length;
  const step = 360 / count;

  // `turn` is an unbounded counter so the ring always spins the short way round
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const sceneRef = useRef(null);

  const active = ((turn % count) + count) % count;
  const project = PROJECTS[active];

  const goBy = useCallback((delta) => setTurn((t) => t + delta), []);

  const goTo = (index) => {
    let delta = index - active;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    if (delta) goBy(delta);
  };

  // Gentle auto-rotation until the visitor interacts
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => goBy(1), 5200);
    return () => clearInterval(id);
  }, [paused, goBy]);

  const onPointerDown = (e) => {
    dragRef.current = { x: e.clientX, moved: false };
    setPaused(true);
  };

  const onPointerUp = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 45) goBy(dx < 0 ? 1 : -1);
  };

  const onMouseMove = (e) => {
    const el = sceneRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setTilt({
      x: -((e.clientY - r.top) / r.height - 0.5) * 8,
      y: ((e.clientX - r.left) / r.width - 0.5) * 10,
    });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      setPaused(true);
      goBy(1);
    }
    if (e.key === "ArrowLeft") {
      setPaused(true);
      goBy(-1);
    }
  };

  return (
    <section id="projects" className="section projects-section p3d-section">
      <div className="p3d-floor" aria-hidden="true" />

      <div className="section-container">
        <Reveal>
          <div className="section-kicker">
            <span>04</span>
            PROJECTS
          </div>

          <h2 className="massive-title light-title">
            Things I've
            <br />
            <span>built and shipped.</span>
          </h2>

          <p className="projects-intro">
            Eight deployed applications — Python full-stack builds, AI/ML
            projects and Java/Spring Boot systems — covering REST APIs,
            relational databases, authentication and Dockerized deployments,
            end to end. Drag, swipe or use the arrows to spin the gallery.
          </p>
        </Reveal>

        <div
          className="p3d-scene"
          ref={sceneRef}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Project gallery"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            dragRef.current = null;
            setTilt({ x: 0, y: 0 });
          }}
          onMouseMove={onMouseMove}
          onMouseEnter={() => setPaused(true)}
          style={{ "--n": count, "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg` }}
        >
          <div className="p3d-tilt">
            <div className="p3d-ring" style={{ "--turn": `${-turn * step}deg` }}>
              {PROJECTS.map((p, i) => {
                const offset = Math.abs(((i - active + count + count / 2) % count) - count / 2);
                return (
                  <button
                    type="button"
                    key={p.id}
                    className={`p3d-card ${i === active ? "is-active" : ""} ${offset === 1 ? "is-near" : ""}`}
                    style={{ "--a": `${i * step}deg` }}
                    onClick={() => (i === active ? openProject(p.id) : (setPaused(true), goTo(i)))}
                    aria-label={i === active ? `Open ${p.title}` : `Show ${p.title}`}
                    aria-current={i === active ? "true" : undefined}
                  >
                    {p.image ? (
                      <img src={p.image} alt="" draggable="false" />
                    ) : (
                      <span className="p3d-card-empty">{p.title}</span>
                    )}
                    <span className="p3d-card-shade" />
                    <span className="p3d-card-meta">
                      <small>{p.label}</small>
                      <strong>{p.title}</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p3d-reflection" aria-hidden="true" />
        </div>

        <div className="p3d-controls">
          <button
            type="button"
            className="p3d-arrow"
            onClick={() => (setPaused(true), goBy(-1))}
            aria-label="Previous project"
          >
            ‹
          </button>

          <div className="p3d-dots" role="tablist" aria-label="Choose a project">
            {PROJECTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={p.title}
                className={i === active ? "active" : ""}
                onClick={() => (setPaused(true), goTo(i))}
              />
            ))}
          </div>

          <button
            type="button"
            className="p3d-arrow"
            onClick={() => (setPaused(true), goBy(1))}
            aria-label="Next project"
          >
            ›
          </button>
        </div>

        <article className="p3d-detail" key={project.id} aria-live="polite">
          <div className="p3d-detail-head">
            <span className="p3d-detail-label">{project.label}</span>
            <span className="p3d-detail-count">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          </div>

          <h3>{project.title}</h3>
          <p className="p3d-detail-note">{project.backendNote}</p>

          <div className="p3d-detail-tech">
            {project.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className="p3d-detail-actions">
            <button type="button" className="project-open-button" onClick={() => openProject(project.id)}>
              Open Project
              <span>↗</span>
            </button>

            {project.liveLinks.map((link) => (
              <a key={link.label} className="p3d-live" href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
                <span>↗</span>
              </a>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

/* ---------- EDUCATION ---------- */

function Education() {
  return (
    <section id="education" className="section education-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker">
            <span>05</span>
            EDUCATION
          </div>

          <h2 className="massive-title">
            Where it
            <br />
            <span>started.</span>
          </h2>
        </Reveal>

        <Reveal className="education-main">
          <div className="education-year">2026</div>

          <div className="education-info">
            <span>B.E. — COMPUTER SCIENCE & ENGINEERING</span>

            <h3>ACS College of Engineering, Bengaluru</h3>

            <p>
              Bachelor of Engineering in Computer Science &
              Engineering (2023 – 2026). Preceded by a Diploma at
              PVP Polytechnic, Bengaluru (2020 – 2023), completed
              with First Class with Distinction.
            </p>

            <div className="education-bottom">
              <span>
                CGPA: <strong>8.00 / 10</strong>
              </span>
              <span>Bengaluru, India</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- CERTIFICATIONS (unchanged) ---------- */

const CERTIFICATIONS = [
  {
    title: "Python Full Stack Software Development",
    issuer: "Qspiders Training Institute",
    description:
      "Structured training in full-stack Python development — from backend APIs to frontend integration.",
  },
  {
    title: "Python Programming & Cloud Computing Fundamentals",
    issuer: "Infosys Springboard (2025)",
    description:
      "Core Python scripting, object-oriented principles and cloud deployment models.",
  },
  {
    title: "Green Skills & Artificial Intelligence",
    issuer: "Skills4Future Program — Edunet Foundation, AICTE & Shell India (2026)",
    description:
      "Program covering Green Skills and Artificial Intelligence, with hands-on training in Python, Power BI, Tableau and Data Cleaning.",
  },
  {
    title: "AI & Data Science Internship Certificates",
    issuer: "Knowx Innovations (P) Ltd.",
    description:
      "Two internship certificates covering Python, SQL, machine learning, OpenCV, Keras, TensorFlow and deep learning.",
  },
];

const INTERNSHIP_CERTIFICATES = [
  {
    title: "AI Internship",
    subtitle: "MR. TechLab LLP (AppMind AI) · Jan 2026 – May 2026",
    image: "/certificates/appmind-ai-internship.jpg",
  },
  {
    title: "AI & Data Science Internship — Software Dev Project",
    subtitle: "Knowx Innovations (P) Ltd. · Mar 2023 – Jun 2023",
    image: "/certificates/knowx-software-dev-internship.jpg",
  },
  {
    title: "AI & Data Science Internship — Training",
    subtitle: "Knowx Innovations (P) Ltd. · Oct 2022 – Jan 2023",
    image: "/certificates/knowx-training-internship.jpg",
  },
  {
    title: "Green Skills & Generative AI Training",
    subtitle: "Skills4Future — Edunet Foundation, AICTE & Shell India Markets Pvt. Ltd.",
    image: "/certificates/skills4future-genai.jpg",
  },
];

function Certifications() {
  const [failed, setFailed] = useState([]);

  useEffect(() => {
    let cancelled = false;
    INTERNSHIP_CERTIFICATES.forEach((cert) => {
      const probe = new Image();
      probe.onerror = () => {
        if (cancelled) return;
        setFailed((previous) =>
          previous.includes(cert.image) ? previous : [...previous, cert.image]
        );
      };
      probe.src = cert.image;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableCertificates = useMemo(
    () => INTERNSHIP_CERTIFICATES.filter((cert) => !failed.includes(cert.image)),
    [failed]
  );

  return (
    <section id="certifications" className="section certification-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker">
            <span>06</span>
            CERTIFICATIONS
          </div>

          <h2 className="massive-title">
            Proof of
            <br />
            <span>continuous learning.</span>
          </h2>
        </Reveal>

        <div className="certification-grid">
          {CERTIFICATIONS.map((cert, index) => (
            <Reveal key={cert.title} className="certificate-item">
              <div className="certificate-number">0{index + 1}</div>

              <div className="certificate-content">
                <h3>{cert.title}</h3>
                <strong>{cert.issuer}</strong>
                <p>{cert.description}</p>
              </div>

              <div className="certificate-arrow">↗</div>
            </Reveal>
          ))}
        </div>

        {availableCertificates.length > 0 && (
          <>
            <Reveal className="certificate-book-heading">
              <h3>Flip through my certificates</h3>

              <p>
                My internship certificates and Skills4Future training
                certificate — click the arrows to turn the page.
              </p>
            </Reveal>

            <Reveal>
              <CertificateBook certificates={availableCertificates} />
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- CERTIFICATE BOOK (unchanged) ---------- */

const FLIP_DURATION_MS = 620;

function CertificateBook({ certificates }) {
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(null);
  const flipTimeoutRef = useRef(null);

  useEffect(() => {
    certificates.forEach((cert) => {
      const preloadImage = new Image();
      preloadImage.src = cert.image;
    });
  }, [certificates]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
    };
  }, []);

  const safeIndex = Math.min(index, certificates.length - 1);

  const goToIndex = (target) => {
    if (flip || target === safeIndex || target < 0 || target >= certificates.length) return;

    setFlip({ dir: target > safeIndex ? "next" : "prev", to: target });

    flipTimeoutRef.current = setTimeout(() => {
      setIndex(target);
      setFlip(null);
      flipTimeoutRef.current = null;
    }, FLIP_DURATION_MS);
  };

  const current = certificates[safeIndex];
  const incoming = flip ? certificates[flip.to] : null;

  return (
    <div className="certificate-book-wrap">
      <div className="certificate-book">
        <button
          type="button"
          className="book-arrow book-arrow-left"
          onClick={() => goToIndex(safeIndex - 1)}
          disabled={safeIndex === 0 || Boolean(flip)}
          aria-label="Previous certificate"
        >
          ‹
        </button>

        <div className="book-frame">
          {incoming && (
            <div className="book-page book-page-under">
              <CertificatePage cert={incoming} />
            </div>
          )}

          <div
            className={`book-page book-page-top ${flip?.dir === "next" ? "flip-next" : ""} ${
              flip?.dir === "prev" ? "flip-prev" : ""
            }`}
          >
            <CertificatePage cert={current} />
          </div>

          <div className="book-spine" />
        </div>

        <button
          type="button"
          className="book-arrow book-arrow-right"
          onClick={() => goToIndex(safeIndex + 1)}
          disabled={safeIndex === certificates.length - 1 || Boolean(flip)}
          aria-label="Next certificate"
        >
          ›
        </button>
      </div>

      <div className="book-footer">
        <div className="book-dots" role="tablist" aria-label="Certificate pages">
          {certificates.map((cert, dotIndex) => (
            <button
              key={cert.title}
              type="button"
              className={dotIndex === safeIndex ? "active" : ""}
              onClick={() => goToIndex(dotIndex)}
              aria-label={`Go to certificate ${dotIndex + 1}`}
              aria-selected={dotIndex === safeIndex}
              role="tab"
            />
          ))}
        </div>

        <p className="book-page-count">
          Page {safeIndex + 1} of {certificates.length}
        </p>
      </div>
    </div>
  );
}

function CertificatePage({ cert }) {
  return (
    <div className="book-page-inner">
      <div className="book-page-image-wrap">
        <img src={cert.image} alt={cert.title} />
      </div>

      <div className="book-page-caption">
        <h4>{cert.title}</h4>
        <p>{cert.subtitle}</p>
      </div>
    </div>
  );
}

/* ---------- RESUME (single Python resume) ---------- */
/* Put the PDF in  public/resumes/Rahul_S_Resume.pdf  */

const RESUME = {
  role: "Python Full Stack Developer",
  headline: "FastAPI, Django REST, Flask and React.js",
  file: "/resumes/Rahul_S_Resume.pdf",
  summary:
    "End-to-end web applications from relational database design to cloud deployment, with JWT authentication, Docker and GitHub Actions CI/CD.",
  focus: ["FastAPI", "Django REST Framework", "Flask", "React.js", "PostgreSQL", "MySQL", "Redis", "Docker", "CI/CD"],
  projects: ["GymSync", "ResumeIQ", "Digital Analytics Dashboard"],
  target: "Python Developer, Backend Developer, Full Stack Developer",
};

function Resume() {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <section id="resume" className="section resumes-section">
      <div className="section-container">
        <Reveal>
          <div className="section-kicker blue-kicker">
            <span>07</span>
            RESUME
          </div>

          <h2 className="massive-title light-title">
            My resume,
            <br />
            <span>one click away.</span>
          </h2>

          <p className="resumes-intro">Preview it here or download the PDF.</p>
        </Reveal>

        <Reveal className="resume-panel">
          <div className="resume-body">
            <div className="resume-details">
              <h3>{RESUME.role}</h3>
              <p className="resume-headline">{RESUME.headline}</p>
              <p className="resume-summary">{RESUME.summary}</p>

              <div className="resume-block">
                <strong>Key skills</strong>
                <div className="resume-chips">
                  {RESUME.focus.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>

              <div className="resume-block">
                <strong>Featured projects</strong>
                <ul>
                  {RESUME.projects.map((project) => (
                    <li key={project}>{project}</li>
                  ))}
                </ul>
              </div>

              <div className="resume-block">
                <strong>Best for</strong>
                <p>{RESUME.target}</p>
              </div>

              <div className="resume-actions">
                <a href={RESUME.file} download className="resume-download">
                  Download PDF
                  <span>↓</span>
                </a>

                <button
                  type="button"
                  className="resume-preview-toggle"
                  onClick={() => setShowPreview((previous) => !previous)}
                  aria-expanded={showPreview}
                >
                  {showPreview ? "Hide preview" : "Preview resume"}
                </button>

                <a href={RESUME.file} target="_blank" rel="noopener noreferrer" className="resume-open">
                  Open in new tab
                  <span>↗</span>
                </a>
              </div>
            </div>

            {showPreview && (
              <div className="resume-preview">
                <iframe src={`${RESUME.file}#view=FitH`} title="Resume preview" />
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- CONTACT ---------- */

function Contact() {
  return (
    <section id="contact" className="section contact-section">
      <div className="contact-background">
        <div />
        <div />
        <div />
      </div>

      <div className="contact-inner">
        <Reveal>
          <div className="section-kicker contact-kicker">
            <span>08</span>
            CONTACT
          </div>

          <h2>
            Let's build
            <br />
            <span>something together.</span>
          </h2>

          <p>
            Open to Python Full Stack and Backend Developer roles. Whether it's
            a quick question or a project idea, my inbox is open.
          </p>

          <a href="mailto:srinivasrahul838@gmail.com" className="contact-email">
            srinivasrahul838@gmail.com
            <span>↗</span>
          </a>

          <div className="contact-details">
            <span>Bengaluru, Karnataka, India</span>
            <span>+91 73376 34886</span>
          </div>

          <div className="social-links">
            <a href="https://www.linkedin.com/in/rahul-s-6460b1238" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>

            <a href="https://github.com/RAHUL2525252525" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */

function Footer() {
  return (
    <footer className="footer">
      <div>
        RAHUL<span>.</span>
      </div>

      <p>Built with React.js</p>

      <span>© 2026 Rahul S. All rights reserved.</span>
    </footer>
  );
}
