import React, { useEffect, useRef, useState } from "react";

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

/* ---------- ROUTES (project detail pages) ---------- */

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

/* Role hashes (#python, #ai-ml, #java, #all) open Projects with that filter */
const ROLE_TABS = [
  { id: "all", label: "All" },
  { id: "python", label: "Python" },
  { id: "ai-ml", label: "AI & ML" },
  { id: "java", label: "Java" },
];
const isRoleHash = (route) => ROLE_TABS.some((t) => t.id === route);

/* ---------- HASH ROUTING ---------- */

const getHashRoute = () => window.location.hash.replace(/^#\/?/, "").toLowerCase();

function scrollToSection(route, smooth = true) {
  if (!route || route === "home") {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  const target = document.getElementById(isRoleHash(route) ? "projects" : route);
  if (target) target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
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

/* ---------- SMALL HELPERS ---------- */

function Reveal({ children, as: Tag = "div", className = "", ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${seen ? "seen" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const h = () => setMatch(mq.matches);
    h();
    mq.addEventListener?.("change", h);
    return () => mq.removeEventListener?.("change", h);
  }, [query]);
  return match;
}

/* Cursor glow + 3D tilt for any element with class "tilt" (skipped on touch and reduced motion) */
function PointerEffects() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = null;
    let raf = 0;
    const root = document.documentElement;

    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty("--cx", `${e.clientX}px`);
        root.style.setProperty("--cy", `${e.clientY}px`);
        if (reduce) return;

        const el = e.target.closest?.(".tilt");
        if (last && last !== el) {
          last.style.setProperty("--rx", "0deg");
          last.style.setProperty("--ry", "0deg");
        }
        last = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-y * 9).toFixed(2)}deg`);
      });
    };

    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
    };
  }, []);
  return null;
}

/* Obsidian backdrop: engineering grid, soft colour glows, cursor light */
function SiteBackground() {
  return (
    <div className="backdrop" aria-hidden="true">
      <i className="glow glow-a" />
      <i className="glow glow-b" />
      <i className="glow glow-c" />
      <i className="grid-lines" />
      <i className="cursor-light" />
    </div>
  );
}

/* ---------- MAIN APP ---------- */

export default function App() {
  const route = useHashRoute();
  const ProjectPage = hasRoute(route) ? ROUTES[route] : null;
  if (ProjectPage) return <ProjectPage />;

  return (
    <div className="site">
      <SiteBackground />
      <PointerEffects />
      <Dock />
      <TopBar />
      <main>
        <Hero />
        <TechStrip />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

/* ---------- NAVIGATION (desktop dock + mobile top bar) ---------- */

const NAV_ITEMS = [
  ["home", "Home"],
  ["about", "About"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["contact", "Contact"],
];

function useActiveSection() {
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      let current = "home";
      for (const [id] of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
      }
      setActive(current);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { active, progress };
}

const goTo = (id) => {
  if (getHashRoute() === id) scrollToSection(id, true);
  else window.location.hash = `#${id}`;
};

function Dock() {
  const { active, progress } = useActiveSection();

  return (
    <nav className="dock" aria-label="Main navigation">
      <button type="button" className="dock-logo" onClick={() => goTo("home")} aria-label="Back to top">
        R<b>.</b>
      </button>
      <div className="dock-items">
        {NAV_ITEMS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`dock-item ${active === id ? "on" : ""}`}
            onClick={() => goTo(id)}
            aria-label={label}
            aria-current={active === id ? "true" : undefined}
          >
            <span className="dock-dot" />
            <span className="dock-label">{label}</span>
          </button>
        ))}
      </div>
      <div className="dock-progress" aria-hidden="true">
        <span style={{ height: `${progress}%` }} />
      </div>
    </nav>
  );
}

