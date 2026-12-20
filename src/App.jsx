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

/* Cursor light + 3D tilt for any element with class "tilt" (skipped on touch and reduced motion) */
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
        el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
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

/* ---------- SPACE THEME: starfield, black hole, security section ---------- */

/* Rotating 3D starfield on a canvas (no extra libraries needed) */
function StarsCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, angle = 0, raf = 0;

    const pts = Array.from({ length: 900 }, () => {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = Math.cbrt(Math.random());
      return [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)];
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const S = Math.max(w, h) * 0.8;
      const c = Math.cos(angle), s = Math.sin(angle);
      for (const p of pts) {
        const x = p[0] * c - p[2] * s;
        const z = p[0] * s + p[2] * c;
        const k = 1 / (1.7 - z * 0.7);
        const px = w / 2 + x * S * k;
        const py = h / 2 + p[1] * S * k;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        ctx.globalAlpha = 0.25 + (z + 1) * 0.35;
        ctx.fillStyle = "#fff";
        const size = 0.6 + (z + 1) * 0.7;
        ctx.fillRect(px, py, size, size);
      }
      angle += 0.0007;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="stars-canvas" aria-hidden="true" />;
}

/* Black hole behind the hero. Uses /videos/blackhole.webm, falls back to a CSS black hole. */
function BlackHoleVideo() {
  const [on, setOn] = useState(false);
  return (
    <div className="bh" aria-hidden="true">
      <div className="bh-fallback" />
      <video
        className={`bh-video ${on ? "on" : ""}`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setOn(true)}
      >
        <source src="/videos/blackhole.webm" type="video/webm" />
      </video>
    </div>
  );
}

/* Performance and security: only facts from the resume */
const SECURITY_ITEMS = [
  { title: "JWT authentication", text: "Secured the ResumeIQ API endpoints with JWT behind Django REST Framework." },
  { title: "Google OAuth and Firebase", text: "Sign-in for the Digital Marketing Analytics Dashboard." },
  { title: "Redis caching", text: "Low-latency queries in GymSync, on a normalised PostgreSQL schema." },
  { title: "Tests and CI/CD", text: "Pytest API tests, Docker builds and GitHub Actions deploys to Render and Vercel." },
];

