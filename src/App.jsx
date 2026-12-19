import React, { useEffect, useMemo, useRef, useState } from "react";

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

/* ---------- PROJECT PREVIEW IMAGES (folder names are case-sensitive on Linux hosts) ---------- */

const shopsphereRaw = import.meta.glob("./assets/projects/shopsphere/*.png", { eager: true, import: "default" });
const banksphereRaw = import.meta.glob("./assets/projects/banksphere/*.png", { eager: true, import: "default" });
const lifeDecisionRaw = import.meta.glob("./assets/projects/lifedecisionassistant/*.png", { eager: true, import: "default" });
const aiExamRaw = import.meta.glob("./assets/projects/aiexamcompanion/*.png", { eager: true, import: "default" });
const digitalAnalyticsRaw = import.meta.glob("./assets/projects/digitalanalyticsdashboard/*.png", { eager: true, import: "default" });
const gymSyncRaw = import.meta.glob("./assets/projects/gymsync/*.png", { eager: true, import: "default" });
const resumeiqRaw = import.meta.glob("./assets/projects/ResumeIQ/*.png", { eager: true, import: "default" });
const plantDiseaseRaw = import.meta.glob("./assets/projects/plantdiseasedetection/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });

const first = (raw) => sortGlobImages(raw)[0] ?? null;

/* ---------- ROUTES + HASH ROUTING ---------- */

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

const ROLE_TABS = [
  { id: "all", label: "All" },
  { id: "python", label: "Python" },
  { id: "ai-ml", label: "AI & ML" },
  { id: "java", label: "Java" },
];
const ROLE_IDS = ROLE_TABS.map((t) => t.id);
const isRoleHash = (route) => ROLE_IDS.includes(route);

const getHashRoute = () => window.location.hash.replace(/^#\/?/, "").toLowerCase();

function scrollToSection(route, smooth = true) {
  if (!route) {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  const section = document.getElementById(isRoleHash(route) ? "projects" : route);
  if (section) section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

function useHashRoute() {
  const [route, setRoute] = useState(() => {
    const initial = getHashRoute();
    return hasRoute(initial) ? initial : "";
  });

  useEffect(() => {
    let timer;
    const onChange = () => {
      const next = getHashRoute();
      clearTimeout(timer);
      if (hasRoute(next)) {
        setRoute(next);
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      setRoute("");
      timer = setTimeout(() => scrollToSection(next, true), 60);
    };
    window.addEventListener("hashchange", onChange);
    const initial = getHashRoute();
    if (initial && !hasRoute(initial)) timer = setTimeout(() => scrollToSection(initial, false), 80);
    return () => {
      window.removeEventListener("hashchange", onChange);
      clearTimeout(timer);
    };
  }, []);

  return route;
}

/* ---------- SHARED HELPERS ---------- */

function Reveal({ children, as: Tag = "div", className = "", ...rest }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${inView ? "in-view" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div className="progress" style={{ width: `${p}%` }} aria-hidden="true" />;
}

/* 3D tilt on any element with the .tilt class (desktop only) */
function TiltEffect() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    let last = null;
    const reset = (el) => {
      el?.style.setProperty("--rx", "0deg");
      el?.style.setProperty("--ry", "0deg");
    };
    const move = (e) => {
      const el = e.target.closest?.(".tilt");
      if (last && last !== el) reset(last);
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((-(e.clientY - r.top) / r.height + 0.5) * 12).toFixed(2)}deg`);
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
    <div className="portfolio">
      <ScrollProgress />
      <TiltEffect />
      <Navbar />
      <Hero />
      <Marquee />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Education />
      <Certifications />
      <Resumes />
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
  ["certifications", "Certificates"],
  ["resumes", "Resumes"],
  ["contact", "Contact"],
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => {
      let current = "";
      for (const [id] of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    if (getHashRoute() === id) scrollToSection(id, true);
    else window.location.hash = `#${id}`;
  };

  const home = (e) => {
    e.preventDefault();
    setOpen(false);
    if (window.location.hash) window.location.hash = "";
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className="nav">
      <div className="nav-in">
        <a href="#" className="logo" onClick={home} aria-label="Go to homepage">
          <b>R</b>ahul
        </a>

        <div id="main-navigation" className={`links ${open ? "open" : ""}`}>
          {NAV_ITEMS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""} onClick={(e) => go(e, id)}>
              {label}
            </a>
          ))}
        </div>

        <a href="#resumes" className="nav-cta" onClick={(e) => go(e, "resumes")}>
          Get resume
        </a>

        <button
          type="button"
          className={`burger ${open ? "active" : ""}`}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="main-navigation"
        >
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}

/* ---------- HERO: a real 3D cube that follows the mouse ---------- */

const CUBE_FACES = ["front", "back", "right", "left", "top", "bottom"];
const CUBE_LABELS = { back: "Python", right: "AI / ML", left: "Java", top: "FastAPI", bottom: "TensorFlow" };

function HeroCube() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(hover: none)").matches) return;
    const move = (e) => {
      el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div className="cube-scene" ref={ref}>
      <div className="cube-tilt">
        <div className="cube">
          {CUBE_FACES.map((face) => (
            <div key={face} className={`cube-face ${face}`}>
              {face === "front" ? (
                <img src="/rahul-profile.jpg" alt="Rahul S" />
              ) : (
                <span>{CUBE_LABELS[face]}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="cube-shadow" aria-hidden="true" />
      <span className="chip chip-a">Python backends</span>
      <span className="chip chip-b">Multi-LLM apps</span>
      <span className="chip chip-c">90% CNN accuracy</span>
    </div>
  );
}

function Hero() {
  const goTo = (hash) => (e) => {
    e.preventDefault();
    window.location.hash = hash;
  };

  return (
    <section className="hero">
      <div className="hero-in">
        <div className="hero-copy">
          <p className="hero-kicker">Python &amp; AI/ML engineer · Bengaluru</p>

          <h1>
            <span className="h1-line">Rahul</span>
            <span className="h1-line h1-alt">S.</span>
          </h1>

          <p className="hero-title">Python &amp; AI/ML Engineer | Scalable Backends &amp; Intelligent Systems</p>

          <p className="hero-desc">
            I build scalable, secure backends with <strong>FastAPI, Django REST and Flask</strong> and ship the
            intelligent layer on top: <strong>CNN models and multi-LLM applications</strong> built with TensorFlow,
            Gemini, Groq and OpenRouter. I also bring side experience in <strong>Java (Spring Boot)</strong>. Every
            project goes live with JWT authentication, Docker and GitHub Actions CI/CD.
          </p>

          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary" onClick={goTo("#projects")}>
              View projects
            </a>
            <a href="#resumes" className="btn btn-ghost" onClick={goTo("#resumes")}>
              Download resume
            </a>
          </div>

          <p className="hero-open">
            <i /> Open to Python &amp; AI/ML roles
          </p>
        </div>

        <HeroCube />
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["Python", "FastAPI", "Django", "Flask", "TensorFlow", "Gemini", "Groq", "Docker", "React", "Spring Boot"];
  const row = [...words, ...words];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((w, i) => (
          <span key={`${w}-${i}`}>{w}</span>
        ))}
      </div>
    </div>
  );
}

/* ---------- ABOUT ---------- */

function About() {
  return (
    <section id="about" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">About me</p>
          <h2 className="big">
            Python first.
            <br />
            Builder always.
          </h2>
        </Reveal>

        <div className="about-grid">
          <Reveal className="about-text">
            <p className="lead">
              I'm a Python and AI/ML developer who ships complete products — from database design to live deployment —
              with Java full-stack experience on the side.
            </p>
            <p>
              My core work is in Python: REST APIs with FastAPI, Flask and Django REST Framework, React.js frontends,
              PostgreSQL and MySQL, JWT authentication and Docker. I automate deployments with GitHub Actions CI/CD and
              host apps on Render and Vercel. On the side, I have also built Java Spring Boot systems with Spring
              Security and Spring Data JPA in BankSphere and ShopSphere.
            </p>
            <p>
              During my AI internship at MR. TechLab LLP (AppMind AI) I built and deployed three full-stack web apps —
              AI Exam Companion, Life Decision Assistant and Digital Analytics Dashboard — using Flask, Firebase and
              Google Authentication, plus a companion Flutter Android APK. I orchestrated multi-LLM pipelines across
              Gemini, Groq and OpenRouter. I also completed two AI &amp; Data Science internship phases at Knowx
              Innovations, working with Python, SQL, machine learning, OpenCV, Keras and TensorFlow.
            </p>
            <p>
              For my B.E. major project, Plant Disease Detection, I trained a CNN on a 1.5 GB Kaggle crop-leaf image
              dataset to detect plant diseases, reaching 90% validation accuracy, with a Streamlit interface for live
              predictions and downloadable PDF reports.
            </p>
          </Reveal>

          <Reveal className="stats">
            {[
              ["8", "Live deployed applications"],
              ["90%", "CNN validation accuracy"],
              ["3", "Tracks: Python, AI/ML, Java"],
              ["3", "Internship experiences"],
            ].map(([n, label]) => (
              <div key={label} className="stat tilt">
                <strong>{n}</strong>
                <span>{label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- SKILLS ---------- */

const SKILL_GROUPS = [
  {
    title: "Python ecosystem",
    description: "Async and relational Python backends with secure API design.",
    items: ["Python", "FastAPI", "Django REST Framework", "Flask", "REST APIs", "JWT Authentication", "Async Programming", "React.js", "JavaScript (ES6+)", "PostgreSQL", "MySQL", "Firebase (Firestore & Auth)", "Docker", "GitHub Actions (CI/CD)", "Pytest", "Postman", "Render", "Vercel"],
  },
  {
    title: "AI & machine learning",
    description: "Deep learning, computer vision, LLM integrations and data tooling.",
    items: ["TensorFlow", "Keras", "CNN", "Transfer Learning (VGG16)", "OpenCV", "Scikit-learn", "LangChain", "RAG", "Gemini API", "Groq API", "OpenRouter API", "Prompt Engineering", "Pandas", "NumPy", "Matplotlib", "Power BI", "Tableau", "EDA & Data Cleaning", "Streamlit", "Flutter"],
  },
  {
    title: "Java (additional experience)",
    description: "Spring Boot services, security and testing from full-stack projects.",
    items: ["Core & Advanced Java", "Spring Boot", "Spring Security", "Spring Data JPA", "JDBC", "REST APIs", "JWT Authentication", "RBAC", "Maven", "JUnit", "OOP & DSA", "React.js", "PostgreSQL", "MySQL", "Schema Design & Indexing", "Docker", "Git", "Postman"],
  },
];

function Skills() {
  return (
    <section id="skills" className="sec sec-ink">
      <div className="wrap">
        <Reveal>
          <p className="tag">Technical skills</p>
          <h2 className="big">
            Tools I use to
            <br />
            ship software.
          </h2>
        </Reveal>

        <div className="skill-grid">
          {SKILL_GROUPS.map((group, i) => (
            <Reveal key={group.title} className={`skill-card tilt sk-${i}`}>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <div className="pills">
                {group.items.map((s) => (
                  <span key={s}>{s}</span>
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
    type: "Python, AI & full-stack internship",
    role: "AI Engineering Intern",
    company: "MR. TechLab LLP (AppMind AI) · Bengaluru",
    date: "Jan 2026 – May 2026",
    summary: "Built and deployed three production full-stack web apps and a companion Flutter Android APK using Python, Flask, Firebase and Docker.",
    points: [
      "Built and deployed 3 full-stack web apps using Python, Flask, Firebase and Google Authentication; containerised with Docker and hosted on Vercel (frontend) and Render (backend).",
      "Architected multi-LLM pipelines across the Groq, Gemini and OpenRouter APIs for automated reasoning, study assistance and data analytics.",
      "Developed AI Exam Companion, Life Decision Assistant and Digital Analytics Dashboard, with GitHub Actions CI/CD to Render and Vercel.",
    ],
  },
  {
    type: "AI & data science internship",
    role: "AI & Data Science Intern — Software Dev Project",
    company: "Knowx Innovations (P) Ltd · Bengaluru",
    date: "Mar 2023 – Jun 2023",
    summary: "Second internship phase: training and a software development project in Python-based Artificial Intelligence, Machine Learning, Deep Learning and Data Science.",
    points: [
      "Built, trained and evaluated CNNs and fine-tuned VGG16 image classification models using TensorFlow and Keras.",
      "Developed computer vision pipelines with OpenCV across applied AI projects.",
    ],
  },
  {
    type: "AI & data science internship",
    role: "AI & Data Science Intern — Training",
    company: "Knowx Innovations (P) Ltd · Bengaluru",
    date: "Oct 2022 – Jan 2023",
    summary: "First internship phase: structured training in Artificial Intelligence, Data Science, Python programming and machine learning.",
    points: [
      "Completed training in Python, SQL, machine learning algorithms, cloud computing, OpenCV, Keras and TensorFlow.",
      "Applied regression, linear algebra and data preprocessing to analyse structured datasets.",
    ],
  },
];

function Experience() {
  return (
    <section id="experience" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Experience</p>
          <h2 className="big">
            Where I learned
            <br />
            to build.
          </h2>
        </Reveal>

        <div className="exp-list">
          {EXPERIENCES.map((x, i) => (
            <Reveal key={`${x.company}-${x.date}`} className="exp-card" style={{ "--i": i }}>
              <div className="exp-top">
                <div>
                  <span className="exp-type">{x.type}</span>
                  <h3>{x.role}</h3>
                  <p className="exp-company">{x.company}</p>
                </div>
                <span className="exp-date">{x.date}</span>
              </div>
              <div className="exp-body">
                <p className="exp-summary">{x.summary}</p>
                <ul>
                  {x.points.map((p) => (
                    <li key={p}>{p}</li>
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

/* ---------- PROJECTS: 3D rotating ring ---------- */

const PROJECTS = [
  {
    id: "gymsync",
    category: "python",
    label: "Python full-stack",
    title: "GymSync",
    image: first(gymSyncRaw),
    tech: ["Python", "FastAPI", "JavaScript", "React + Vite", "PostgreSQL", "Docker", "JWT Authentication", "GitHub Actions", "Postman", "Pytest"],
    note: "Containerised gym tracking application with an asynchronous FastAPI backend, PostgreSQL and a React.js frontend, deployed to Vercel and Render through a GitHub Actions CI/CD pipeline.",
    live: "https://gymsync-app.onrender.com",
  },
  {
    id: "resumeiq",
    category: "python",
    label: "Python full-stack",
    title: "ResumeIQ",
    image: first(resumeiqRaw),
    tech: ["Python", "Django", "Django REST Framework", "React.js", "MySQL", "JWT Authentication", "Gemini API", "Postman", "Docker"],
    note: "AI resume analyzer that parses PDF resumes and scores them against job descriptions, built on a JWT-secured Django REST Framework backend with a React.js frontend.",
    live: "https://resumeiq-wxje.onrender.com/app",
  },
  {
    id: "digitalanalyticsdashboard",
    category: "python",
    label: "Python full-stack",
    title: "Digital Analytics Dashboard",
    image: first(digitalAnalyticsRaw),
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Postman", "Docker", "Pytest", "JWT Authentication"],
    note: "Users upload CSV files that an automated pipeline cleans and turns into interactive charts, with an AI chatbot that answers questions about the uploaded data.",
    live: "https://digital-dashboard1.onrender.com",
  },
  {
    id: "aiexamcompanion",
    category: "ai-ml",
    label: "AI / ML application",
    title: "AI Exam Companion",
    image: first(aiExamRaw),
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Groq API", "OpenRouter API", "Docker"],
    note: "AI exam preparation chatbot with 10-stage mock tests and a real-time performance dashboard, built on a Flask backend with Firebase and Google authentication.",
    live: "https://ai-exam-companion-ghzc.onrender.com",
  },
  {
    id: "lifedecisionassistant",
    category: "ai-ml",
    label: "AI / ML application",
    title: "Life Decision Assistant",
    image: first(lifeDecisionRaw),
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Groq API", "OpenRouter API", "Flutter", "Docker"],
    note: "Multi-LLM decision-support platform with a companion Flutter Android app, routing across the Groq, Gemini and OpenRouter APIs for comparisons, goal planning and risk scoring.",
    live: "https://life-decision-assistant-63pu.onrender.com",
  },
  {
    id: "plantdiseasedetection",
    category: "ai-ml",
    label: "AI / ML application",
    title: "Plant Disease Detection",
    image: first(plantDiseaseRaw),
    tech: ["Python", "TensorFlow", "Keras", "CNN", "Streamlit", "Machine Learning", "Kaggle Dataset"],
    note: "CNN-based plant leaf disease classifier trained on a 1.5 GB Kaggle dataset, reaching 90% validation accuracy, with a Streamlit interface for live predictions and PDF reports.",
    live: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/",
  },
  {
    id: "banksphere",
    category: "java",
    label: "Java full-stack",
    title: "BankSphere",
    image: first(banksphereRaw),
    tech: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "REST APIs", "JWT Authentication", "RBAC", "Maven", "Docker", "Postman", "JUnit"],
    note: "Online banking system built in Java/Spring Boot with JWT authentication, role-based access (user and admin), account and transaction management, and a React.js frontend served from the same Dockerized service.",
    live: "https://online-banking-system-17od.onrender.com",
  },
  {
    id: "shopsphere",
    category: "java",
    label: "Java full-stack",
    title: "ShopSphere",
    image: first(shopsphereRaw),
    tech: ["Java", "Spring Boot", "Spring Data JPA", "React.js", "MySQL", "REST APIs", "RBAC", "JWT Authentication", "Maven", "Docker", "Postman", "JUnit"],
    note: "Full-featured e-commerce platform built in Java/Spring Boot with product catalogs, cart and order workflows, role-based access control and a React.js storefront.",
    live: "https://shopsphere-c109.onrender.com",
  },
];

const openProject = (id) => {
  window.location.hash = `#${id}`;
};

function getInitialRole() {
  const fromHash = getHashRoute();
  if (isRoleHash(fromHash)) return fromHash;
  try {
    const stored = window.sessionStorage.getItem("activeRole");
    if (stored && isRoleHash(stored)) return stored;
  } catch {
    /* ignore */
  }
  return "all";
}

function useCardWidth() {
  const get = () => (window.innerWidth < 600 ? 230 : window.innerWidth < 900 ? 280 : 340);
  const [w, setW] = useState(get);
  useEffect(() => {
    const onResize = () => setW(get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return w;
}

function Projects() {
  const [role, setRole] = useState(getInitialRole);
  const [k, setK] = useState(0); // ring step
  const cardWidth = useCardWidth();

  useEffect(() => {
    const sync = () => {
      const r = getHashRoute();
      if (isRoleHash(r)) {
        setRole(r);
        setK(0);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const selectRole = (id) => {
    setRole(id);
    setK(0);
    try {
      window.sessionStorage.setItem("activeRole", id);
    } catch {
      /* ignore */
    }
    window.history.replaceState(null, "", id === "all" ? "#projects" : `#${id}`);
  };

  const list = role === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === role);
  const n = list.length;
  const step = 360 / n;
  const radius = n > 1 ? Math.round(cardWidth / 2 / Math.tan(Math.PI / n)) + 24 : 0;
  const activeIndex = ((k % n) + n) % n;
  const project = list[activeIndex];

  return (
    <section id="projects" className="sec sec-violet">
      <div className="wrap">
        <Reveal>
          <p className="tag">Projects</p>
          <h2 className="big">
            Things I've built
            <br />
            and shipped.
          </h2>
          <p className="sec-intro">
            Eight deployed applications led by Python full-stack work and AI/ML projects with CNNs and multi-LLM
            integrations, plus two Java/Spring Boot systems. Spin the ring, then open any project.
          </p>
        </Reveal>

        <div className="tabs" role="tablist" aria-label="Filter projects by role">
          {ROLE_TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === role} className={`tab ${t.id === role ? "active" : ""}`} onClick={() => selectRole(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="ring-stage" style={{ "--cw": `${cardWidth}px` }}>
          <div className="ring" style={{ transform: `translateZ(${-radius}px) rotateY(${-k * step}deg)` }}>
            {list.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`ring-card ${i === activeIndex ? "is-active" : ""}`}
                style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
                onClick={() => setK(k + (((i - activeIndex + n + n / 2) % n) - n / 2))}
                aria-label={`Show ${p.title}`}
              >
                <div className="ring-img">
                  {p.image ? <img src={p.image} alt={p.title} /> : <span>{p.title}</span>}
                </div>
                <div className="ring-meta">
                  <small>{p.label}</small>
                  <strong>{p.title}</strong>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="ring-ctrl">
          <button type="button" onClick={() => setK(k - 1)} aria-label="Previous project">
            ←
          </button>
          <span>
            {String(activeIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => setK(k + 1)} aria-label="Next project">
            →
          </button>
        </div>

        <div className="proj-panel" key={project.id}>
          <div>
            <small>{project.label}</small>
            <h3>{project.title}</h3>
            <p>{project.note}</p>
            <div className="proj-actions">
              <button type="button" className="btn btn-primary" onClick={() => openProject(project.id)}>
                Open project
              </button>
              <a className="btn btn-ghost" href={project.live} target="_blank" rel="noopener noreferrer">
                Live demo ↗
              </a>
            </div>
          </div>
          <div className="pills pills-light">
            {project.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- EDUCATION ---------- */

function Education() {
  return (
    <section id="education" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Education</p>
          <h2 className="big">
            Where it
            <br />
            started.
          </h2>
        </Reveal>

        <Reveal className="edu tilt">
          <div className="edu-year">2026</div>
          <div>
            <small>B.E. — Computer Science &amp; Engineering</small>
            <h3>ACS College of Engineering, Bengaluru</h3>
            <p>
              Bachelor of Engineering in Computer Science &amp; Engineering (2023 – 2026). Preceded by a Diploma at PVP
              Polytechnic, Bengaluru (2020 – 2023), completed with First Class with Distinction.
            </p>
            <div className="edu-foot">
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

/* ---------- CERTIFICATIONS ---------- */

const CERTIFICATIONS = [
  { title: "Python Full Stack Software Development", issuer: "Qspiders Training Institute", description: "Structured training in full-stack Python development — from backend APIs to frontend integration." },
  { title: "Python Programming & Cloud Computing Fundamentals", issuer: "Infosys Springboard (2025)", description: "Core Python scripting, object-oriented principles and cloud deployment models." },
  { title: "Green Skills & Artificial Intelligence", issuer: "Skills4Future Program — Edunet Foundation, AICTE & Shell India (2026)", description: "Program covering Green Skills and Artificial Intelligence, with hands-on training in Python, Power BI, Tableau and Data Cleaning." },
  { title: "AI & Data Science Internship Certificates", issuer: "Knowx Innovations (P) Ltd.", description: "Two internship certificates covering Python, SQL, machine learning, OpenCV, Keras, TensorFlow and deep learning." },
];

const INTERNSHIP_CERTIFICATES = [
  { title: "AI Internship", subtitle: "MR. TechLab LLP (AppMind AI) · Jan 2026 – May 2026", image: "/certificates/appmind-ai-internship.jpg" },
  { title: "AI & Data Science Internship — Software Dev Project", subtitle: "Knowx Innovations (P) Ltd. · Mar 2023 – Jun 2023", image: "/certificates/knowx-software-dev-internship.jpg" },
  { title: "AI & Data Science Internship — Training", subtitle: "Knowx Innovations (P) Ltd. · Oct 2022 – Jan 2023", image: "/certificates/knowx-training-internship.jpg" },
  { title: "Green Skills & Generative AI Training", subtitle: "Skills4Future — Edunet Foundation, AICTE & Shell India Markets Pvt. Ltd.", image: "/certificates/skills4future-genai.jpg" },
];

function Certifications() {
  const [failed, setFailed] = useState([]);

  useEffect(() => {
    let cancelled = false;
    INTERNSHIP_CERTIFICATES.forEach((c) => {
      const probe = new Image();
      probe.onerror = () => {
        if (!cancelled) setFailed((prev) => (prev.includes(c.image) ? prev : [...prev, c.image]));
      };
      probe.src = c.image;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const available = useMemo(() => INTERNSHIP_CERTIFICATES.filter((c) => !failed.includes(c.image)), [failed]);

  return (
    <section id="certifications" className="sec sec-ink">
      <div className="wrap">
        <Reveal>
          <p className="tag">Certifications</p>
          <h2 className="big">
            Proof of continuous
            <br />
            learning.
          </h2>
        </Reveal>

        <div className="cert-grid">
          {CERTIFICATIONS.map((c) => (
            <Reveal key={c.title} className="cert tilt">
              <h3>{c.title}</h3>
              <strong>{c.issuer}</strong>
              <p>{c.description}</p>
            </Reveal>
          ))}
        </div>

        {available.length > 0 && (
          <>
            <Reveal className="book-head">
              <h3>Flip through my certificates</h3>
              <p>Internship and Skills4Future certificates — use the arrows to turn the page.</p>
            </Reveal>
            <Reveal>
              <CertificateBook certificates={available} />
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}

const FLIP_MS = 620;

function CertificateBook({ certificates }) {
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    certificates.forEach((c) => {
      const img = new Image();
      img.src = c.image;
    });
  }, [certificates]);

  useEffect(() => () => timer.current && clearTimeout(timer.current), []);

  const safe = Math.min(index, certificates.length - 1);

  const goTo = (target) => {
    if (flip || target === safe || target < 0 || target >= certificates.length) return;
    setFlip({ dir: target > safe ? "next" : "prev", to: target });
    timer.current = setTimeout(() => {
      setIndex(target);
      setFlip(null);
      timer.current = null;
    }, FLIP_MS);
  };

  const current = certificates[safe];
  const incoming = flip ? certificates[flip.to] : null;

  return (
    <div className="book-wrap">
      <div className="book">
        <button type="button" className="book-arrow" onClick={() => goTo(safe - 1)} disabled={safe === 0 || Boolean(flip)} aria-label="Previous certificate">
          ‹
        </button>

        <div className="book-frame">
          {incoming && (
            <div className="book-page book-under">
              <CertificatePage cert={incoming} />
            </div>
          )}
          <div className={`book-page book-top ${flip?.dir === "next" ? "flip-next" : ""} ${flip?.dir === "prev" ? "flip-prev" : ""}`}>
            <CertificatePage cert={current} />
          </div>
        </div>

        <button type="button" className="book-arrow" onClick={() => goTo(safe + 1)} disabled={safe === certificates.length - 1 || Boolean(flip)} aria-label="Next certificate">
          ›
        </button>
      </div>

      <div className="book-foot">
        <div className="dots" role="tablist" aria-label="Certificate pages">
          {certificates.map((c, i) => (
            <button key={c.title} type="button" role="tab" aria-selected={i === safe} className={i === safe ? "active" : ""} onClick={() => goTo(i)} aria-label={`Go to certificate ${i + 1}`} />
          ))}
        </div>
        <p>
          Page {safe + 1} of {certificates.length}
        </p>
      </div>
    </div>
  );
}

function CertificatePage({ cert }) {
  return (
    <div className="book-inner">
      <div className="book-img">
        <img src={cert.image} alt={cert.title} />
      </div>
      <div className="book-cap">
        <h4>{cert.title}</h4>
        <p>{cert.subtitle}</p>
      </div>
    </div>
  );
}

/* ---------- RESUMES (PDFs in public/resumes/) ---------- */

const RESUMES = [
  {
    id: "python",
    tab: "Python",
    role: "Python Developer",
    headline: "FastAPI, Django REST, Flask and React.js",
    file: "/resumes/Rahul_S_Resume.pdf",
    summary: "End-to-end web applications from relational database design to cloud deployment, with JWT authentication, Docker, GitHub Actions CI/CD and LLM API integration.",
    focus: ["FastAPI", "Django REST Framework", "Flask", "React.js", "PostgreSQL", "MySQL", "Docker", "CI/CD"],
    projects: ["GymSync", "ResumeIQ", "Digital Analytics Dashboard"],
    target: "Python Developer, Backend Developer, Full Stack Developer",
  },
  {
    id: "aiml",
    tab: "AI & ML",
    role: "AI & Machine Learning Engineer",
    headline: "Generative AI, multi-LLM orchestration and deep learning",
    file: "/resumes/Rahul_S_AI_ML.pdf",
    summary: "Deep learning computer vision models, RAG workflows and multi-LLM web and mobile applications, built with Python, TensorFlow, Keras, LangChain and the Gemini, Groq and OpenRouter APIs.",
    focus: ["TensorFlow", "Keras", "CNN & VGG16", "OpenCV", "LangChain", "RAG", "Multi-LLM routing", "Flutter"],
    projects: ["Plant Disease Detection", "Life Decision Assistant", "AI Exam Companion"],
    target: "AI/ML Engineer, Generative AI Developer",
  },
  {
    id: "java",
    tab: "Java",
    role: "Java Full Stack Developer (Additional)",
    headline: "Spring Boot, React.js, PostgreSQL and MySQL",
    file: "/resumes/Rahul_S_Java.pdf",
    summary: "Secure RESTful APIs and full-stack systems in Core and Advanced Java, with Spring Security, Spring Data JPA, role-based access control and automated CI/CD.",
    focus: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "Maven", "DSA & OOP"],
    projects: ["BankSphere — Online Banking System", "ShopSphere — E-Commerce Platform"],
    target: "Java Full Stack Developer, Software Engineer",
  },
];

function Resumes() {
  const [activeId, setActiveId] = useState("python");
  const [preview, setPreview] = useState(false);
  const active = RESUMES.find((r) => r.id === activeId) ?? RESUMES[0];

  return (
    <section id="resumes" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Resumes</p>
          <h2 className="big">
            The right resume
            <br />
            for the right role.
          </h2>
          <p className="sec-intro">Choose a role to see what that resume focuses on, then preview it or download the PDF.</p>
        </Reveal>

        <Reveal className="resume-panel">
          <div className="tabs tabs-flush" role="tablist" aria-label="Resume roles">
            {RESUMES.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={r.id === active.id}
                className={`tab ${r.id === active.id ? "active" : ""}`}
                onClick={() => {
                  setActiveId(r.id);
                  setPreview(false);
                }}
              >
                {r.tab}
              </button>
            ))}
          </div>

          <div className="resume-body" role="tabpanel">
            <h3>{active.role}</h3>
            <p className="resume-headline">{active.headline}</p>
            <p className="resume-summary">{active.summary}</p>

            <div className="resume-block">
              <strong>Key skills</strong>
              <div className="pills pills-light">
                {active.focus.map((f) => (
                  <span key={f}>{f}</span>
                ))}
              </div>
            </div>

            <div className="resume-block">
              <strong>Featured projects</strong>
              <ul>
                {active.projects.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="resume-block">
              <strong>Best for</strong>
              <p>{active.target}</p>
            </div>

            <div className="resume-actions">
              <a href={active.file} download className="btn btn-primary">
                Download PDF
              </a>
              <button type="button" className="btn btn-ghost" onClick={() => setPreview((v) => !v)} aria-expanded={preview}>
                {preview ? "Hide preview" : "Preview resume"}
              </button>
              <a href={active.file} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Open in new tab ↗
              </a>
            </div>
          </div>

          {preview && (
            <div className="resume-preview">
              <iframe key={active.file} src={`${active.file}#view=FitH`} title={`${active.role} resume preview`} />
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- CONTACT ---------- */

function Contact() {
  return (
    <section id="contact" className="sec sec-orange contact">
      <div className="wrap">
        <Reveal>
          <p className="tag">Contact</p>
          <h2 className="mega">
            Let's build
            <br />
            something together.
          </h2>
          <p className="sec-intro">
            Open to Python Developer and AI/ML Engineer roles, with Java full-stack experience as an added strength.
            Whether it's a quick question or a project idea, my inbox is open.
          </p>

          <a href="mailto:srinivasrahul838@gmail.com" className="contact-email">
            srinivasrahul838@gmail.com ↗
          </a>

          <div className="contact-meta">
            <span>Bengaluru, Karnataka, India</span>
            <span>+91 73376 34886</span>
          </div>

          <div className="social">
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
        <b>R</b>ahul
      </div>
      <p>Built with React.js</p>
      <span>© 2026 Rahul S. All rights reserved.</span>
    </footer>
  );
}