function TopBar() {
  const { active, progress } = useActiveSection();
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    const on = row?.querySelector(".on");
    if (row && on) row.scrollTo({ left: on.offsetLeft - 70, behavior: "smooth" });
  }, [active]);

  return (
    <header className="topbar">
      <button type="button" className="topbar-logo" onClick={() => goTo("home")} aria-label="Back to top">
        R<b>.</b>
      </button>
      <nav className="topbar-links" ref={rowRef} aria-label="Main navigation">
        {NAV_ITEMS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={active === id ? "on" : ""}
            onClick={() => goTo(id)}
            aria-current={active === id ? "true" : undefined}
          >
            {label}
          </button>
        ))}
      </nav>
      <span className="topbar-progress" aria-hidden="true" style={{ width: `${progress}%` }} />
    </header>
  );
}

/* ---------- HERO ---------- */

const STACK = [
  ["Python", "#facc15"],
  ["FastAPI", "#14b8a6"],
  ["Django", "#22c55e"],
  ["React", "#38bdf8"],
  ["Docker", "#3b82f6"],
  ["PostgreSQL", "#818cf8"],
];

const CODE = [
  [["d", "@router"], ["p", "."], ["f", "get"], ["p", "("], ["s", '"/workouts"'], ["p", ")"]],
  [["k", "async def "], ["f", "list_workouts"], ["p", "("]],
  [["p", "    user: User = "], ["f", "Depends"], ["p", "(current_user),"]],
  [["p", "    db: AsyncSession = "], ["f", "Depends"], ["p", "(get_db),"]],
  [["p", "):"]],
  [["k", "    return await "], ["p", "crud.workouts(db, user.id)"]],
];

const TYPED = [
  "FastAPI backends",
  "Django REST APIs",
  "React.js interfaces",
  "Dockerised deployments",
  "LLM-powered features",
];