function Security() {
  const [videoOk, setVideoOk] = useState(true);
  return (
    <section id="security" className="sec sec-security">
      {videoOk && (
        <video className="sec-video" autoPlay muted loop playsInline preload="auto" onError={() => setVideoOk(false)}>
          <source src="/videos/encryption-bg.webm" type="video/webm" onError={() => setVideoOk(false)} />
        </video>
      )}
      <div className="wrap">
        <h2 className="sec-title">
          Performance <span>&amp;</span> security.
        </h2>

        <div className="lock" tabIndex={0} aria-label="Lock illustration">
          <img className="lock-top" src="/lock-top.png" alt="" width="50" height="50" draggable="false" />
          <img className="lock-main" src="/lock-main.png" alt="" width="70" height="70" draggable="false" />
        </div>
        <p className="sec-caption">Fast APIs, protected logins, tested and shipped.</p>

        <div className="sec-grid">
          {SECURITY_ITEMS.map((item) => (
            <div key={item.title} className="sec-card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Full-site looping video background. If /videos/hero-bg.mp4 is missing, the animated mesh shows instead. */
function SiteBackground() {
  const [videoOn, setVideoOn] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const v = videoRef.current;
    if (v && window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, [videoOn]);

  return (
    <div className="backdrop" aria-hidden="true">
      <i className="mesh mesh-a" />
      <i className="mesh mesh-b" />
      <i className="mesh mesh-c" />
      <video
        ref={videoRef}
        className={`site-video ${videoOn ? "on" : ""}`}
        src="/videos/hero-bg.mp4"
        poster="/videos/hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setVideoOn(true)}
      />
      <StarsCanvas />
      <div className="site-veil" />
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
      <Nav />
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

/* ---------- FLOATING TOP NAV ---------- */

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

function Nav() {
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);
  const rowRef = useRef(null);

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

  useEffect(() => {
    const row = rowRef.current;
    const on = row?.querySelector(".on");
    if (row && on) row.scrollTo({ left: on.offsetLeft - 60, behavior: "smooth" });
  }, [active]);

  return (
    <header className="nav">
      <button type="button" className="nav-logo" onClick={() => goTo("home")} aria-label="Back to top">
        R<b>.</b>
      </button>
      <nav className="nav-links" ref={rowRef} aria-label="Main navigation">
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
      <span className="nav-progress" aria-hidden="true">
        <i style={{ width: `${progress}%` }} />
      </span>
    </header>
  );
}

/* ---------- HERO: extruded 3D headline + rotating ring of the Python stack ---------- */

const RING = [
  ["Python", "#ffd43b", "the language"],
  ["FastAPI", "#2dd4bf", "async APIs"],
  ["Django", "#34d399", "REST services"],
  ["Flask", "#e7e5e4", "lean backends"],
  ["React", "#67e8f9", "interfaces"],
  ["Docker", "#60a5fa", "containers"],
  ["PostgreSQL", "#a5b4fc", "schemas"],
  ["Redis", "#fb7185", "caching"],
  ["TensorFlow", "#fdba74", "CNN models"],
  ["Gemini API", "#c4b5fd", "LLM features"],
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

function Hero() {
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
        el.style.setProperty("--hx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--hy", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
    };
  }, []);

  return (
    <section id="home" className="hero" ref={ref}>
      <BlackHoleVideo />
      <div className="wrap hero-inner">
        <p className="avail">
          <img src="/rahul-profile.jpg" alt="Rahul S" />
          <span>
            <strong>Rahul S</strong>
            <small>
              <i className="pulse" />
              Open to Python developer roles
            </small>
          </span>
        </p>

        <h1>
          <span className="h1-a">Python products,</span>
          <span className="h1-b">built end to end.</span>
        </h1>

        <p className="role-line">
          Python Full Stack Developer building <Typewriter />
        </p>

        <p className="hero-lead">
          I design the database, write the API in FastAPI, Django REST Framework or Flask, build
          the React.js interface and ship it with Docker and GitHub Actions. I also wire LLM APIs
          and CNN models into real products.
        </p>

        <div className="hero-actions">
          <a className="btn btn-coral" href="#python">
            Explore Python Projects
          </a>
          <a className="btn btn-glass" href="#contact">
            Contact Me
          </a>
        </div>

        <div className="ring3d" aria-hidden="true">
          <div className="ring-stage">
            <div className="orb">
              <img src="/rahul-profile.jpg" alt="" />
            </div>
            <div className="ring-spin">
              {RING.map(([name, color, note], k) => (
                <div key={name} className="rp" style={{ "--i": k, "--c": color }}>
                  <span className="rp-dot" />
                  <strong>{name}</strong>
                  <small>{note}</small>
                  <i className="rp-bar" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="hero-where">Bengaluru, Karnataka. B.E. CSE 2026, 8.00 CGPA.</p>
      </div>
    </section>
  );
}

/* ---------- SECTION HEADER ---------- */

function Head({ title, intro }) {
  return (
    <Reveal className="head">
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </Reveal>
  );
}

/* ---------- ABOUT: statement, flip stats, deployment pipeline ---------- */

const STATS = [
  { big: "8.00", label: "CGPA", back: "B.E. in Computer Science & Engineering, ACS College of Engineering, 2026." },
  { big: "3", label: "Internships", back: "AppMind AI for Python full stack, and two at Knowx Innovations for AI & data science." },
  { big: "90%", label: "CNN accuracy", back: "Validation accuracy of my Plant Disease Detection model, trained on a 1.5 GB leaf dataset." },
  { big: "8", label: "Deployed apps", back: "Six Python and AI products, plus two Java builds, all live on Render, Vercel or Streamlit." },
];

function FlipStat({ big, label, back }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`flip ${on ? "on" : ""}`} onClick={() => setOn((v) => !v)} aria-pressed={on} aria-label={`${big} ${label}. Tap for details.`}>
      <span className="flip-in">
        <span className="flip-face flip-front">
          <strong>{big}</strong>
          <em>{label}</em>
        </span>
        <span className="flip-face flip-back">
          <span>{back}</span>
        </span>
      </span>
    </button>
  );
}

const PIPE = ["Schema", "API", "React UI", "Docker", "CI/CD", "Live URL"];

function About() {
  return (
    <section id="about" className="sec">
      <div className="wrap">
        <Head title="About me" intro="Python first. I like owning a product from schema to live URL." />

        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="about-lead">
              I'm a Computer Science graduate who builds complete web applications in Python,
              from relational schema design to containerised cloud deployment.
            </p>
            <p>
              My daily stack is FastAPI, Django REST Framework and Flask on the backend, React.js
              with TypeScript and Tailwind CSS on the front, and PostgreSQL, MySQL and Redis
              underneath. I test with Pytest, secure APIs with JWT and Google OAuth, and ship
              through GitHub Actions to Render and Vercel.
            </p>
            <p>
              During my internship at MR. TECHLAB LLP (AppMind AI) I built and deployed ResumeIQ
              and the Digital Marketing Analytics Dashboard, integrated Groq and Gemini APIs, and
              packaged an Android APK. My B.E. major project, Plant Disease Detection, is a CNN
              with 90% validation accuracy.
            </p>
          </Reveal>

          <Reveal className="flip-grid">
            {STATS.map((s) => (
              <FlipStat key={s.label} {...s} />
            ))}
          </Reveal>
        </div>

        <Reveal className="pipeline tilt">
          <div className="pipeline-copy">
            <h3>End-to-end Python cloud deployment</h3>
            <p>Every project here goes from an empty schema to a live URL that you can open.</p>
          </div>
          <ol className="pipe-steps">
            {PIPE.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- SKILLS: icon grid over the skills background video ---------- */

/* Icons that exist in /public/skills. Everything else gets a monogram tile. */
const SKILL_ICONS = {
  "JavaScript (ES6+)": "js", TypeScript: "ts", HTML5: "html", CSS3: "css",
  PostgreSQL: "postgresql", MySQL: "mysql", Firebase: "firebase",
  "React.js": "react", "Tailwind CSS": "tailwind", "Node.js": "node", Docker: "docker",
};

const SKILL_GROUPS = [
  { title: "Languages", note: "What I write every day.", items: ["Python", "SQL", "JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"] },
  { title: "Backend and testing", note: "APIs that are fast, async and tested.", items: ["FastAPI", "Django REST Framework", "Flask", "Streamlit", "RESTful APIs", "Celery", "Pytest"] },
  { title: "AI and machine learning", note: "Models and LLM integrations.", items: ["TensorFlow", "Keras", "CNN", "VGG16", "OpenCV", "Pandas", "Gemini API", "Groq API", "OpenRouter API"] },
  { title: "Databases and auth", note: "Normalised schemas, caching, secure login.", items: ["PostgreSQL", "MySQL", "Redis", "Firebase", "Schema Design", "Deep SQL Querying", "JWT Authentication", "Google OAuth"] },
  { title: "Frontend", note: "Responsive React interfaces.", items: ["React.js", "Tailwind CSS", "Node.js", "Responsive Web Design"] },
  { title: "DevOps and tools", note: "From commit to live deployment.", items: ["Docker", "Git", "GitHub Actions (CI/CD)", "Render", "Vercel", "Postman", "Android Studio (APK)"] },
  { title: "Java (secondary)", note: "Spring Boot projects on the side.", items: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "Maven", "JUnit"] },
];

function SkillTile({ name, index }) {
  const icon = SKILL_ICONS[name];
  return (
    <div className="stile" style={{ "--d": `${index * 70}ms` }}>
      <span className="stile-art">
        {icon ? <img src={`/skills/${icon}.png`} alt="" draggable="false" /> : <b>{name.charAt(0)}</b>}
      </span>
      <span className="stile-name">{name}</span>
    </div>
  );
}

function Skills() {
  return (
    <section id="skills" className="sec sec-skills">
      <video className="sec-video skills-video" autoPlay muted loop playsInline preload="auto">
        <source src="/videos/skills-bg.webm" type="video/webm" />
      </video>
      <div className="wrap">
        <Head title="Skills" intro="Python at the core, with the frontend, data and DevOps pieces to ship it." />
        {SKILL_GROUPS.map((g) => (
          <Reveal key={g.title} className="sgroup">
            <div className="sgroup-head">
              <h3>{g.title}</h3>
              <p>{g.note}</p>
            </div>
            <div className="srow">
              {g.items.map((item, i) => (
                <SkillTile key={item} name={item} index={i} />
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- EXPERIENCE: sticky stacking cards ---------- */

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
    <section id="experience" className="sec">
      <div className="wrap">
        <Head title="Experience" intro="Where I learned to build. Scroll and the newest card slides over the older ones." />
        <div className="xp-stack">
          {EXPERIENCES.map((item, i) => (
            <article key={item.date} className="xp-card" style={{ "--i": i }}>
              <header>
                <span className="xp-date">{item.date}</span>
                <h3>{item.role}</h3>
                <p>{item.company}</p>
              </header>
              <ul>
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- PROJECTS (3D coverflow, one at a time) ---------- */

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
    <section id="projects" className="sec sec-projects">
      <div className="wrap">
        <Head
          title="Projects"
          intro="Six Python and AI apps first, with two Java builds on the side. Swipe, drag or use the arrows to move to the next one."
        />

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
                opacity: abs === 0 ? 1 : abs === 1 ? 0.55 : 0,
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
                <a className="btn btn-coral" href={active.live} target="_blank" rel="noopener noreferrer">
                  Open live demo
                </a>
              )}
              {hasRoute(active.id) && (
                <button type="button" className="btn btn-glass" onClick={() => openProject(active.id)}>
                  Read the case study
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
      </div>
    </section>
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
    <section id="education" className="sec">
      <div className="wrap">
        <Head title="Education and certificates" intro="Diploma first, then engineering." />

        <div className="edu-split">
          <Reveal className="edu-main tilt">
            <span className="edu-year">2023 to 2026</span>
            <h3>B.E. in Computer Science & Engineering</h3>
            <p>ACS College of Engineering, Bengaluru</p>
            <strong>CGPA 8.00 / 10</strong>
          </Reveal>

          <div className="edu-side">
            <Reveal className="edu-row">
              <span className="edu-year">2020 to 2023</span>
              <h3>Diploma in Computer Science</h3>
              <p>PVP Polytechnic, Bengaluru</p>
              <strong>First Class with Distinction</strong>
            </Reveal>
            {CERTIFICATIONS.map((c) => (
              <Reveal key={c.title} className="edu-row">
                <span className="edu-year">{c.issuer}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <CertificateBook />
      </div>
    </section>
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

const EMAIL = "srinivasrahul838@gmail.com";

const CONTACT_LINKS = [
  { icon: "linkedin", label: "LinkedIn", value: "rahul-s-6460b1238", href: "https://www.linkedin.com/in/rahul-s-6460b1238", external: true },
  { icon: "github", label: "GitHub", value: "RAHUL2525252525", href: "https://github.com/RAHUL2525252525", external: true },
  { icon: "phone", label: "Phone", value: "+91 73376 34886", href: "tel:+917337634886" },
];

function Contact() {
  return (
    <section id="contact" className="sec contact">
      <div className="wrap">
        <Reveal className="contact-card tilt">
          <h2>Have a Python project or role in mind?</h2>
          <p>I'm open to Python developer and backend roles. Send a note and I'll reply quickly.</p>

          <a className="mail-big" href={`mailto:${EMAIL}`}>
            <span className="c-ico">
              <Icon name="mail" />
            </span>
            <strong>{EMAIL}</strong>
            <span className="c-go">
              <Icon name="arrow" />
            </span>
          </a>

          <div className="contact-row">
            {CONTACT_LINKS.map((c) => (
              <a
                key={c.label}
                className="c-pill"
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <Icon name={c.icon} />
                <span>
                  <small>{c.label}</small>
                  {c.value}
                </span>
              </a>
            ))}
            <span className="c-pill c-where">
              <Icon name="pin" />
              <span>
                <small>Based in</small>
                Bengaluru, Karnataka
              </span>
            </span>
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
