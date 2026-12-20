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

/* ---------- PROJECT PREVIEW IMAGES ---------- */

const shopsphereRaw = import.meta.glob("./assets/projects/shopsphere/*.png", { eager: true, import: "default" });
const banksphereRaw = import.meta.glob("./assets/projects/banksphere/*.png", { eager: true, import: "default" });
const lifeDecisionRaw = import.meta.glob("./assets/projects/lifedecisionassistant/*.png", { eager: true, import: "default" });
const aiExamRaw = import.meta.glob("./assets/projects/aiexamcompanion/*.png", { eager: true, import: "default" });
const digitalAnalyticsRaw = import.meta.glob("./assets/projects/digitalanalyticsdashboard/*.png", { eager: true, import: "default" });
const gymSyncRaw = import.meta.glob("./assets/projects/gymsync/*.png", { eager: true, import: "default" });
const resumeiqRaw = import.meta.glob("./assets/projects/ResumeIQ/*.png", { eager: true, import: "default" });
const plantDiseaseRaw = import.meta.glob("./assets/projects/plantdiseasedetection/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });

const first = (raw) => sortGlobImages(raw)[0] ?? null;

/* ---------- ROUTES ---------- */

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
  { id: "all", label: "All (8)" },
  { id: "python", label: "Python" },
  { id: "ai-ml", label: "AI & ML" },
  { id: "java", label: "Java" },
];
const isRoleHash = (route) => ROLE_TABS.some((t) => t.id === route);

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
      timer = setTimeout(() => scrollToSection(next, true), 50);
    };
    window.addEventListener("hashchange", onChange);
    const initial = getHashRoute();
    if (initial && !hasRoute(initial)) timer = setTimeout(() => scrollToSection(initial, false), 70);
    return () => {
      window.removeEventListener("hashchange", onChange);
      clearTimeout(timer);
    };
  }, []);

  return route;
}

/* ---------- HELPERS ---------- */

function Reveal({ children, as: Tag = "div", className = "", ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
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
      { threshold: 0.06, rootMargin: "0px 0px -20px 0px" }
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

/* ---------- LIGHTWEIGHT STARFIELD + HERO VIDEO STAGE ---------- */

function StarsCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let w = 0, h = 0, angle = 0, raf = 0, alive = true;

    const pts = Array.from({ length: 110 }, () => {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = Math.cbrt(Math.random());
      return [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)];
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!alive || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const S = Math.max(w, h) * 0.76;
      const c = Math.cos(angle), s = Math.sin(angle);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const x = p[0] * c - p[2] * s;
        const z = p[0] * s + p[2] * c;
        const k = 1 / (1.8 - z * 0.65);
        const px = w * 0.5 + x * S * k;
        const py = h * 0.5 + p[1] * S * k;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        ctx.fillStyle = i % 3 === 0 ? "#38bdf8" : "#c4b5fd";
        ctx.globalAlpha = 0.14 + (z + 1) * 0.18;
        const sz = 1 + (z + 1) * 0.6;
        ctx.fillRect(px, py, sz, sz);
      }
      angle += 0.0003;
      raf = requestAnimationFrame(draw);
    };

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (alive) raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="stars-canvas" aria-hidden="true" />;
}

function HeroVideoStage() {
  const [heroReady, setHeroReady] = useState(false);
  const [bhReady, setBhReady] = useState(false);

  return (
    <div className="hero-media" aria-hidden="true">
      <video
        className={`hero-bg-video ${heroReady ? "ready" : ""}`}
        src="/videos/hero-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setHeroReady(true)}
      />
      <video
        className={`hero-bh-video ${bhReady ? "ready" : ""}`}
        src="/videos/blackhole.webm"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setBhReady(true)}
      />
      <div className="hero-media-fade" />
    </div>
  );
}

/* ---------- APP ---------- */

