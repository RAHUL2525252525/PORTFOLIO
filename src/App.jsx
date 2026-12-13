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

/* ---------- PROJECT PREVIEW IMAGES ---------- */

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

/* ---------- ROUTES + HASH ---------- */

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

const ROLE_TABS = [
  { id: "all", label: "All" },
  { id: "python", label: "Python" },
  { id: "ai-ml", label: "AI & ML" },
  { id: "java", label: "Java" },
];
const ROLE_IDS = ROLE_TABS.map((t) => t.id);
const isRoleHash = (r) => ROLE_IDS.includes(r);

const getHashRoute = () => window.location.hash.replace(/^#\/?/, "").toLowerCase();

function scrollToSection(route, smooth = true) {
  if (!route) return window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  const id = isRoleHash(route) ? "projects" : route;
  document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

function useHashRoute() {
  const [route, setRoute] = useState(getHashRoute());
  useEffect(() => {
    let t;
    const onChange = () => {
      const next = getHashRoute();
      if (ROUTES[next]) {
        setRoute(next);
        window.scrollTo({ top: 0 });
        return;
      }
      setRoute("");
      if (next) requestAnimationFrame(() => scrollToSection(next, true));
      else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", onChange);
    const init = getHashRoute();
    if (ROUTES[init]) setRoute(init);
    else if (init) t = setTimeout(() => scrollToSection(init, false), 60);
    return () => {
      window.removeEventListener("hashchange", onChange);
      clearTimeout(t);
    };
  }, []);
  return route;
}

/* ---------- SMALL HOOKS ---------- */

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, as: Tag = "div", className = "", delay = 0, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} style={{ "--d": `${delay}ms` }} className={`reveal ${inView ? "in" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/* Headline whose words rise out of a mask, line by line */
function Headline({ lines, className = "" }) {
  const [ref, inView] = useInView(0.3);
  let i = 0;
  return (
    <h2 ref={ref} className={`headline ${inView ? "in" : ""} ${className}`}>
      {lines.map((line, li) => (
        <span className={`hl-line ${li % 2 ? "alt" : ""}`} key={line}>
          {line.split(" ").map((w) => (
            <span className="hl-mask" key={w + i}>
              <span className="hl-word" style={{ "--i": i++ }}>{w}&nbsp;</span>
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}

function Count({ to, suffix = "" }) {
  const [ref, inView] = useInView(0.5);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - start) / 1400, 1);
      setN(Math.round((1 - Math.pow(1 - p, 4)) * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Magnetic({ children, strength = 0.35, className = "", ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
  };
  const leave = () => ref.current && (ref.current.style.transform = "");
  return (
    <span ref={ref} className={`magnetic ${className}`} onMouseMove={move} onMouseLeave={leave} {...rest}>
      {children}
    </span>
  );
}

/* ---------- GLOBAL EFFECTS: cursor, progress, spotlight ---------- */

function GlobalEffects() {
  const ring = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let x = -100, y = -100, rx = -100, ry = -100, raf;

    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      const spot = e.target.closest?.(".spot");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--sx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }
      const hot = e.target.closest?.("a, button, [data-hot], input");
      ring.current?.classList.toggle("hot", Boolean(hot));
    };
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (fine) {
      window.addEventListener("mousemove", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true"><i /></div>
    </>
  );
}

/* ---------- NEURAL FIELD (hero canvas) ---------- */

function NeuralField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, nodes, raf;
    const mouse = { x: -999, y: -999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(Math.floor((w * h) / 14000), 110);
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        if (!reduce) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
          const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
          if (d < 170) {
            n.x -= (dx / d) * (170 - d) * 0.012;
            n.y -= (dy / d) * (170 - d) * 0.012;
          }
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(43, 59, 255, ${(1 - d / 130) * 0.32})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const m = Math.hypot(mouse.x - a.x, mouse.y - a.y);
        if (m < 190) {
          ctx.strokeStyle = `rgba(255, 90, 78, ${(1 - m / 190) * 0.75})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = m < 190 ? "#ff5a4e" : "#2b3bff";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = mouse.y = -999; };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="neural" aria-hidden="true" />;
}

/* ---------- COMMAND PALETTE (Ctrl/Cmd + K) ---------- */

const PALETTE_ITEMS = [
  { label: "About", hint: "Section", hash: "about" },
  { label: "Skills", hint: "Section", hash: "skills" },
  { label: "Experience", hint: "Section", hash: "experience" },
  { label: "Projects", hint: "Section", hash: "projects" },
  { label: "Python projects", hint: "Filter", hash: "python" },
  { label: "AI & ML projects", hint: "Filter", hash: "ai-ml" },
  { label: "Java projects", hint: "Filter", hash: "java" },
  { label: "Education", hint: "Section", hash: "education" },
  { label: "Certifications", hint: "Section", hash: "certifications" },
  { label: "Resumes", hint: "Section", hash: "resumes" },
  { label: "Contact", hint: "Section", hash: "contact" },
  { label: "Download Python resume", hint: "PDF", href: "/resumes/Rahul_S_Resume.pdf" },
  { label: "Download AI & ML resume", hint: "PDF", href: "/resumes/Rahul_S_AI_ML.pdf" },
  { label: "Open GitHub", hint: "Link", url: "https://github.com/RAHUL2525252525" },
  { label: "Open LinkedIn", hint: "Link", url: "https://www.linkedin.com/in/rahul-s-6460b1238" },
  { label: "Copy email address", hint: "Copy", copy: "srinivasrahul838@gmail.com" },
];

function Palette({ open, onClose }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const projectItems = Object.keys(ROUTES).map((id) => ({
      label: `Open ${PROJECTS.find((p) => p.id === id)?.title ?? id}`,
      hint: "Project",
      hash: id,
    }));
    const all = [...PALETTE_ITEMS, ...projectItems];
    const s = q.trim().toLowerCase();
    return s ? all.filter((i) => i.label.toLowerCase().includes(s)) : all;
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const run = (item) => {
    if (!item) return;
    onClose();
    if (item.hash) {
      if (getHashRoute() === item.hash) scrollToSection(item.hash);
      else window.location.hash = `#${item.hash}`;
    } else if (item.href) {
      const a = document.createElement("a");
      a.href = item.href;
      a.download = "";
      a.click();
    } else if (item.url) window.open(item.url, "_blank", "noopener");
    else if (item.copy) navigator.clipboard?.writeText(item.copy);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, items.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter") run(items[sel]);
  };

  if (!open) return null;
  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Quick navigation" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={onKey}
          placeholder="Jump to a section, project or action"
        />
        <ul>
          {items.length === 0 && <li className="empty">Nothing matches “{q}”. Try “python” or “resume”.</li>}
          {items.map((item, i) => (
            <li key={item.label} className={i === sel ? "sel" : ""} onMouseEnter={() => setSel(i)} onClick={() => run(item)}>
              <span>{item.label}</span>
              <em>{item.hint}</em>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- MAIN APP ---------- */

export default function App() {
  const route = useHashRoute();
  const ProjectPage = ROUTES[route];
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (ProjectPage) return <ProjectPage />;

  return (
    <div className="portfolio">
      <GlobalEffects />
      <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <Navbar openPalette={() => setPaletteOpen(true)} />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Certifications />
        <Resumes />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

/* ---------- NAVBAR ---------- */

const NAV = ["about", "skills", "experience", "projects", "education", "certifications", "resumes", "contact"];

function Navbar({ openPalette }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    NAV.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setMenu(false);
    if (getHashRoute() === id) scrollToSection(id);
    else window.location.hash = `#${id}`;
  };

  const logo = (e) => {
    e.preventDefault();
    setMenu(false);
    if (window.location.hash) window.location.hash = "";
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        <a href="#" className="nav-logo" onClick={logo} aria-label="Go to homepage">
          rahul<b>.</b>
        </a>

        <nav id="main-navigation" className={`nav-links ${menu ? "open" : ""}`}>
          {NAV.map((id) => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""} onClick={(e) => go(e, id)}>
              {id}
            </a>
          ))}
        </nav>

        <button type="button" className="palette-btn" onClick={openPalette} aria-label="Open quick navigation">
          Quick jump <kbd>Ctrl K</kbd>
        </button>

        <button
          type="button"
          className={`menu-btn ${menu ? "active" : ""}`}
          onClick={() => setMenu((m) => !m)}
          aria-label="Toggle navigation menu"
          aria-expanded={menu}
          aria-controls="main-navigation"
        >
          <span /><span />
        </button>
      </div>
    </header>
  );
}

/* ---------- HERO ---------- */

function WeightName({ text }) {
  const refs = useRef([]);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let mx = -999, my = -999, raf, dirty = false;
    const paint = () => {
      dirty = false;
      refs.current.forEach((el) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        const t = Math.max(0, 1 - d / 340);
        el.style.fontVariationSettings = `"wght" ${Math.round(240 + 560 * t)}, "wdth" ${Math.round(75 + 25 * t)}`;
      });
    };
    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!dirty) { dirty = true; raf = requestAnimationFrame(paint); }
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <span className="weight-name" aria-label={text}>
      {text.split("").map((c, i) => (
        <span key={i} ref={(el) => (refs.current[i] = el)} aria-hidden="true" style={{ "--i": i }}>{c}</span>
      ))}
    </span>
  );
}

function Hero() {
  const go = (hash) => (e) => { e.preventDefault(); window.location.hash = hash; };
  const badge = "Open to Python & AI/ML roles • Open to Python & AI/ML roles • ";

  return (
    <section className="hero">
      <NeuralField />
      <div className="hero-inner">
        <p className="hero-kicker">Python &amp; AI/ML engineer in Bengaluru</p>

        <h1 className="hero-name">
          <WeightName text="Rahul" />
          <span className="hero-s">S.</span>
        </h1>

        <div className="hero-row">
          <p className="hero-lede">
            I build backends that hold up under load, then put <em>models and LLMs</em> on top of them.
            FastAPI, Django and Flask for the services. TensorFlow, Gemini, Groq and OpenRouter for the
            intelligence. Every project ships with JWT auth, Docker and CI/CD, and Java Spring Boot sits
            alongside as a second skill.
          </p>

          <div className="hero-actions">
            <Magnetic><a href="#projects" className="btn btn-solid" onClick={go("#projects")}>See the projects</a></Magnetic>
            <Magnetic><a href="#resumes" className="btn btn-ghost" onClick={go("#resumes")}>Get a resume</a></Magnetic>
          </div>
        </div>
      </div>

      <div className="hero-portrait">
        <div className="portrait-frame">
          <img src="/rahul-profile.jpg" alt="Rahul S" />
        </div>
        <svg className="badge" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
          <text><textPath href="#circ">{badge}</textPath></text>
        </svg>
      </div>

      <div className="scroll-cue" aria-hidden="true"><span /></div>
    </section>
  );
}

/* ---------- ABOUT ---------- */

function About() {
  return (
    <section id="about" className="section about">
      <div className="wrap">
        <Headline lines={["Python first.", "Builder always."]} />

        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="lead">
              I ship complete products, from database design to live deployment, and I like owning the
              whole path.
            </p>
            <p>
              My core work is Python: REST APIs with FastAPI, Flask and Django REST Framework, React.js
              frontends, PostgreSQL and MySQL, JWT authentication and Docker. Deployments run through
              GitHub Actions to Render and Vercel. On the side I built two Java Spring Boot systems,
              BankSphere and ShopSphere, with Spring Security and Spring Data JPA.
            </p>
            <p>
              During my AI internship at MR. TechLab LLP (AppMind AI) I built and deployed three
              full-stack apps (AI Exam Companion, Life Decision Assistant and Digital Analytics
              Dashboard) with Flask, Firebase and Google Authentication, plus a companion Flutter
              Android APK, orchestrating multi-LLM pipelines across Gemini, Groq and OpenRouter. Two
              earlier internship phases at Knowx Innovations covered Python, SQL, machine learning,
              OpenCV, Keras and TensorFlow.
            </p>
            <p>
              My B.E. major project, Plant Disease Detection, is a CNN trained on a 1.5 GB Kaggle
              crop-leaf dataset. It reaches 90% validation accuracy and serves live predictions and
              downloadable PDF reports through Streamlit.
            </p>
          </Reveal>

          <Reveal className="stats" delay={120}>
            <div className="stat spot"><strong><Count to={8} /></strong><span>live, deployed applications</span></div>
            <div className="stat spot"><strong><Count to={90} suffix="%" /></strong><span>CNN validation accuracy</span></div>
            <div className="stat spot"><strong><Count to={3} /></strong><span>internships completed</span></div>
            <div className="stat spot"><strong><Count to={3} /></strong><span>tracks: Python, AI/ML, Java</span></div>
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
    description: "Async and relational backends with secure API design.",
    items: ["Python", "FastAPI", "Django REST Framework", "Flask", "REST APIs", "JWT Authentication", "Async Programming", "React.js", "JavaScript (ES6+)", "PostgreSQL", "MySQL", "Firebase (Firestore & Auth)", "Docker", "GitHub Actions (CI/CD)", "Pytest", "Postman", "Render", "Vercel"],
  },
  {
    title: "AI & machine learning",
    description: "Deep learning, computer vision, LLM integrations and data tooling.",
    items: ["TensorFlow", "Keras", "CNN", "Transfer Learning (VGG16)", "OpenCV", "Scikit-learn", "LangChain", "RAG", "Gemini API", "Groq API", "OpenRouter API", "Prompt Engineering", "Pandas", "NumPy", "Matplotlib", "Power BI", "Tableau", "EDA & Data Cleaning", "Streamlit", "Flutter"],
  },
  {
    title: "Java (additional)",
    description: "Spring Boot services, security and testing from full-stack projects.",
    items: ["Core & Advanced Java", "Spring Boot", "Spring Security", "Spring Data JPA", "JDBC", "REST APIs", "JWT Authentication", "RBAC", "Maven", "JUnit", "OOP & DSA", "React.js", "PostgreSQL", "MySQL", "Schema Design & Indexing", "Docker", "Git", "Postman"],
  },
];

function Skills() {
  return (
    <section id="skills" className="section skills">
      <div className="wrap">
        <Headline lines={["Tools I use", "to ship software."]} />
      </div>

      <div className="skill-stack">
        {SKILL_GROUPS.map((g, gi) => (
          <Reveal key={g.title} className="skill-group">
            <div className="wrap skill-head">
              <h3>{g.title}</h3>
              <p>{g.description}</p>
            </div>
            <div className={`marquee ${gi % 2 ? "rev" : ""}`} aria-label={`${g.title} skills`}>
              <div className="marquee-track">
                {[...g.items, ...g.items].map((s, i) => (
                  <span key={s + i} aria-hidden={i >= g.items.length}>{s}</span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- EXPERIENCE ---------- */

const EXPERIENCES = [
  {
    type: "Python, AI & full-stack internship",
    role: "AI Engineering Intern",
    company: "MR. TechLab LLP (AppMind AI), Bengaluru",
    date: "Jan – May 2026",
    summary: "Built and deployed three production full-stack web apps and a companion Flutter Android APK using Python, Flask, Firebase and Docker.",
    points: [
      "Built and deployed 3 full-stack web apps using Python, Flask, Firebase and Google Authentication; containerised with Docker and hosted on Vercel (frontend) and Render (backend).",
      "Architected multi-LLM pipelines across the Groq, Gemini and OpenRouter APIs for automated reasoning, study assistance and data analytics.",
      "Developed AI Exam Companion, Life Decision Assistant and Digital Analytics Dashboard, with GitHub Actions CI/CD to Render and Vercel.",
    ],
  },
  {
    type: "AI & data science internship",
    role: "AI & Data Science Intern, Software Dev Project",
    company: "Knowx Innovations (P) Ltd, Bengaluru",
    date: "Mar – Jun 2023",
    summary: "Second phase: training and a software development project in Python-based AI, machine learning, deep learning and data science.",
    points: [
      "Built, trained and evaluated CNNs and fine-tuned VGG16 image classification models using TensorFlow and Keras.",
      "Developed computer vision pipelines with OpenCV across applied AI projects.",
    ],
  },
  {
    type: "AI & data science internship",
    role: "AI & Data Science Intern, Training",
    company: "Knowx Innovations (P) Ltd, Bengaluru",
    date: "Oct 2022 – Jan 2023",
    summary: "First phase: structured training in AI, data science, Python programming and machine learning.",
    points: [
      "Completed training in Python, SQL, machine learning algorithms, cloud computing, OpenCV, Keras and TensorFlow.",
      "Applied regression, linear algebra and data preprocessing to analyse structured datasets.",
    ],
  },
];

function Experience() {
  return (
    <section id="experience" className="section experience">
      <div className="wrap">
        <Headline lines={["Where I learned", "to build."]} />

        <ol className="timeline">
          {EXPERIENCES.map((x, i) => (
            <Reveal as="li" key={x.date} className="tl-item">
              <div className="tl-date"><span>{x.date}</span></div>
              <div className="tl-card spot">
                <small>{x.type}</small>
                <h3>{x.role}</h3>
                <p className="tl-company">{x.company}</p>
                <p className="tl-summary">{x.summary}</p>
                <ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- PROJECTS ---------- */

const PROJECTS = [
  {
    id: "gymsync", category: "python", label: "Python full-stack", title: "GymSync", image: GYMSYNC_IMAGE,
    tech: ["Python", "FastAPI", "JavaScript", "React + Vite", "PostgreSQL", "Docker", "JWT Authentication", "GitHub Actions", "Postman", "Pytest"],
    backendNote: "Containerised gym tracking application with an asynchronous FastAPI backend, PostgreSQL and a React.js frontend, deployed to Vercel and Render through a GitHub Actions CI/CD pipeline.",
    liveLinks: [{ label: "Live Demo", url: "https://gymsync-app.onrender.com" }],
  },
  {
    id: "resumeiq", category: "python", label: "Python full-stack", title: "ResumeIQ", image: RESUMEIQ_IMAGE,
    tech: ["Python", "Django", "Django REST Framework", "React.js", "MySQL", "JWT Authentication", "Gemini API", "Postman", "Docker"],
    backendNote: "AI resume analyzer that parses PDF resumes and scores them against job descriptions, built on a JWT-secured Django REST Framework backend with a React.js frontend.",
    liveLinks: [{ label: "Live Demo", url: "https://resumeiq-wxje.onrender.com/app" }],
  },
  {
    id: "digitalanalyticsdashboard", category: "python", label: "Python full-stack", title: "Digital Analytics Dashboard", image: DIGITALANALYTICS_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Postman", "Docker", "Pytest", "JWT Authentication"],
    backendNote: "Users upload CSV files that an automated pipeline cleans and turns into interactive charts, with an AI chatbot that answers questions about the uploaded data.",
    liveLinks: [{ label: "Live Demo", url: "https://digital-dashboard1.onrender.com" }],
  },
  {
    id: "aiexamcompanion", category: "ai-ml", label: "AI / ML application", title: "AI Exam Companion", image: AIEXAM_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Groq API", "OpenRouter API", "Docker"],
    backendNote: "AI exam preparation chatbot with 10-stage mock tests and a real-time performance dashboard, built on a Flask backend with Firebase and Google authentication.",
    liveLinks: [{ label: "Live Demo", url: "https://ai-exam-companion-ghzc.onrender.com" }],
  },
  {
    id: "lifedecisionassistant", category: "ai-ml", label: "AI / ML application", title: "Life Decision Assistant", image: LIFEDECISION_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Groq API", "OpenRouter API", "Flutter", "Docker"],
    backendNote: "Multi-LLM decision-support platform with a companion Flutter Android app, routing across the Groq, Gemini and OpenRouter APIs for comparisons, goal planning and risk scoring.",
    liveLinks: [{ label: "Live Demo", url: "https://life-decision-assistant-63pu.onrender.com" }],
  },
  {
    id: "plantdiseasedetection", category: "ai-ml", label: "AI / ML application", title: "Plant Disease Detection", image: PLANTDISEASE_IMAGE,
    tech: ["Python", "TensorFlow", "Keras", "CNN", "Streamlit", "Machine Learning", "Kaggle Dataset"],
    backendNote: "CNN-based plant leaf disease classifier trained on a 1.5 GB Kaggle dataset, reaching 90% validation accuracy, with a Streamlit interface for live predictions and PDF reports.",
    liveLinks: [{ label: "Live Demo", url: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/" }],
  },
  {
    id: "banksphere", category: "java", label: "Java full-stack", title: "BankSphere", image: BANKSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "REST APIs", "JWT Authentication", "RBAC", "Maven", "Docker", "Postman", "JUnit"],
    backendNote: "Online banking system built in Java/Spring Boot with JWT authentication, role-based access (user and admin), account and transaction management, and a React.js frontend served from the same Dockerized service.",
    liveLinks: [{ label: "Live Demo", url: "https://online-banking-system-17od.onrender.com" }],
  },
  {
    id: "shopsphere", category: "java", label: "Java full-stack", title: "ShopSphere", image: SHOPSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Data JPA", "React.js", "MySQL", "REST APIs", "RBAC", "JWT Authentication", "Maven", "Docker", "Postman", "JUnit"],
    backendNote: "Full-featured e-commerce platform built in Java/Spring Boot with product catalogs, cart and order workflows, role-based access control and a React.js storefront.",
    liveLinks: [{ label: "Live Demo", url: "https://shopsphere-c109.onrender.com" }],
  },
];

const openProject = (id) => { window.location.hash = `#${id}`; };

function getInitialRole() {
  const fromHash = getHashRoute();
  if (isRoleHash(fromHash)) return fromHash;
  try {
    const s = window.sessionStorage.getItem("activeRole");
    if (s && isRoleHash(s)) return s;
  } catch { /* unavailable */ }
  return "all";
}

function Projects() {
  const [role, setRole] = useState(getInitialRole);

  useEffect(() => {
    const sync = () => { const r = getHashRoute(); if (isRoleHash(r)) setRole(r); };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const select = (id) => {
    setRole(id);
    try { window.sessionStorage.setItem("activeRole", id); } catch { /* ignore */ }
    window.history.replaceState(null, "", id === "all" ? "#projects" : `#${id}`);
  };

  const visible = role === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === role);
  const idx = Math.max(ROLE_IDS.indexOf(role), 0);

  return (
    <section id="projects" className="section projects">
      <div className="wrap">
        <Headline lines={["Things I've built", "and shipped."]} />
        <p className="projects-intro">
          Eight deployed applications: Python full-stack work, AI/ML projects with CNNs and multi-LLM
          integrations, and two Java/Spring Boot systems. Each covers REST APIs, relational databases,
          authentication and Dockerized deployment, end to end.
        </p>

        <div className="seg" role="tablist" aria-label="Filter projects by role" style={{ "--idx": idx, "--n": ROLE_TABS.length }}>
          <span className="seg-thumb" aria-hidden="true" />
          {ROLE_TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === role} className={t.id === role ? "on" : ""} onClick={() => select(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="stack" key={role}>
          {visible.map((p, i) => {
            const hasPage = Boolean(ROUTES[p.id]);
            return (
              <article key={p.id} className="p-card" style={{ "--i": i }}>
                <div className="p-media spot" data-hot={hasPage || undefined} onClick={() => hasPage && openProject(p.id)}>
                  {p.image ? <img src={p.image} alt={p.title} loading="lazy" /> : <div className="p-placeholder">{p.title}</div>}
                  <span className="p-tag">{p.label}</span>
                  <span className="p-count">{String(i + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}</span>
                  {hasPage && <span className="p-view">View project</span>}
                </div>

                <div className="p-info">
                  <h3>{p.title}</h3>
                  <p className="p-note">{p.backendNote}</p>
                  <div className="p-tech">{p.tech.map((t) => <span key={t}>{t}</span>)}</div>

                  <div className="p-actions">
                    {p.liveLinks.map((l) => (
                      <a key={l.label} className="btn btn-light" href={l.url} target="_blank" rel="noopener noreferrer">
                        <i className="live-dot" /> {l.label}
                      </a>
                    ))}
                    {hasPage && (
                      <button type="button" className="btn btn-outline" onClick={() => openProject(p.id)}>
                        Case study
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- EDUCATION ---------- */

function Education() {
  return (
    <section id="education" className="section education">
      <div className="wrap">
        <Headline lines={["Where it", "started."]} />
        <Reveal className="edu spot">
          <div className="edu-year">2026</div>
          <div>
            <small>B.E. in Computer Science &amp; Engineering</small>
            <h3>ACS College of Engineering, Bengaluru</h3>
            <p>
              Bachelor of Engineering in Computer Science &amp; Engineering (2023 – 2026), preceded by a
              Diploma at PVP Polytechnic, Bengaluru (2020 – 2023), completed with First Class with Distinction.
            </p>
            <div className="edu-foot">
              <span>CGPA <strong>8.00 / 10</strong></span>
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
  { title: "Python Full Stack Software Development", issuer: "Qspiders Training Institute", description: "Structured training in full-stack Python development, from backend APIs to frontend integration." },
  { title: "Python Programming & Cloud Computing Fundamentals", issuer: "Infosys Springboard (2025)", description: "Core Python scripting, object-oriented principles and cloud deployment models." },
  { title: "Green Skills & Artificial Intelligence", issuer: "Skills4Future Program, Edunet Foundation, AICTE & Shell India (2026)", description: "Program covering Green Skills and AI, with hands-on training in Python, Power BI, Tableau and Data Cleaning." },
  { title: "AI & Data Science Internship Certificates", issuer: "Knowx Innovations (P) Ltd.", description: "Two internship certificates covering Python, SQL, machine learning, OpenCV, Keras, TensorFlow and deep learning." },
];

const INTERNSHIP_CERTIFICATES = [
  { title: "AI Internship", subtitle: "MR. TechLab LLP (AppMind AI) · Jan 2026 – May 2026", image: "/certificates/appmind-ai-internship.jpg" },
  { title: "AI & Data Science Internship, Software Dev Project", subtitle: "Knowx Innovations (P) Ltd. · Mar 2023 – Jun 2023", image: "/certificates/knowx-software-dev-internship.jpg" },
  { title: "AI & Data Science Internship, Training", subtitle: "Knowx Innovations (P) Ltd. · Oct 2022 – Jan 2023", image: "/certificates/knowx-training-internship.jpg" },
  { title: "Green Skills & Generative AI Training", subtitle: "Skills4Future, Edunet Foundation, AICTE & Shell India Markets Pvt. Ltd.", image: "/certificates/skills4future-genai.jpg" },
];

function Certifications() {
  const [failed, setFailed] = useState([]);
  const [zoom, setZoom] = useState(null);
  const rail = useRef(null);

  useEffect(() => {
    let off = false;
    INTERNSHIP_CERTIFICATES.forEach((c) => {
      const probe = new Image();
      probe.onerror = () => !off && setFailed((f) => [...f, c.image]);
      probe.src = c.image;
    });
    return () => { off = true; };
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const certs = INTERNSHIP_CERTIFICATES.filter((c) => !failed.includes(c.image));
  const scrollRail = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section id="certifications" className="section certs">
      <div className="wrap">
        <Headline lines={["Proof of", "continuous learning."]} />

        <div className="cert-list">
          {CERTIFICATIONS.map((c) => (
            <Reveal key={c.title} className="cert-row spot">
              <h3>{c.title}</h3>
              <strong>{c.issuer}</strong>
              <p>{c.description}</p>
            </Reveal>
          ))}
        </div>

        {certs.length > 0 && (
          <Reveal className="cert-gallery">
            <div className="cg-head">
              <h3>Certificate gallery</h3>
              <div className="cg-arrows">
                <button type="button" onClick={() => scrollRail(-1)} aria-label="Scroll certificates left">‹</button>
                <button type="button" onClick={() => scrollRail(1)} aria-label="Scroll certificates right">›</button>
              </div>
            </div>
            <div className="cg-rail" ref={rail}>
              {certs.map((c) => (
                <button type="button" key={c.title} className="cg-item" onClick={() => setZoom(c)}>
                  <img src={c.image} alt={c.title} loading="lazy" />
                  <span><b>{c.title}</b><em>{c.subtitle}</em></span>
                </button>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)} role="dialog" aria-modal="true" aria-label={zoom.title}>
          <img src={zoom.image} alt={zoom.title} />
          <p>{zoom.title}</p>
        </div>
      )}
    </section>
  );
}

/* ---------- RESUMES ---------- */

const RESUMES = [
  { id: "python", tab: "Python", role: "Python Developer", headline: "FastAPI, Django REST, Flask and React.js", file: "/resumes/Rahul_S_Resume.pdf",
    summary: "End-to-end web applications from relational database design to cloud deployment, with JWT authentication, Docker, GitHub Actions CI/CD and LLM API integration.",
    focus: ["FastAPI", "Django REST Framework", "Flask", "React.js", "PostgreSQL", "MySQL", "Docker", "CI/CD"],
    projects: ["GymSync", "ResumeIQ", "Digital Analytics Dashboard"], target: "Python Developer, Backend Developer, Full Stack Developer" },
  { id: "aiml", tab: "AI & ML", role: "AI & Machine Learning Engineer", headline: "Generative AI, multi-LLM orchestration and deep learning", file: "/resumes/Rahul_S_AI_ML.pdf",
    summary: "Deep learning computer vision models, RAG workflows and multi-LLM web and mobile applications, built with Python, TensorFlow, Keras, LangChain and the Gemini, Groq and OpenRouter APIs.",
    focus: ["TensorFlow", "Keras", "CNN & VGG16", "OpenCV", "LangChain", "RAG", "Multi-LLM routing", "Flutter"],
    projects: ["Plant Disease Detection", "Life Decision Assistant", "AI Exam Companion"], target: "AI/ML Engineer, Generative AI Developer" },
  { id: "java", tab: "Java", role: "Java Full Stack Developer (Additional)", headline: "Spring Boot, React.js, PostgreSQL and MySQL", file: "/resumes/Rahul_S_Java.pdf",
    summary: "Secure RESTful APIs and full-stack systems in Core and Advanced Java, with Spring Security, Spring Data JPA, role-based access control and automated CI/CD.",
    focus: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "Maven", "DSA & OOP"],
    projects: ["BankSphere, Online Banking System", "ShopSphere, E-Commerce Platform"], target: "Java Full Stack Developer, Software Engineer" },
];

function Resumes() {
  const [activeId, setActiveId] = useState("python");
  const [preview, setPreview] = useState(false);
  const active = RESUMES.find((r) => r.id === activeId) ?? RESUMES[0];

  return (
    <section id="resumes" className="section resumes">
      <div className="wrap">
        <Headline lines={["The right resume", "for the right role."]} />
        <p className="projects-intro">Pick a role to see what that resume emphasises, then preview it or download the PDF.</p>

        <div className="resume-grid">
          <div className="resume-picker" role="tablist" aria-label="Resume roles">
            {RESUMES.map((r) => (
              <button key={r.id} type="button" role="tab" aria-selected={r.id === active.id} className={r.id === active.id ? "on" : ""}
                onClick={() => { setActiveId(r.id); setPreview(false); }}>
                <span>{r.tab}</span>
                <em>{r.role}</em>
              </button>
            ))}
          </div>

          <div className="resume-detail spot" role="tabpanel" key={active.id}>
            <h3>{active.role}</h3>
            <p className="r-head">{active.headline}</p>
            <p className="r-sum">{active.summary}</p>

            <h4>Key skills</h4>
            <div className="chips">{active.focus.map((f) => <span key={f}>{f}</span>)}</div>

            <h4>Featured projects</h4>
            <ul>{active.projects.map((p) => <li key={p}>{p}</li>)}</ul>

            <h4>Best for</h4>
            <p>{active.target}</p>

            <div className="r-actions">
              <a href={active.file} download className="btn btn-light">Download PDF</a>
              <button type="button" className="btn btn-outline" aria-expanded={preview} onClick={() => setPreview((p) => !p)}>
                {preview ? "Hide preview" : "Preview resume"}
              </button>
              <a href={active.file} target="_blank" rel="noopener noreferrer" className="btn btn-text">Open in new tab</a>
            </div>

            {preview && (
              <div className="r-preview">
                <iframe key={active.file} src={`${active.file}#view=FitH`} title={`${active.role} resume preview`} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- CONTACT ---------- */

function Contact() {
  const [copied, setCopied] = useState(false);
  const email = "srinivasrahul838@gmail.com";

  const copy = useCallback(() => {
    navigator.clipboard?.writeText(email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }, []);

  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <Headline lines={["Let's build", "something together."]} />
        <Reveal>
          <p className="contact-copy">
            Open to Python Developer and AI/ML Engineer roles, with Java full-stack experience as an added
            strength. A quick question or a project idea, my inbox is open.
          </p>

          <a href={`mailto:${email}`} className="big-email">{email}</a>

          <div className="contact-actions">
            <button type="button" className="btn btn-light" onClick={copy} aria-live="polite">
              {copied ? "Copied to clipboard" : "Copy email"}
            </button>
            <a className="btn btn-outline" href="https://www.linkedin.com/in/rahul-s-6460b1238" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="btn btn-outline" href="https://github.com/RAHUL2525252525" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>

          <p className="contact-meta">Bengaluru, Karnataka, India · +91 73376 34886</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <span className="nav-logo">rahul<b>.</b></span>
        <p>Built with React.js. Press <kbd>Ctrl K</kbd> to jump anywhere.</p>
        <span>© 2026 Rahul S. All rights reserved.</span>
      </div>
    </footer>
  );
}