function Typewriter() {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [del, setDel] = useState(false);

  useEffect(() => {
    const word = TYPED[i];
    let t;
    if (!del && text === word) {
      t = setTimeout(() => setDel(true), 1500);
    } else if (del && text === "") {
      setDel(false);
      setI((n) => (n + 1) % TYPED.length);
    } else {
      t = setTimeout(
        () => setText(del ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        del ? 34 : 70
      );
    }
    return () => clearTimeout(t);
  }, [text, del, i]);

  return (
    <span className="typed">
      {text}
      <i className="caret" />
    </span>
  );
}

/* Tiltable terminal + architecture scene. Pointer position over the whole scene rotates the stage. */
function Scene() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
    };
  }, []);

  return (
    <div className="scene" ref={ref}>
      <div className="stage">
        <div className="orbit orbit-a" aria-hidden="true" />
        <div className="orbit orbit-b" aria-hidden="true" />

        <div className="terminal">
          <div className="term-bar">
            <i />
            <i />
            <i />
            <span>workouts.py</span>
          </div>
          <pre aria-hidden="true">
            {CODE.map((line, n) => (
              <div key={n}>
                <em>{n + 1}</em>
                {line.map(([cls, text], k) => (
                  <span key={k} className={`t-${cls}`}>
                    {text}
                  </span>
                ))}
              </div>
            ))}
          </pre>
          <div className="term-foot">
            <span className="term-ok">
              <i />
              200 OK
            </span>
            <span>42 ms</span>
            <span>uvicorn</span>
          </div>
        </div>

        <div className="arch" aria-hidden="true">
          <span className="arch-node n-react">React</span>
          <span className="arch-line" />
          <span className="arch-node n-api">FastAPI</span>
          <span className="arch-line" />
          <span className="arch-node n-db">Postgres</span>
          <span className="arch-node n-cache">Redis</span>
        </div>

        <div className="status-pill">
          <img src="/rahul-profile.jpg" alt="Rahul S" />
          <span>
            <strong>Rahul S</strong>
            <small>
              <i className="pulse" />
              Open to Python roles
            </small>
          </span>
        </div>

        {STACK.map(([label, color], k) => (
          <span key={label} className={`badge3d b${k + 1}`} style={{ "--c": color }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="role-badge">
            <span className="pulse" />
            Python Full Stack Developer <b>·</b> <Typewriter />
          </p>

          <h1>
            Python backends,
            <br />
            built and shipped
            <br />
            end to end.
          </h1>

          <p className="hero-lead">
            I design the database, write the API in FastAPI, Django REST Framework or Flask,
            build the React.js interface and deploy it with Docker and GitHub Actions. I also
            wire LLM APIs and CNN models into real products.
          </p>

          <div className="hero-actions">
            <a className="btn btn-solid" href="#python">
              Explore Python Projects
            </a>
            <a className="btn btn-ghost" href="#contact">
              Contact Me
            </a>
          </div>

          <p className="hero-where">Bengaluru, Karnataka. B.E. CSE 2026, 8.00 CGPA.</p>
        </div>

        <Scene />
      </div>
    </section>
  );
}

const MARQUEE = [
  "Python", "FastAPI", "Django REST", "Flask", "React.js", "TypeScript", "Tailwind CSS",
  "PostgreSQL", "MySQL", "Redis", "Celery", "Docker", "GitHub Actions", "Pytest", "TensorFlow", "Gemini API",
];

function TechStrip() {
  return (
    <div className="strip" aria-hidden="true">
      <div className="strip-track">
        {[...MARQUEE, ...MARQUEE].map((item, i) => (
          <span key={`${item}-${i}`}>{item}</span>
        ))}
      </div>
    </div>
  );
}

/* ---------- SECTION SHELL (sticky title on the left) ---------- */

function Section({ id, title, intro, wide = false, children }) {
  return (
    <section id={id} className={`sec ${wide ? "sec-wide" : ""}`}>
      <div className="wrap sec-grid">
        <Reveal className="sec-head">
          <h2>{title}</h2>
          {intro && <p>{intro}</p>}
        </Reveal>
        <div className="sec-body">{children}</div>
      </div>
    </section>
  );
}

/* ---------- ABOUT (bento) ---------- */

function About() {
  return (
    <Section id="about" title="About me" intro="Python first. I like owning a product from schema to live URL.">
      <div className="bento">
        <Reveal className="bento-card bento-lead tilt">
          <p className="lead">
            I'm a Computer Science graduate who builds complete web applications in Python,
            from relational schema design to containerised cloud deployment.
          </p>
          <p>
            My daily stack is FastAPI, Django REST Framework and Flask on the backend,
            React.js with TypeScript and Tailwind CSS on the front, and PostgreSQL, MySQL and
            Redis underneath. I test with Pytest, secure APIs with JWT and Google OAuth, and
            ship through GitHub Actions to Render and Vercel.
          </p>
          <p>
            During my internship at MR. TECHLAB LLP (AppMind AI) I built and deployed ResumeIQ
            and the Digital Marketing Analytics Dashboard, integrated Groq and Gemini APIs, and
            packaged an Android APK. My B.E. major project, Plant Disease Detection, is a CNN
            with 90% validation accuracy.
          </p>
        </Reveal>

        <Reveal className="bento-card bento-num tilt">
          <strong>8.00</strong>
          <span>CGPA, B.E. CSE 2026</span>
        </Reveal>
        <Reveal className="bento-card bento-num gold tilt">
          <strong>3</strong>
          <span>internships completed</span>
        </Reveal>
        <Reveal className="bento-card bento-num indigo tilt">
          <strong>90%</strong>
          <span>CNN validation accuracy</span>
        </Reveal>
        <Reveal className="bento-card bento-wide tilt">
          <strong>End-to-end Python cloud deployment</strong>
          <span>Schema, API, React UI, Docker image, CI/CD and a live URL on Render or Vercel.</span>
          <div className="pipe" aria-hidden="true">
            <i>Schema</i>
            <i>API</i>
            <i>UI</i>
            <i>Docker</i>
            <i>CI/CD</i>
            <i>Live</i>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- SKILLS ---------- */

const SKILL_GROUPS = [
  { title: "Languages", note: "What I write every day.", items: ["Python", "SQL", "JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"], hot: true },
  { title: "Backend and testing", note: "APIs that are fast, async and tested.", items: ["FastAPI", "Django REST Framework", "Flask", "Streamlit", "RESTful APIs", "Celery", "Pytest"], hot: true },
  { title: "AI and machine learning", note: "Models and LLM integrations.", items: ["TensorFlow", "Keras", "CNN", "VGG16", "OpenCV", "Pandas", "Gemini API", "Groq API", "OpenRouter API"], hot: true },
  { title: "Databases and auth", note: "Normalised schemas, caching, secure login.", items: ["PostgreSQL", "MySQL", "Redis", "Firebase", "Schema Design", "Deep SQL Querying", "JWT Authentication", "Google OAuth"] },
  { title: "Frontend", note: "Responsive React interfaces.", items: ["React.js", "Tailwind CSS", "Node.js", "Responsive Web Design"] },
  { title: "DevOps and tools", note: "From commit to live deployment.", items: ["Docker", "Git", "GitHub Actions (CI/CD)", "Render", "Vercel", "Postman", "Android Studio (APK)"] },
  { title: "Java (secondary)", note: "Spring Boot projects on the side.", items: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "Maven", "JUnit"] },
];

function Skills() {
  return (
    <Section id="skills" title="Skills" intro="Python at the core, with the frontend, data and DevOps pieces to ship it.">
      <div className="skill-grid">
        {SKILL_GROUPS.map((group) => (
          <Reveal key={group.title} className={`skill-card tilt ${group.hot ? "hot" : ""}`}>
            <h3>{group.title}</h3>
            <p>{group.note}</p>
            <div className="chips">
              {group.items.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- EXPERIENCE (timeline) ---------- */

const EXPERIENCES = [
  {
    role: "Python Full-Stack Developer Intern (8th Sem)",
    company: "MR. TECHLAB LLP (AppMind AI), Bengaluru",
    date: "Jan 2026 to May 2026",
    points: [
      "Developed and deployed two production full-stack web apps, ResumeIQ and the Digital Marketing Analytics Dashboard, using Python (Flask, Django REST Framework), React.js, Firebase, MySQL and Docker.",
      "Integrated Groq and Gemini LLM APIs into backend services and configured GitHub Actions CI/CD pipelines for automated deployments to Render and Vercel.",
      "Learned Android APK building and packaging in Android Studio.",
    ],
  },
  {
    role: "AI & Data Science Intern (6th Sem, Diploma)",
    company: "Knowx Innovations (P) Ltd., Bengaluru",
    date: "Mar 2023 to Jun 2023",
    points: [
      "Practical training in AI, machine learning and deep learning, including CNN and VGG16 architectures.",
      "Built, trained and evaluated image classification models with TensorFlow and Keras, exploring end-to-end computer vision workflows.",
    ],
  },
  {
    role: "AI & Data Science Intern (5th Sem, Diploma)",
    company: "Knowx Innovations (P) Ltd., Bengaluru",
    date: "Oct 2022 to Jan 2023",
    points: [
      "Hands-on training in Python, SQL databases, machine learning algorithms, cloud computing, OpenCV and data visualization.",
      "Applied linear algebra, regression and data interpretation across exploratory data science projects.",
    ],
  },
];

function Experience() {
  return (
    <Section id="experience" title="Experience" intro="Where I learned to build, in order.">
      <ol className="timeline">
        {EXPERIENCES.map((item) => (
          <Reveal as="li" key={item.date} className="tl-item">
            <span className="tl-node" aria-hidden="true" />
            <div className="tl-card tilt">
              <span className="tl-date">{item.date}</span>
              <h3>{item.role}</h3>
              <p className="tl-company">{item.company}</p>
              <ul>
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- PROJECTS (3D card deck, one at a time) ---------- */

const PROJECTS = [
  {
    id: "gymsync",
    category: "python",
    label: "Python full stack",
    title: "GymSync",
    image: first(gymSyncRaw),
    tech: ["Python", "FastAPI", "React.js", "Tailwind CSS", "PostgreSQL", "Redis", "Docker", "JWT", "Pytest", "GitHub Actions"],
    note: "Workout and membership tracker. An async FastAPI backend with a normalised PostgreSQL schema, Redis caching for low-latency queries, Pytest API tests and a fully containerised stack.",
    live: "https://gymsync-app.onrender.com",
  },
  {
    id: "resumeiq",
    category: "python",
    label: "Python full stack",
    title: "ResumeIQ",
    image: first(resumeiqRaw),
    tech: ["Python", "Django REST Framework", "React.js", "TypeScript", "MySQL", "Celery", "JWT", "Gemini API", "Docker"],
    note: "AI resume analyzer that parses PDF resumes and scores candidates against job descriptions using asynchronous Celery workers, behind a JWT-secured Django REST API.",
    live: "https://resumeiq-wxje.onrender.com/app",
  },
  {
    id: "digitalanalyticsdashboard",
    category: "python",
    label: "Python full stack",
    title: "Digital Marketing Analytics Dashboard",
    image: first(digitalAnalyticsRaw),
    tech: ["Python", "Flask", "Pandas", "Firebase", "Google OAuth", "Gemini API", "Docker", "Pytest"],
    note: "Upload a CSV and a Pandas pipeline cleans it and renders interactive campaign dashboards, with a Gemini AI agent that answers natural-language questions about the data.",
    live: "https://digital-dashboard1.onrender.com",
  },
  {
    id: "aiexamcompanion",
    category: "ai-ml",
    label: "AI and ML",
    title: "AI Exam Companion",
    image: first(aiExamRaw),
    tech: ["Python", "Flask", "Firebase", "Google Auth", "Groq API", "OpenRouter API", "Docker"],
    note: "Exam preparation chatbot with 10-stage mock tests and a real-time performance dashboard, on a Flask backend with Firebase and Google authentication.",
    live: "https://ai-exam-companion-ghzc.onrender.com",
  },
  {
    id: "lifedecisionassistant",
    category: "ai-ml",
    label: "AI and ML",
    title: "Life Decision Assistant",
    image: first(lifeDecisionRaw),
    tech: ["Python", "Flask", "Firebase", "Gemini API", "Groq API", "OpenRouter API", "Flutter", "Docker"],
    note: "Multi-LLM decision-support platform with a companion Flutter Android app, routing across Groq, Gemini and OpenRouter for comparisons, goal planning and risk scoring.",
    live: "https://life-decision-assistant-63pu.onrender.com",
  },
  {
    id: "plantdiseasedetection",
    category: "ai-ml",
    label: "AI and ML (B.E. major project)",
    title: "Plant Disease Detection",
    image: first(plantDiseaseRaw),
    tech: ["Python", "TensorFlow", "Keras", "CNN", "Streamlit", "Kaggle dataset"],
    note: "A custom CNN trained on a 1.5 GB crop-leaf dataset, reaching 90% validation accuracy. A Streamlit app diagnoses uploaded leaf images in real time and exports PDF reports.",
    live: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/",
  },
  {
    id: "banksphere",
    category: "java",
    label: "Java full stack",
    title: "BankSphere",
    image: first(banksphereRaw),
    tech: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "JWT", "RBAC", "Docker", "JUnit"],
    note: "Online banking system with JWT authentication, user and admin roles, account and transaction management, and a React.js frontend served from the same Dockerised service.",
    live: "https://online-banking-system-17od.onrender.com",
  },
  {
    id: "shopsphere",
    category: "java",
    label: "Java full stack",
    title: "ShopSphere",
    image: first(shopsphereRaw),
    tech: ["Java", "Spring Boot", "Spring Data JPA", "React.js", "MySQL", "JWT", "RBAC", "Docker", "JUnit"],
    note: "E-commerce platform with product catalogs, cart and order workflows, role-based access control and a React.js storefront.",
    live: "https://shopsphere-c109.onrender.com",
  },
];

const openProject = (id) => {
  window.location.hash = `#${id}`;
};

function getInitialRole() {
  const fromHash = getHashRoute();
  if (isRoleHash(fromHash)) return fromHash;
  return "all";
}

function Projects() {
  const [role, setRole] = useState(getInitialRole);
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const drag = useRef({ on: false, startX: 0, moved: false });

  const list = role === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === role);
  const n = list.length;
  const safe = Math.min(index, n - 1);
  const active = list[safe];

  useEffect(() => {
    const sync = () => {
      const route = getHashRoute();
      if (isRoleHash(route)) {
        setRole(route);
        setIndex(0);
      }
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const selectRole = (id) => {
    setRole(id);
    setIndex(0);
    window.history.replaceState(null, "", id === "all" ? "#projects" : `#${id}`);
  };

  const go = (dir) => setIndex((i) => (Math.min(i, n - 1) + dir + n) % n);

  const onDown = (e) => {
    drag.current = { on: true, startX: e.clientX, moved: false };
  };
  const onMove = (e) => {
    if (!drag.current.on) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    setDragX(dx);
  };
  const onUp = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    if (dragX < -60) go(1);
    else if (dragX > 60) go(-1);
    setDragX(0);
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };

  const clickSlide = (project, i) => {
    if (drag.current.moved) return;
    if (i === safe) {
      if (hasRoute(project.id)) openProject(project.id);
    } else {
      setIndex(i);
    }
  };

  return (
    <Section
      id="projects"
      wide
      title="Projects"
      intro="Six Python and AI apps first, with two Java builds on the side. Swipe, drag or use the arrows to move through the deck."
    >
      <div className="filters" role="tablist" aria-label="Filter projects">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === role}
            className={`filter ${tab.id === role ? "on" : ""}`}
            onClick={() => selectRole(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className="carousel"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
        aria-roledescription="carousel"
        aria-label="Projects"
      >
        <div className="car-track" style={{ transform: `translateX(${dragX}px)`, transition: drag.current.on ? "none" : undefined }}>
          {list.map((project, i) => {
            let off = i - safe;
            if (off > n / 2) off -= n;
            if (off < -n / 2) off += n;
            const abs = Math.abs(off);
            const style = {
              transform: `translate3d(${off * 64}%, 0, ${-abs * 170}px) rotateY(${-off * 30}deg) scale(${1 - abs * 0.06})`,
              opacity: abs === 0 ? 1 : abs === 1 ? 0.5 : 0,
              zIndex: 10 - abs,
              pointerEvents: abs > 1 ? "none" : "auto",
            };
            return (
              <article
                key={project.id}
                className={`slide ${off === 0 ? "current" : ""}`}
                style={style}
                onClick={() => clickSlide(project, i)}
                aria-hidden={off !== 0}
              >
                {project.image ? (
                  <img src={project.image} alt={project.title} draggable="false" />
                ) : (
                  <div className="slide-empty">{project.title}</div>
                )}
                <div className="slide-shade" />
                <span className="slide-tag">{project.label}</span>
                <h3 className="slide-title">{project.title}</h3>
              </article>
            );
          })}
        </div>
      </div>

      <div className="car-controls">
        <button type="button" className="car-btn" onClick={() => go(-1)} aria-label="Previous project">
          &#8592;
        </button>
        <div className="car-meter" aria-hidden="true">
          <span style={{ width: `${((safe + 1) / n) * 100}%` }} />
        </div>
        <span className="car-count">
          {String(safe + 1).padStart(2, "0")} of {String(n).padStart(2, "0")}
        </span>
        <button type="button" className="car-btn" onClick={() => go(1)} aria-label="Next project">
          &#8594;
        </button>
      </div>

      <div className="detail" key={active.id}>
        <div className="detail-main">
          <p className="detail-label">{active.label}</p>
          <h3>{active.title}</h3>
          <p className="detail-note">{active.note}</p>
          <div className="detail-actions">
            {active.live && (
              <a className="btn btn-solid" href={active.live} target="_blank" rel="noopener noreferrer">
                Live Demo
              </a>
            )}
            {hasRoute(active.id) && (
              <button type="button" className="btn btn-ghost" onClick={() => openProject(active.id)}>
                Case Study
              </button>
            )}
          </div>
        </div>
        <div className="chips">
          {active.tech.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- EDUCATION + CERTIFICATES ---------- */

const CERTIFICATIONS = [
  {
    title: "Skills4Future: Green Skills & AI",
    issuer: "Edunet Foundation, AICTE & Shell India (2026)",
    text: "Hands-on Python coding, data cleaning and interactive data visualization.",
  },
  {
    title: "Python Programming & Cloud Computing Fundamentals",
    issuer: "Infosys Springboard (2025)",
    text: "Core Python scripting, object-oriented principles and cloud deployment models.",
  },
];

const CERTIFICATE_IMAGES = [
  { title: "AI Internship", sub: "MR. TECHLAB LLP (AppMind AI), Jan to May 2026", image: "/certificates/appmind-ai-internship.jpg" },
  { title: "AI & Data Science Internship, Software Dev Project", sub: "Knowx Innovations, Mar to Jun 2023", image: "/certificates/knowx-software-dev-internship.jpg" },
  { title: "AI & Data Science Internship, Training", sub: "Knowx Innovations, Oct 2022 to Jan 2023", image: "/certificates/knowx-training-internship.jpg" },
  { title: "Green Skills & Generative AI Training", sub: "Skills4Future, Edunet Foundation, AICTE & Shell India", image: "/certificates/skills4future-genai.jpg" },
];

/* Certificates as a book: tap or swipe to turn the pages.
   Leaf 0 front = cover. Leaf j back = caption of certificate j. Leaf j front = certificate j - 1.
   Last leaf back = end page. On phones the book shows one page at a time. */
function CertificateBook() {
  const [failed, setFailed] = useState([]);
  const [flipped, setFlipped] = useState(0);
  const narrow = useMedia("(max-width: 700px)");
  const swipe = useRef({ x: 0, swiped: false });

  const certs = CERTIFICATE_IMAGES.filter((c) => !failed.includes(c.image));
  const N = certs.length;
  if (N === 0) return null;

  const max = narrow ? N : N + 1;
  const cur = Math.min(flipped, max);
  const next = () => setFlipped((v) => Math.min(Math.min(v, max) + 1, max));
  const prev = () => setFlipped((v) => Math.max(Math.min(v, max) - 1, 0));

  const onDown = (e) => {
    swipe.current = { x: e.clientX, swiped: false };
  };
  const onUp = (e) => {
    const dx = e.clientX - swipe.current.x;
    if (Math.abs(dx) > 45) {
      swipe.current.swiped = true;
      if (dx < 0) next();
      else prev();
    }
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };
  const tap = (fn) => () => {
    if (swipe.current.swiped) {
      swipe.current.swiped = false;
      return;
    }
    fn();
  };

  const status =
    cur === 0 ? "Tap the cover to open" : cur <= N ? certs[cur - 1].title : "The end";
  const isEnd = !narrow && cur === N + 1;

  return (
    <div className="certs">
      <div className="certs-head">
        <h3>Certificates</h3>
        <p>Turn the pages: tap, swipe or use the arrows.</p>
      </div>

      <div
        className="book-wrap"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerUp={onUp}
        aria-roledescription="book"
        aria-label="Certificates book"
      >
        <div className={`book ${cur === 0 ? "is-closed" : ""} ${isEnd ? "is-end" : ""}`}>
          {Array.from({ length: N + 1 }, (_, j) => {
            const isFlipped = j < cur;
            const frontCert = j > 0 ? certs[j - 1] : null;
            const backCert = j < N ? certs[j] : null;
            return (
              <div
                key={j}
                className={`leaf ${isFlipped ? "flipped" : ""}`}
                style={{ zIndex: isFlipped ? j + 1 : N + 2 - j }}
              >
                <div className="pg front" onClick={tap(() => j === cur && next())}>
                  {frontCert ? (
                    <>
                      <div className="pg-img">
                        <img
                          src={frontCert.image}
                          alt={frontCert.title}
                          loading="lazy"
                          draggable="false"
                          onError={() => setFailed((f) => (f.includes(frontCert.image) ? f : [...f, frontCert.image]))}
                        />
                      </div>
                      <div className="pg-foot">
                        <span>{frontCert.title}</span>
                        <span>
                          {j} / {N}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="pg-cover">
                      <span className="pg-logo">
                        R<b>.</b>
                      </span>
                      <h4>Certificates</h4>
                      <p>Rahul S</p>
                      <small>{N} pages inside</small>
                    </div>
                  )}
                </div>

                <div className="pg back" onClick={tap(() => j === cur - 1 && prev())}>
                  {backCert ? (
                    <div className="pg-cap">
                      <span className="pg-num">
                        Certificate {j + 1} of {N}
                      </span>
                      <h4>{backCert.title}</h4>
                      <p>{backCert.sub}</p>
                      <a
                        href={backCert.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Open full size
                      </a>
                    </div>
                  ) : (
                    <div className="pg-cover pg-end">
                      <span className="pg-logo">
                        R<b>.</b>
                      </span>
                      <h4>The end</h4>
                      <p>Thanks for reading.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="book-controls">
        <button type="button" className="car-btn" onClick={prev} disabled={cur === 0} aria-label="Previous page">
          &#8592;
        </button>
        <div className="book-status">
          <strong>{status}</strong>
          <span>
            Page {Math.min(cur, N)} of {N}
          </span>
        </div>
        <button type="button" className="car-btn" onClick={next} disabled={cur >= max} aria-label="Next page">
          &#8594;
        </button>
      </div>
    </div>
  );
}

function Education() {
  return (
    <Section id="education" title="Education and certificates" intro="Diploma first, then engineering.">
      <div className="edu-grid">
        <Reveal className="edu-card tilt">
          <span className="edu-year">2023 to 2026</span>
          <h3>B.E. in Computer Science & Engineering</h3>
          <p>ACS College of Engineering, Bengaluru</p>
          <strong>CGPA 8.00 / 10</strong>
        </Reveal>
        <Reveal className="edu-card tilt">
          <span className="edu-year">2020 to 2023</span>
          <h3>Diploma in Computer Science</h3>
          <p>PVP Polytechnic, Bengaluru</p>
          <strong>First Class with Distinction</strong>
        </Reveal>
        {CERTIFICATIONS.map((c) => (
          <Reveal key={c.title} className="edu-card cert tilt">
            <span className="edu-year">{c.issuer}</span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </Reveal>
        ))}
      </div>
      <CertificateBook />
    </Section>
  );
}

/* ---------- CONTACT + FOOTER ---------- */

const ICONS = {
  mail: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7.5 8 5.5 8-5.5" /></>),
  phone: (<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  pin: (<><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
  linkedin: (<><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7M8 7v.01M12 17v-7M12 13a3 3 0 0 1 6 0v4" /></>),
  github: (<path d="M9 19c-4 1.2-4-2-6-2.5m12 4.5v-3.2a2.8 2.8 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6 0C6.5 2.8 5.5 3.1 5.5 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.8 5.7 5.5 6a2.8 2.8 0 0 0-.8 2.2V21" />),
  arrow: (<path d="M7 17 17 7M9 7h8v8" />),
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const CONTACT_LINKS = [
  { icon: "mail", label: "Email", value: "srinivasrahul838@gmail.com", href: "mailto:srinivasrahul838@gmail.com", tone: "#6366f1" },
  { icon: "linkedin", label: "LinkedIn", value: "rahul-s-6460b1238", href: "https://www.linkedin.com/in/rahul-s-6460b1238", tone: "#3b82f6", external: true },
  { icon: "github", label: "GitHub", value: "RAHUL2525252525", href: "https://github.com/RAHUL2525252525", tone: "#8b8fb8", external: true },
  { icon: "phone", label: "Phone", value: "+91 73376 34886", href: "tel:+917337634886", tone: "#facc15" },
];

function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="wrap">
        <Reveal className="contact-card">
          <div className="contact-copy">
            <h2>Have a Python project or role in mind?</h2>
            <p>I'm open to Python developer and backend roles. Send a note and I'll reply quickly.</p>
            <span className="contact-where">
              <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS.pin}</svg>
              Bengaluru, Karnataka
            </span>
          </div>

          <div className="contact-links">
            {CONTACT_LINKS.map((c) => (
              <a
                key={c.label}
                className="c-link"
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                style={{ "--tone": c.tone }}
              >
                <span className="c-ico">
                  <Icon name={c.icon} />
                </span>
                <span className="c-text">
                  <span>{c.label}</span>
                  <strong>{c.value}</strong>
                </span>
                <span className="c-go">
                  <Icon name="arrow" />
                </span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span>Rahul S</span>
      <span>Built with React.js</span>
      <span>&copy; 2026 Rahul S. All rights reserved.</span>
    </footer>
  );
}