export default function App() {
  const route = useHashRoute();
  const ProjectPage = hasRoute(route) ? ROUTES[route] : null;
  if (ProjectPage) return <ProjectPage />;

  return (
    <div className="site">
      <div className="ambient-shell" aria-hidden="true">
        <div className="grid-lines" />
        <StarsCanvas />
      </div>
      <TopBar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Security />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

/* ---------- TOP BAR ---------- */

const NAV_ITEMS = [
  ["home", "Home"],
  ["about", "About"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["contact", "Contact"],
];

const goTo = (id) => {
  if (getHashRoute() === id) scrollToSection(id, true);
  else window.location.hash = `#${id}`;
};

function TopBar() {
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let current = "home";
      for (const [id] of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.36) current = id;
      }
      setActive(current);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={() => goTo("home")}>
          <span className="brand-mark">R/S</span>
          <span className="brand-sub">Rahul S</span>
        </button>

        <nav className="topbar-nav" aria-label="Primary">
          {NAV_ITEMS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={active === id ? "active" : ""}
              onClick={() => goTo(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <span className="topbar-loc">Open to Roles · Bengaluru</span>
          <a className="topbar-cta" href="#contact">Hire / Connect</a>
        </div>
      </div>
      <div className="topbar-track">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
    </header>
  );
}

/* ---------- HERO (DESIGN 1: NEO-MINIMALIST DARK EDITORIAL) ---------- */

const ARCH_DETAILS = {
  frontend: {
    title: "React.js Frontend",
    badge: "UI Layer",
    desc: "Responsive SPAs with React.js, TypeScript, Tailwind CSS, and clean state management connected to REST APIs.",
  },
  api: {
    title: "Async API Core",
    badge: "Django · FastAPI · Flask",
    desc: "High-throughput Python backends with JWT & Google OAuth, Celery queues, and automated Pytest verification.",
  },
  ai: {
    title: "Applied AI & Vision",
    badge: "LLM & CNN",
    desc: "Production Gemini, Groq & OpenRouter LLM workflows alongside custom TensorFlow/Keras CNN models (90% accuracy).",
  },
  cache: {
    title: "Redis Cache Layer",
    badge: "1.4ms Read Path",
    desc: "Sub-millisecond read-through caching placed in front of relational queries to keep endpoints snappy.",
  },
  db: {
    title: "PostgreSQL & MySQL",
    badge: "Normalized Data",
    desc: "Indexed relational schemas built for transactional integrity, fast filtering, and reliable migrations.",
  },
};

function ArchitectureDiagram() {
  const [selected, setSelected] = useState("api");
  const info = ARCH_DETAILS[selected];

  return (
    <aside className="arch-stage" aria-label="System Architecture Overview">
      <div className="arch-grid-bg" aria-hidden="true" />

      <div className="arch-header">
        <span className="arch-live-dot" />
        <span className="arch-label">SYSTEM ARCHITECTURE FLOW</span>
        <span className="arch-chip">Docker · CI/CD</span>
      </div>

      <div className="arch-canvas">
        {/* Top Row: Frontend -> API Core -> Applied AI */}
        <div className="arch-row">
          <button
            type="button"
            className={`arch-node ${selected === "frontend" ? "active" : ""}`}
            onClick={() => setSelected("frontend")}
          >
            <div className="arch-icon cyan">⚛</div>
            <strong>React.js Frontend</strong>
            <small>TypeScript · Tailwind</small>
          </button>

          <div className="arch-connector" aria-hidden="true">
            <span className="arch-edge-tag">REST / JSON</span>
            <i />
          </div>

          <button
            type="button"
            className={`arch-node arch-node-core ${selected === "api" ? "active" : ""}`}
            onClick={() => setSelected("api")}
          >
            <div className="arch-icon violet">⚡</div>
            <strong>Python API Core</strong>
            <small>Django · FastAPI · Flask</small>
          </button>

          <div className="arch-connector" aria-hidden="true">
            <span className="arch-edge-tag">Async Jobs</span>
            <i />
          </div>

          <button
            type="button"
            className={`arch-node ${selected === "ai" ? "active" : ""}`}
            onClick={() => setSelected("ai")}
          >
            <div className="arch-icon emerald">✦</div>
            <strong>Applied AI</strong>
            <small>LLM · CNN (90% Acc)</small>
          </button>
        </div>

        {/* Vertical Flow Connectors */}
        <div className="arch-mid-links" aria-hidden="true">
          <div className="v-line left"><span>+1.4ms</span></div>
          <div className="v-line right"><span>SQL / ORM</span></div>
        </div>

        {/* Bottom Row: Redis Cache + Postgres/MySQL */}
        <div className="arch-row arch-row-bottom">
          <button
            type="button"
            className={`arch-node ${selected === "cache" ? "active" : ""}`}
            onClick={() => setSelected("cache")}
          >
            <div className="arch-icon rose">◈</div>
            <strong>Redis Cache</strong>
            <small>Sub-2ms Reads</small>
          </button>

          <div className="arch-connector short" aria-hidden="true">
            <i />
          </div>

          <button
            type="button"
            className={`arch-node ${selected === "db" ? "active" : ""}`}
            onClick={() => setSelected("db")}
          >
            <div className="arch-icon indigo">⛁</div>
            <strong>PostgreSQL / MySQL</strong>
            <small>Normalized Schemas</small>
          </button>
        </div>
      </div>

      <div className="arch-info-card">
        <div className="arch-info-top">
          <strong>{info.title}</strong>
          <span>{info.badge}</span>
        </div>
        <p>{info.desc}</p>
      </div>
    </aside>
  );
}

function Hero() {
  return (
    <section id="home" className="hero">
      <HeroVideoStage />
      <div className="wrap hero-layout">
        <div className="hero-left">
          <div className="hero-eyebrow-row">
            <span className="avail-pill"><i className="dot" /> Active &amp; Available for Roles</span>
            <span className="eyebrow-tag">BENGALURU, INDIA</span>
          </div>

          <div className="hero-profile-card">
            <div className="hero-avatar-ring">
              <img src="/rahul-profile.jpg" alt="Rahul S" />
            </div>
            <div className="hero-profile-meta">
              <div className="hero-name">Rahul S</div>
              <div className="hero-role-line">B.E. CSE Graduate (2026) · 3× Internships</div>
            </div>
          </div>

          <h1>
            <em>Python Full-Stack Developer</em> with Django, FastAPI &amp; Flask.
          </h1>

          <p className="hero-copy">
            Specializing in high-performance async APIs, clean React.js interfaces, Dockerized deployments, and applied AI workflows (LLMs &amp; CNNs).
          </p>

          <div className="hero-proof-strip">
            <div><strong>8.00</strong><span>CGPA (B.E. CSE)</span></div>
            <div><strong>3×</strong><span>Internships</span></div>
            <div><strong>90%</strong><span>CNN Accuracy</span></div>
            <div><strong>8</strong><span>Live Builds</span></div>
          </div>

          <div className="hero-btns">
            <a className="btn-primary" href="#projects">Explore Live Builds</a>
            <a className="btn-ghost" href="#about">Read About Me</a>
          </div>
        </div>

        <ArchitectureDiagram />
      </div>
    </section>
  );
}

/* ---------- SECTION HEADER ---------- */

function SectionTitle({ index, title, subtitle }) {
  return (
    <Reveal className="sec-head">
      <span className="sec-idx">{index}</span>
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </Reveal>
  );
}

/* ---------- ABOUT ---------- */

const STATS = [
  { val: "8.00", unit: "CGPA", note: "B.E. CSE, ACS College of Engineering (2026)" },
  { val: "3", unit: "Internships", note: "AppMind AI (Python Full Stack) + 2× Knowx AI" },
  { val: "90%", unit: "CNN Acc", note: "Plant Disease Detection on 1.5 GB leaf data" },
  { val: "8", unit: "Live Apps", note: "6 Python/AI + 2 Java Spring Boot builds" },
];

const PIPELINE = ["Schema", "REST/Async API", "React UI", "Docker", "GitHub Actions", "Production"];

function About() {
  return (
    <section id="about" className="sec">
      <div className="wrap">
        <SectionTitle index="01" title="About" subtitle="Owning a build from relational tables to live cloud endpoints." />

        <div className="about-grid">
          <Reveal className="about-dossier">
            <p className="dossier-lead">
              Computer Science graduate focused on Python full-stack engineering, AI integrations, and reliable deployments.
            </p>
            <p>
              Day to day I pair FastAPI, Django REST Framework, and Flask with React.js, TypeScript, and Tailwind CSS—backed by PostgreSQL, MySQL, and Redis. APIs get JWT or Google OAuth protection, Pytest coverage, and automated releases to Render and Vercel.
            </p>
            <p>
              At MR. TECHLAB LLP (AppMind AI), I shipped ResumeIQ and the Digital Marketing Analytics Dashboard, wired Groq and Gemini APIs, and packaged an Android APK.
            </p>
            <div className="pipeline">
              {PIPELINE.map((step, i) => (
                <React.Fragment key={step}>
                  <span>{step}</span>
                  {i < PIPELINE.length - 1 && <i aria-hidden="true">→</i>}
                </React.Fragment>
              ))}
            </div>
          </Reveal>

          <div className="kpi-grid">
            {STATS.map((s) => (
              <Reveal key={s.unit} className="kpi-tile">
                <strong>{s.val}</strong>
                <span>{s.unit}</span>
                <p>{s.note}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- VIDEO 2: SKILLS MATRIX ---------- */

const S = (name, file) => ({ name, file });

const SKILL_GROUPS = [
  { id: "lang", title: "Languages", items: [S("Python", "python"), S("SQL", "sql"), S("JavaScript (ES6+)", "js"), S("TypeScript", "typescript"), S("HTML5", "html"), S("CSS3", "css")] },
  { id: "back", title: "Backend & Testing", items: [S("FastAPI", "fastapi"), S("Django REST", "django"), S("Flask", "flask"), S("Streamlit", "streamlit"), S("REST APIs", "restfull api"), S("Celery", "celery"), S("Pytest", "pytest")] },
  { id: "ai", title: "AI & ML", items: [S("TensorFlow", "tensorflow"), S("Keras", "keras"), S("CNN", "cnn"), S("VGG16", "vgg16"), S("OpenCV", "opencv"), S("Pandas", "pandas"), S("Gemini API", "geminiapi"), S("Groq API", "groqapi"), S("OpenRouter", "openrouterapi")] },
  { id: "db", title: "Data & Auth", items: [S("PostgreSQL", "postgresql"), S("MySQL", "mysql"), S("Redis", "redis"), S("Firebase", "firebase"), S("Schema Design", "scheemadesign"), S("SQL Querying", "deepsql"), S("JWT", "jwt"), S("Google OAuth", "googleauth")] },
  { id: "front", title: "Frontend", items: [S("React.js", "react"), S("Tailwind CSS", "tailwind"), S("Node.js", "node"), S("Responsive UI", "responsive")] },
  { id: "ops", title: "DevOps & Tools", items: [S("Docker", "docker"), S("Git", "git"), S("GitHub Actions", "github"), S("Render", "render"), S("Vercel", "vercel"), S("Postman", "postman"), S("Android Studio", "androidstudio")] },
  { id: "java", title: "Java (Secondary)", items: [S("Java", "java"), S("Spring Boot", "springboot"), S("Spring Security", "springsecurity"), S("Spring Data JPA", "springdatajpa"), S("Maven", "maven"), S("JUnit", "junit")] },
];

function Logo({ file, name }) {
  const [bad, setBad] = useState(false);
  if (bad) return <b>{name.charAt(0)}</b>;
  return <img src={encodeURI(`/skills/${file}.png`)} alt="" loading="lazy" decoding="async" draggable="false" onError={() => setBad(true)} />;
}

function Skills() {
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [vidReady, setVidReady] = useState(false);
  const visibleGroups = selectedGroup === "all" ? SKILL_GROUPS : SKILL_GROUPS.filter((g) => g.id === selectedGroup);

  return (
    <section id="skills" className="sec sec-video-zone">
      <div className="video-stage-wrap" aria-hidden="true">
        <video
          className={`stage-video skills-stage-video ${vidReady ? "ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setVidReady(true)}
        >
          <source src="/videos/skills-bg.webm" type="video/webm" />
        </video>
        <div className="stage-color-grade" />
      </div>

      <div className="wrap">
        <SectionTitle index="02" title="Skills" subtitle="Filter by domain or scan the full production stack." />

        <div className="skill-tabs" role="tablist">
          <button type="button" className={selectedGroup === "all" ? "on" : ""} onClick={() => setSelectedGroup("all")}>
            All Domains
          </button>
          {SKILL_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={selectedGroup === g.id ? "on" : ""}
              onClick={() => setSelectedGroup(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className="skills-ledger">
          {visibleGroups.map((g) => (
            <Reveal key={g.id} className="ledger-row">
              <div className="ledger-label">
                <h3>{g.title}</h3>
                <span>{g.items.length} tools</span>
              </div>
              <div className="ledger-chips">
                {g.items.map((it) => (
                  <span key={it.name} className="skill-pill">
                    <span className="skill-badge"><Logo file={it.file} name={it.name} /></span>
                    {it.name}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- VIDEO 3: SECURITY & RELIABILITY BAND ---------- */

const SECURITY_ITEMS = [
  { code: "AUTH-01", title: "JWT Sessions", text: "Token-protected endpoints on ResumeIQ's Django REST API." },
  { code: "AUTH-02", title: "OAuth & Firebase", text: "Federated sign-in flows for analytics workspaces." },
  { code: "PERF-03", title: "Redis Read Path", text: "Sub-millisecond caching in front of PostgreSQL for GymSync." },
  { code: "OPS-04", title: "CI/CD Containers", text: "Pytest checks, multi-stage Docker builds, and Render/Vercel deploys." },
];

function Security() {
  const [ok, setOk] = useState(true);
  const [ready, setReady] = useState(false);

  return (
    <section id="security" className="sec sec-video-zone sec-security-zone">
      <div className="video-stage-wrap" aria-hidden="true">
        {ok && (
          <video
            className={`stage-video security-stage-video ${ready ? "ready" : ""}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setReady(true)}
            onError={() => setOk(false)}
          >
            <source src="/videos/encryption-bg.webm" type="video/webm" />
          </video>
        )}
        <div className="stage-color-grade security-grade" />
      </div>

      <div className="wrap">
        <div className="security-header">
          <span className="sec-idx">03</span>
          <div>
            <h2>Architecture, Auth &amp; Speed</h2>
            <p>Hardened defaults before shipping to production.</p>
          </div>
          <div className="lock-widget" tabIndex={0} aria-label="Security lock">
            <img className="lock-top" src="/lock-top.png" alt="" width="44" height="44" draggable="false" />
            <img className="lock-main" src="/lock-main.png" alt="" width="62" height="62" draggable="false" />
          </div>
        </div>

        <div className="security-strip">
          {SECURITY_ITEMS.map((item) => (
            <div key={item.code} className="strip-item">
              <span>{item.code}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- EXPERIENCE ---------- */

const EXPERIENCES = [
  {
    period: "Jan 2026 – May 2026",
    role: "Python Full-Stack Developer Intern",
    org: "MR. TECHLAB LLP (AppMind AI), Bengaluru",
    bullets: [
      "Shipped ResumeIQ and the Digital Marketing Analytics Dashboard using Flask, Django REST Framework, React.js, Firebase, MySQL, and Docker.",
      "Integrated Groq and Gemini LLM APIs with GitHub Actions CI/CD to Render and Vercel; packaged Android APKs in Android Studio.",
    ],
  },
  {
    period: "Mar 2023 – Jun 2023",
    role: "AI & Data Science Intern",
    org: "Knowx Innovations (P) Ltd., Bengaluru",
    bullets: [
      "Trained CNN and VGG16 vision classifiers with TensorFlow and Keras.",
    ],
  },
  {
    period: "Oct 2022 – Jan 2023",
    role: "AI & Data Science Intern",
    org: "Knowx Innovations (P) Ltd., Bengaluru",
    bullets: [
      "Built exploratory pipelines in Python, SQL, OpenCV, and statistical regression.",
    ],
  },
];

function Experience() {
  return (
    <section id="experience" className="sec">
      <div className="wrap">
        <SectionTitle index="04" title="Experience" subtitle="Production internships and applied ML training." />

        <div className="exp-stack">
          {EXPERIENCES.map((xp) => (
            <Reveal key={xp.period} className="exp-row">
              <div className="exp-meta">
                <time>{xp.period}</time>
                <strong>{xp.org}</strong>
              </div>
              <div className="exp-body">
                <h3>{xp.role}</h3>
                <ul>
                  {xp.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- PROJECTS: FEATURED STAGE + INDEX RAIL ---------- */

const PROJECTS = [
  {
    id: "gymsync",
    category: "python",
    label: "Python Full Stack",
    title: "GymSync",
    image: first(gymSyncRaw),
    tech: ["FastAPI", "React.js", "PostgreSQL", "Redis", "Docker", "JWT", "Pytest"],
    note: "Async workout and membership platform with normalized PostgreSQL tables, Redis caching, Pytest suites, and Docker orchestration.",
    live: "https://gymsync-app.onrender.com",
  },
  {
    id: "resumeiq",
    category: "python",
    label: "Python Full Stack",
    title: "ResumeIQ",
    image: first(resumeiqRaw),
    tech: ["Django REST", "React.js", "TypeScript", "MySQL", "Celery", "Gemini API"],
    note: "PDF resume parser and candidate-job matcher backed by Celery workers and JWT-protected DRF endpoints.",
    live: "https://resumeiq-wxje.onrender.com/app",
  },
  {
    id: "digitalanalyticsdashboard",
    category: "python",
    label: "Python Full Stack",
    title: "Digital Marketing Analytics Dashboard",
    image: first(digitalAnalyticsRaw),
    tech: ["Flask", "Pandas", "Firebase", "Google OAuth", "Gemini API", "Docker"],
    note: "CSV ingestion and cleaning pipeline with interactive campaign charts and a Gemini-powered data Q&A assistant.",
    live: "https://digital-dashboard1.onrender.com",
  },
  {
    id: "aiexamcompanion",
    category: "ai-ml",
    label: "AI & ML",
    title: "AI Exam Companion",
    image: first(aiExamRaw),
    tech: ["Flask", "Firebase", "Google Auth", "Groq API", "OpenRouter API"],
    note: "Mock-test tutor featuring 10-stage assessments and live scoring on a Flask + Firebase stack.",
    live: "https://ai-exam-companion-ghzc.onrender.com",
  },
  {
    id: "lifedecisionassistant",
    category: "ai-ml",
    label: "AI & ML",
    title: "Life Decision Assistant",
    image: first(lifeDecisionRaw),
    tech: ["Flask", "Firebase", "Gemini API", "Groq API", "Flutter", "Docker"],
    note: "Multi-LLM decision workspace paired with a Flutter Android client for trade-off comparisons and risk scoring.",
    live: "https://life-decision-assistant-63pu.onrender.com",
  },
  {
    id: "plantdiseasedetection",
    category: "ai-ml",
    label: "AI & ML · B.E. Major",
    title: "Plant Disease Detection",
    image: first(plantDiseaseRaw),
    tech: ["TensorFlow", "Keras", "CNN", "Streamlit"],
    note: "Custom CNN trained on 1.5 GB of leaf imagery (90% validation accuracy) with real-time Streamlit inference and PDF export.",
    live: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/",
  },
  {
    id: "banksphere",
    category: "java",
    label: "Java Full Stack",
    title: "BankSphere",
    image: first(banksphereRaw),
    tech: ["Spring Boot", "Spring Security", "React.js", "PostgreSQL", "JWT", "Docker"],
    note: "Dockerized banking portal with RBAC, account ledger operations, and JUnit-tested services.",
    live: "https://online-banking-system-17od.onrender.com",
  },
  {
    id: "shopsphere",
    category: "java",
    label: "Java Full Stack",
    title: "ShopSphere",
    image: first(shopsphereRaw),
    tech: ["Spring Boot", "Spring Data JPA", "React.js", "MySQL", "RBAC", "Docker"],
    note: "Full-stack storefront with catalog filtering, cart/order flows, and role-based access control.",
    live: "https://shopsphere-c109.onrender.com",
  },
];

function Projects() {
  const [role, setRole] = useState(() => (isRoleHash(getHashRoute()) ? getHashRoute() : "all"));
  const [activeId, setActiveId] = useState(PROJECTS[0].id);

  const list = role === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === role);
  const current = list.find((p) => p.id === activeId) || list[0];

  useEffect(() => {
    const sync = () => {
      const r = getHashRoute();
      if (isRoleHash(r)) {
        setRole(r);
        const firstInRole = PROJECTS.find((p) => p.category === r);
        if (firstInRole) setActiveId(firstInRole.id);
      }
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const pickRole = (id) => {
    setRole(id);
    const nextList = id === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === id);
    if (nextList[0]) setActiveId(nextList[0].id);
    window.history.replaceState(null, "", id === "all" ? "#projects" : `#${id}`);
  };

  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <SectionTitle index="05" title="Projects" subtitle="Select any build on the rail to inspect architecture or open the case study." />

        <div className="proj-toolbar">
          <div className="proj-filters" role="tablist">
            {ROLE_TABS.map((t) => (
              <button key={t.id} type="button" className={role === t.id ? "on" : ""} onClick={() => pickRole(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="proj-stage">
          <div className="proj-rail" role="listbox" aria-label="Project list">
            {list.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="option"
                aria-selected={p.id === current.id}
                className={`rail-item ${p.id === current.id ? "on" : ""}`}
                onClick={() => setActiveId(p.id)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{p.title}</strong>
                  <small>{p.label}</small>
                </div>
              </button>
            ))}
          </div>

          <article className="proj-spotlight" key={current.id}>
            <div className="spotlight-media">
              {current.image ? (
                <img src={current.image} alt={current.title} loading="lazy" decoding="async" />
              ) : (
                <div className="spotlight-empty">{current.title}</div>
              )}
              <span className="spotlight-badge">{current.label}</span>
            </div>

            <div className="spotlight-body">
              <h3>{current.title}</h3>
              <p>{current.note}</p>

              <div className="spotlight-tags">
                {current.tech.map((t) => <span key={t}>{t}</span>)}
              </div>

              <div className="spotlight-actions">
                {current.live && (
                  <a className="btn-primary" href={current.live} target="_blank" rel="noopener noreferrer">
                    Live Demo ↗
                  </a>
                )}
                {hasRoute(current.id) && (
                  <button type="button" className="btn-ghost" onClick={() => { window.location.hash = `#${current.id}`; }}>
                    Case Study
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- EDUCATION & CERTIFICATES ---------- */

const CERTS = [
  { title: "AI Internship", org: "MR. TECHLAB LLP (AppMind AI)", img: "/certificates/appmind-ai-internship.jpg" },
  { title: "AI & Data Science Dev Project", org: "Knowx Innovations", img: "/certificates/knowx-software-dev-internship.jpg" },
  { title: "AI & Data Science Training", org: "Knowx Innovations", img: "/certificates/knowx-training-internship.jpg" },
  { title: "Skills4Future: Green Skills & GenAI", org: "Edunet · AICTE · Shell India", img: "/certificates/skills4future-genai.jpg" },
];

function Education() {
  const [certIdx, setCertIdx] = useState(0);
  const activeCert = CERTS[certIdx];

  return (
    <section id="education" className="sec">
      <div className="wrap">
        <SectionTitle index="06" title="Education & Credentials" subtitle="Academic foundation and verified certificates." />

        <div className="edu-grid">
          <div className="edu-cards">
            <Reveal className="edu-card featured">
              <span>2023 – 2026</span>
              <h3>B.E. in Computer Science &amp; Engineering</h3>
              <p>ACS College of Engineering, Bengaluru</p>
              <strong>8.00 CGPA</strong>
            </Reveal>
            <Reveal className="edu-card">
              <span>2020 – 2023</span>
              <h3>Diploma in Computer Science</h3>
              <p>PVP Polytechnic, Bengaluru · First Class with Distinction</p>
            </Reveal>
            <Reveal className="edu-card">
              <span>2025 – 2026</span>
              <h3>Infosys Springboard &amp; Skills4Future</h3>
              <p>Python scripting, cloud fundamentals, and data workflows.</p>
            </Reveal>
          </div>

          <div className="cert-viewer">
            <div className="cert-tabs">
              {CERTS.map((c, idx) => (
                <button key={c.img} type="button" className={idx === certIdx ? "on" : ""} onClick={() => setCertIdx(idx)}>
                  0{idx + 1}
                </button>
              ))}
            </div>
            <div className="cert-frame">
              <img src={activeCert.img} alt={activeCert.title} loading="lazy" decoding="async" />
            </div>
            <div className="cert-caption">
              <div>
                <strong>{activeCert.title}</strong>
                <span>{activeCert.org}</span>
              </div>
              <a href={activeCert.img} target="_blank" rel="noopener noreferrer">Full size ↗</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- CONTACT & FOOTER ---------- */

const EMAIL = "srinivasrahul838@gmail.com";

function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="sec contact-sec">
      <div className="wrap">
        <Reveal className="contact-deck">
          <div className="deck-top">
            <span className="sec-idx">07</span>
            <div>
              <h2>Let&apos;s build something solid.</h2>
              <p>Available for Python backend, full-stack, and AI-integrated engineering roles.</p>
            </div>
          </div>

          <div className="email-bar">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copyEmail}>{copied ? "Copied ✓" : "Copy Email"}</button>
          </div>

          <div className="deck-links">
            <a href="https://www.linkedin.com/in/rahul-s-6460b1238" target="_blank" rel="noopener noreferrer">
              <small>LinkedIn</small>
              <strong>rahul-s-6460b1238 ↗</strong>
            </a>
            <a href="https://github.com/RAHUL2525252525" target="_blank" rel="noopener noreferrer">
              <small>GitHub</small>
              <strong>RAHUL2525252525 ↗</strong>
            </a>
            <a href="tel:+917337634886">
              <small>Phone</small>
              <strong>+91 73376 34886</strong>
            </a>
            <div className="deck-loc">
              <small>Location</small>
              <strong>Bengaluru, Karnataka</strong>
            </div>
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
      <span>Neo-Minimalist Dark Editorial Edition</span>
      <span>© 2026 Rahul S</span>
    </footer>
  );
}
