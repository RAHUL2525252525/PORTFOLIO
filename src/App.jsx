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

/* ---------- PROJECT PREVIEW IMAGES ---------- */
/* NOTE: folder names are case-sensitive on Linux hosts (Vercel/Render).
   Make sure the folder on disk matches exactly (e.g. "ResumeIQ"). */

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

/* ---------- ROLE FILTERS (#python, #ai-ml, #java, #all open Projects with that tab) ---------- */

const ROLE_TABS = [
  { id: "all", label: "All" },
  { id: "python", label: "Python" },
  { id: "ai-ml", label: "AI & ML" },
  { id: "java", label: "Java" },
];
const ROLE_IDS = ROLE_TABS.map((tab) => tab.id);
const isRoleHash = (route) => ROLE_IDS.includes(route);

/* ---------- HASH ROUTING ---------- */

const getHashRoute = () => window.location.hash.replace(/^#\/?/, "").toLowerCase();

function scrollToSection(route, smooth = true) {
  if (!route) {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  const targetId = isRoleHash(route) ? "projects" : route;
  const section = document.getElementById(targetId);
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

/* ---------- BACKGROUND VIDEO ----------
   Put your video at  public/bg-video.mp4  (dark, loopable, ideally under 8 MB).
   If the file is missing, an animated particle network is drawn instead. */

function BackgroundVideo() {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
    }
  }, []);

  useEffect(() => {
    if (playing) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let points = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = w < 700 ? 38 : 80;
      points = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of points) {
        if (!still) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.fillStyle = "rgba(255, 200, 61, 0.85)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 140) {
            ctx.strokeStyle = `rgba(139, 108, 255, ${0.3 * (1 - d / 140)})`;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      if (!still) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [playing]);

  return (
    <div className="bg" aria-hidden="true">
      <canvas ref={canvasRef} className="bg-canvas" />
      <video
        ref={videoRef}
        className={`bg-video ${playing ? "on" : ""}`}
        src="/bg-video.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onPlaying={() => setPlaying(true)}
        onError={() => setPlaying(false)}
      />
      <div className="bg-shade" />
    </div>
  );
}

/* ---------- 3D TILT (any .tilt element, desktop only) ---------- */

function TiltEffect() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return undefined;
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
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * 9).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
      el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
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
      <BackgroundVideo />
      <ScrollProgress />
      <TiltEffect />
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
  ["resumes", "Resumes"],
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
          <span className="logo-mark">R</span>
          <span>Rahul S</span>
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

        <a href="#resumes" className="nav-contact" onClick={(e) => handleNavClick(e, "resumes")}>
          Get resume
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

/* ---------- HERO: 3D full-stack layers + live terminal ---------- */

const STACK_LAYERS = [
  { name: "React.js", detail: "Frontend" },
  { name: "FastAPI · Django · Flask", detail: "API layer" },
  { name: "PostgreSQL · MySQL · Firebase", detail: "Data layer" },
  { name: "Docker · GitHub Actions", detail: "Deploy" },
];

function StackScene() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(hover: none)").matches) return undefined;
    const move = (e) => {
      el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div className="scene" ref={ref} aria-hidden="true">
      <div className="stack">
        <div className="beam" />
        {STACK_LAYERS.map((layer, i) => (
          <div key={layer.name} className="layer" style={{ "--i": i }}>
            <span className="layer-detail">{layer.detail}</span>
            <strong>{layer.name}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function Terminal() {
  return (
    <div className="terminal tilt" aria-hidden="true">
      <div className="terminal-bar">
        <i />
        <i />
        <i />
        <span>deploy.sh</span>
      </div>
      <pre>
        <span style={{ "--d": 0 }}>$ docker compose up -d</span>
        <span style={{ "--d": 1 }} className="ok">✔ fastapi  running on :8000</span>
        <span style={{ "--d": 2 }} className="ok">✔ postgres ready</span>
        <span style={{ "--d": 3 }} className="ok">✔ react    built and served</span>
        <span style={{ "--d": 4 }}>GET /api/workouts 200 OK 42ms</span>
        <span style={{ "--d": 5 }} className="caret">$ </span>
      </pre>
    </div>
  );
}

function Hero() {
  const goTo = (hash) => (event) => {
    event.preventDefault();
    window.location.hash = hash;
  };

  return (
    <section className="hero forge-hero">
      <div className="hero-in forge-hero-in">
        <div className="hero-copy forge-copy">
          <p className="hero-badge"><i /> PYTHON FULL STACK DEVELOPER <span>· BENGALURU, INDIA</span></p>
          <p className="forge-kicker">BUILDING THE LOGIC<br />BEHIND THE INTERFACE.</p>
          <h1>Rahul<span className="hero-period">.</span><br /><em>S.</em></h1>
          <p className="hero-title">Python Full Stack Developer</p>
          <p className="hero-stack">PYTHON / FASTAPI / DJANGO / FLASK / REACT</p>
          <p className="hero-desc">
            I engineer end-to-end web applications — from clean Python APIs and relational data models
            to responsive interfaces and cloud deployments. Practical backend thinking, complete products.
          </p>
          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary" onClick={goTo("#projects")}>Explore my work <span>↗</span></a>
            <a href="#resumes" className="btn btn-ghost" onClick={goTo("#resumes")}>View resume</a>
          </div>
          <div className="forge-hero-foot">
            <span><b>01</b> BACKEND FIRST</span>
            <span><b>02</b> FULL STACK ALWAYS</span>
            <span><b>03</b> BUILT TO SHIP</span>
          </div>
        </div>

        <div className="hero-visual forge-visual">
          <div className="forge-orbit orbit-one" />
          <div className="forge-orbit orbit-two" />
          <div className="forge-core">
            <div className="forge-core-top">PYTHON ENGINE <span>● ONLINE</span></div>
            <div className="forge-python-mark">Py<span>.</span></div>
            <div className="forge-core-bottom">REQUEST → LOGIC → RESPONSE</div>
          </div>
          <div className="forge-float forge-fastapi"><small>01 / API LAYER</small><strong>FastAPI</strong><span>Async · REST · Pydantic</span></div>
          <div className="forge-float forge-django"><small>02 / APPLICATION</small><strong>Django</strong><span>Auth · ORM · DRF</span></div>
          <div className="forge-float forge-database"><small>03 / DATA LAYER</small><strong>PostgreSQL</strong><span>Relations · Queries</span></div>
          <div className="forge-float forge-react"><small>04 / INTERFACE</small><strong>React.js</strong><span>Components · UX</span></div>
          <div className="terminal forge-terminal">
            <div className="terminal-bar"><i /><i /><i /><span>api_server.py</span></div>
            <pre>
              <span className="code-muted"># starting application</span>
              <span><b>app</b> = FastAPI()</span>
              <span className="ok">@app.get(<em>"/api/work"</em>)</span>
              <span><b>async def</b> get_work():</span>
              <span>  <b>return</b> {"{ status: 'live' }"}</span>
              <span className="code-success">✓ server running · 200 OK</span>
              <span className="caret">$ <i /></span>
            </pre>
          </div>
          <div className="forge-coordinate">12°58' N<br />77°35' E</div>
          <div className="forge-visual-label">A SYSTEMS-MINDED<br />PYTHON DEVELOPER</div>
        </div>
      </div>
      <div className="hero-scroll"><span>SCROLL TO EXPLORE</span><i /></div>
    </section>
  );
}

/* ---------- ABOUT ---------- */

function About() {
  return (
    <section id="about" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">About me</p>
          <h2 className="title">
            One developer,
            <br />
            the whole stack.
          </h2>
        </Reveal>

        <div className="about-layout">
          <Reveal className="about-main">
            <p className="lead">
              Computer Science graduate (B.E. CSE 2026, 8.00 CGPA) who ships complete Python products, from the
              database schema to the live URL.
            </p>
            <p>
              My core work is Python: REST APIs with FastAPI, Django REST Framework and Flask, React.js frontends,
              PostgreSQL and MySQL, JWT authentication and Docker. I automate deployments with GitHub Actions CI/CD
              and host apps on Render and Vercel. I also have side experience in Java Spring Boot through BankSphere
              and ShopSphere.
            </p>
            <p>
              During my internship at MR. TechLab LLP (AppMind AI) I built and deployed three full-stack web apps with
              Flask, Firebase and Google Authentication, plus a companion Flutter Android APK, and integrated the Groq,
              Gemini and OpenRouter APIs into the backends. Earlier, two AI &amp; Data Science internship phases at
              Knowx Innovations gave me a base in Python, SQL, machine learning, OpenCV, Keras and TensorFlow.
            </p>
            <p>
              For my B.E. major project, Plant Disease Detection, I trained a CNN on a 1.5 GB Kaggle crop-leaf dataset,
              reaching 90% validation accuracy, with a Streamlit interface for live predictions and downloadable PDF
              reports.
            </p>
          </Reveal>

          <Reveal className="about-stats">
            {[
              ["8", "Live deployed applications"],
              ["3", "Backend frameworks: FastAPI, Django, Flask"],
              ["3", "Internship experiences"],
              ["90%", "CNN validation accuracy"],
            ].map(([value, label]) => (
              <div key={label} className="stat-card tilt">
                <strong>{value}</strong>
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
    title: "Backend & APIs",
    description: "Async and relational Python backends with secure API design.",
    items: ["Python", "FastAPI", "Django REST Framework", "Flask", "REST APIs", "Async Programming", "Streamlit", "Pytest", "Postman"],
  },
  {
    title: "Frontend & runtime",
    description: "Responsive interfaces that talk to those APIs.",
    items: ["React.js", "JavaScript (ES6+)", "Node.js", "HTML5", "CSS3", "Responsive Web Design", "Flutter"],
  },
  {
    title: "Databases & auth",
    description: "Normalized schemas, deep SQL and secure sign-in.",
    items: ["PostgreSQL", "MySQL", "Firebase (Firestore & Auth)", "Relational Schema Design", "Deep SQL Querying", "JWT Authentication", "Google OAuth"],
  },
  {
    title: "DevOps & cloud",
    description: "Containerised builds and automated deployments.",
    items: ["Docker", "Git", "GitHub Actions (CI/CD)", "Render", "Vercel"],
  },
  {
    title: "LLM & machine learning",
    description: "LLM integrations plus deep learning and data tooling.",
    items: ["Gemini API", "Groq API", "OpenRouter API", "LangChain", "RAG", "Prompt Engineering", "TensorFlow", "Keras", "CNN", "OpenCV", "Scikit-learn", "Pandas", "NumPy", "Power BI", "Tableau"],
  },
  {
    title: "Java (additional)",
    description: "Spring Boot services from my full-stack projects.",
    items: ["Core & Advanced Java", "Spring Boot", "Spring Security", "Spring Data JPA", "JDBC", "RBAC", "Maven", "JUnit", "OOP & DSA"],
  },
];

function Skills() {
  return (
    <section id="skills" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Technical skills</p>
          <h2 className="title">
            Tools I use to
            <br />
            ship software.
          </h2>
        </Reveal>

        <div className="skill-grid">
          {SKILL_GROUPS.map((group) => (
            <Reveal key={group.title} className="skill-card tilt">
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <div className="pills">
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
          <h2 className="title">
            Where I learned
            <br />
            to build.
          </h2>
        </Reveal>

        <div className="exp-list">
          {EXPERIENCES.map((experience) => (
            <Reveal key={`${experience.company}-${experience.date}`} className="exp-card">
              <div className="exp-top">
                <div>
                  <span className="exp-type">{experience.type}</span>
                  <h3>{experience.role}</h3>
                  <p className="exp-company">{experience.company}</p>
                </div>
                <span className="exp-date">{experience.date}</span>
              </div>

              <div className="exp-body">
                <p className="exp-summary">{experience.summary}</p>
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

/* ---------- PROJECTS (same data as before; Python first, then AI/ML, then Java) ---------- */

const PROJECTS = [
  {
    id: "gymsync",
    category: "python",
    label: "Python full-stack application",
    title: "GymSync",
    image: GYMSYNC_IMAGE,
    tech: ["Python", "FastAPI", "JavaScript", "React + Vite", "PostgreSQL", "Docker", "JWT Authentication", "GitHub Actions", "Postman", "Pytest"],
    backendNote:
      "Containerised gym tracking application with an asynchronous FastAPI backend, PostgreSQL and a React.js frontend, deployed to Vercel and Render through a GitHub Actions CI/CD pipeline.",
    liveLinks: [{ label: "Live Demo", url: "https://gymsync-app.onrender.com" }],
  },
  {
    id: "resumeiq",
    category: "python",
    label: "Python full-stack application",
    title: "ResumeIQ",
    image: RESUMEIQ_IMAGE,
    tech: ["Python", "Django", "Django REST Framework", "React.js", "MySQL", "JWT Authentication", "Gemini API", "Postman", "Docker"],
    backendNote:
      "AI resume analyzer that parses PDF resumes and scores them against job descriptions, built on a JWT-secured Django REST Framework backend with a React.js frontend.",
    liveLinks: [{ label: "Live Demo", url: "https://resumeiq-wxje.onrender.com/app" }],
  },
  {
    id: "digitalanalyticsdashboard",
    category: "python",
    label: "Python full-stack application",
    title: "Digital Analytics Dashboard",
    image: DIGITALANALYTICS_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Postman", "Docker", "Pytest", "JWT Authentication"],
    backendNote:
      "Users upload CSV files that an automated pipeline cleans and turns into interactive charts, with an AI chatbot that answers questions about the uploaded data.",
    liveLinks: [{ label: "Live Demo", url: "https://digital-dashboard1.onrender.com" }],
  },
  {
    id: "aiexamcompanion",
    category: "ai-ml",
    label: "AI / ML application",
    title: "AI Exam Companion",
    image: AIEXAM_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Groq API", "OpenRouter API", "Docker"],
    backendNote:
      "AI exam preparation chatbot with 10-stage mock tests and a real-time performance dashboard, built on a Flask backend with Firebase and Google authentication.",
    liveLinks: [{ label: "Live Demo", url: "https://ai-exam-companion-ghzc.onrender.com" }],
  },
  {
    id: "lifedecisionassistant",
    category: "ai-ml",
    label: "AI / ML application",
    title: "Life Decision Assistant",
    image: LIFEDECISION_IMAGE,
    tech: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Firebase", "Google Authentication", "Gemini API", "Groq API", "OpenRouter API", "Flutter", "Docker"],
    backendNote:
      "Multi-LLM decision-support platform with a companion Flutter Android app, routing across the Groq, Gemini and OpenRouter APIs for comparisons, goal planning and risk scoring.",
    liveLinks: [{ label: "Live Demo", url: "https://life-decision-assistant-63pu.onrender.com" }],
  },
  {
    id: "plantdiseasedetection",
    category: "ai-ml",
    label: "AI / ML application",
    title: "Plant Disease Detection",
    image: PLANTDISEASE_IMAGE,
    tech: ["Python", "TensorFlow", "Keras", "CNN", "Streamlit", "Machine Learning", "Kaggle Dataset"],
    backendNote:
      "CNN-based plant leaf disease classifier trained on a 1.5 GB Kaggle dataset, reaching 90% validation accuracy, with a Streamlit interface for live predictions and PDF reports.",
    liveLinks: [{ label: "Live Demo", url: "https://plant-disease-detection-hknuvzcullqcrg7mzcrtyv.streamlit.app/" }],
  },
  {
    id: "banksphere",
    category: "java",
    label: "Java full-stack application",
    title: "BankSphere",
    image: BANKSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "React.js", "PostgreSQL", "REST APIs", "JWT Authentication", "RBAC", "Maven", "Docker", "Postman", "JUnit"],
    backendNote:
      "Online banking system built in Java/Spring Boot with JWT authentication, role-based access (user and admin), account and transaction management, and a React.js frontend served from the same Dockerized service.",
    liveLinks: [{ label: "Live Demo", url: "https://online-banking-system-17od.onrender.com" }],
  },
  {
    id: "shopsphere",
    category: "java",
    label: "Java full-stack application",
    title: "ShopSphere",
    image: SHOPSPHERE_IMAGE,
    tech: ["Java", "Spring Boot", "Spring Data JPA", "React.js", "MySQL", "REST APIs", "RBAC", "JWT Authentication", "Maven", "Docker", "Postman", "JUnit"],
    backendNote:
      "Full-featured e-commerce platform built in Java/Spring Boot with product catalogs, cart and order workflows, role-based access control and a React.js storefront.",
    liveLinks: [{ label: "Live Demo", url: "https://shopsphere-c109.onrender.com" }],
  },
];

const filterProjects = (projects, role) => (role === "all" ? projects : projects.filter((p) => p.category === role));
const openProject = (projectId) => {
  window.location.hash = `#${projectId}`;
};

function getInitialRole() {
  const fromHash = getHashRoute();
  if (isRoleHash(fromHash)) return fromHash;
  try {
    const stored = window.sessionStorage.getItem("activeRole");
    if (stored && isRoleHash(stored)) return stored;
  } catch {
    /* sessionStorage unavailable */
  }
  return "all";
}

function Projects() {
  const [activeRole, setActiveRole] = useState(getInitialRole);

  useEffect(() => {
    const syncFromHash = () => {
      const route = getHashRoute();
      if (isRoleHash(route)) setActiveRole(route);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const selectRole = (roleId) => {
    setActiveRole(roleId);
    try {
      window.sessionStorage.setItem("activeRole", roleId);
    } catch {
      /* ignore */
    }
    window.history.replaceState(null, "", roleId === "all" ? "#projects" : `#${roleId}`);
  };

  const visibleProjects = filterProjects(PROJECTS, activeRole);
  const countLabel = String(visibleProjects.length).padStart(2, "0");

  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Projects</p>
          <h2 className="title">
            Things I've built
            <br />
            and shipped.
          </h2>
          <p className="sec-intro">
            Eight deployed applications led by Python full-stack work, plus AI/ML projects with CNNs and multi-LLM
            integrations and two Java/Spring Boot systems, covering REST APIs, relational databases, authentication
            and Dockerized deployments, end to end.
          </p>
        </Reveal>

        <div className="tabs" role="tablist" aria-label="Filter projects by role">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === activeRole}
              className={`tab ${tab.id === activeRole ? "active" : ""}`}
              onClick={() => selectRole(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="projects-list">
          {visibleProjects.map((project, projectIndex) => {
            const number = String(projectIndex + 1).padStart(2, "0");
            const hasPage = hasRoute(project.id);

            const visual = (
              <>
                {project.image ? (
                  <img src={project.image} alt={project.title} />
                ) : (
                  <div className="project-placeholder">
                    <span>{project.title}</span>
                    <p>Live demo available</p>
                  </div>
                )}
                <div className="project-shade" />
                <div className="project-image-top">
                  <span>{project.label}</span>
                  <span>
                    {number} / {countLabel}
                  </span>
                </div>
                {hasPage && (
                  <div className="project-view">
                    <strong>↗</strong>
                    View project
                  </div>
                )}
              </>
            );

            return (
              <Reveal key={project.id} className="project-card tilt">
                {hasPage ? (
                  <div
                    role="button"
                    tabIndex={0}
                    className="project-visual"
                    onClick={() => openProject(project.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openProject(project.id);
                      }
                    }}
                    aria-label={`View ${project.title}`}
                  >
                    {visual}
                  </div>
                ) : (
                  <div className="project-visual" style={{ cursor: "default" }}>
                    {visual}
                  </div>
                )}

                <div className="project-info">
                  <div className="project-title-line">
                    <h3>{project.title}</h3>
                    <span>{number}</span>
                  </div>

                  <div className="pills">
                    {project.tech.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>

                  {project.liveLinks?.length > 0 && (
                    <div className="project-live">
                      <span className="live-dot">Live</span>
                      {project.liveLinks.map((link) => (
                        <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label} ↗
                        </a>
                      ))}
                    </div>
                  )}

                  {project.backendNote && <p className="project-note">{project.backendNote}</p>}

                  {hasPage && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openProject(project.id)}>
                      Open project ↗
                    </button>
                  )}
                </div>
              </Reveal>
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
    <section id="education" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Education</p>
          <h2 className="title">
            Where it
            <br />
            started.
          </h2>
        </Reveal>

        <Reveal className="edu-card tilt">
          <div className="edu-year">2026</div>
          <div>
            <small>B.E. in Computer Science &amp; Engineering</small>
            <h3>ACS College of Engineering, Bengaluru</h3>
            <p>
              Bachelor of Engineering in Computer Science &amp; Engineering (2023 – 2026). Preceded by a Diploma in
              Computer Science at PVP Polytechnic, Bengaluru (2020 – 2023), completed with First Class with
              Distinction.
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
  {
    title: "Python Full Stack Software Development",
    issuer: "Qspiders Training Institute",
    description: "Structured training in full-stack Python development — from backend APIs to frontend integration.",
  },
  {
    title: "Python Programming & Cloud Computing Fundamentals",
    issuer: "Infosys Springboard (2025)",
    description: "Core Python scripting, object-oriented principles and cloud deployment models.",
  },
  {
    title: "Green Skills & Artificial Intelligence",
    issuer: "Skills4Future Program — Edunet Foundation, AICTE & Shell India (2026)",
    description: "Program covering Green Skills and Artificial Intelligence, with hands-on training in Python, Power BI, Tableau and Data Cleaning.",
  },
  {
    title: "AI & Data Science Internship Certificates",
    issuer: "Knowx Innovations (P) Ltd.",
    description: "Two internship certificates covering Python, SQL, machine learning, OpenCV, Keras, TensorFlow and deep learning.",
  },
];

const INTERNSHIP_CERTIFICATES = [
  { title: "AI Internship", subtitle: "MR. TechLab LLP (AppMind AI) · Jan 2026 – May 2026", image: "/certificates/appmind-ai-internship.jpg" },
  { title: "AI & Data Science Internship — Software Dev Project", subtitle: "Knowx Innovations (P) Ltd. · Mar 2023 – Jun 2023", image: "/certificates/knowx-software-dev-internship.jpg" },
  { title: "AI & Data Science Internship — Training", subtitle: "Knowx Innovations (P) Ltd. · Oct 2022 – Jan 2023", image: "/certificates/knowx-training-internship.jpg" },
  { title: "Green Skills & Generative AI Training", subtitle: "Skills4Future — Edunet Foundation, AICTE & Shell India Markets Pvt. Ltd.", image: "/certificates/skills4future-genai.jpg" },
];

function Certifications() {
  // Certificates whose image file is missing are skipped.
  const [failed, setFailed] = useState([]);

  useEffect(() => {
    let cancelled = false;
    INTERNSHIP_CERTIFICATES.forEach((cert) => {
      const probe = new Image();
      probe.onerror = () => {
        if (cancelled) return;
        setFailed((previous) => (previous.includes(cert.image) ? previous : [...previous, cert.image]));
      };
      probe.src = cert.image;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableCertificates = useMemo(() => INTERNSHIP_CERTIFICATES.filter((cert) => !failed.includes(cert.image)), [failed]);

  return (
    <section id="certifications" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Certifications</p>
          <h2 className="title">
            Proof of continuous
            <br />
            learning.
          </h2>
        </Reveal>

        <div className="cert-grid">
          {CERTIFICATIONS.map((cert, index) => (
            <Reveal key={cert.title} className="cert-card tilt">
              <div className="cert-number">0{index + 1}</div>
              <div>
                <h3>{cert.title}</h3>
                <strong>{cert.issuer}</strong>
                <p>{cert.description}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {availableCertificates.length > 0 && (
          <>
            <Reveal className="book-heading">
              <h3>Flip through my certificates</h3>
              <p>My internship certificates and Skills4Future training certificate — click the arrows to turn the page.</p>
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

/* ---------- CERTIFICATE BOOK ---------- */

const FLIP_DURATION_MS = 620;

function CertificateBook({ certificates }) {
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(null); // { dir, to } while animating
  const flipTimeoutRef = useRef(null);

  useEffect(() => {
    certificates.forEach((cert) => {
      const preload = new Image();
      preload.src = cert.image;
    });
  }, [certificates]);

  useEffect(() => () => flipTimeoutRef.current && clearTimeout(flipTimeoutRef.current), []);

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
    <div className="book-wrap">
      <div className="book">
        <button type="button" className="book-arrow" onClick={() => goToIndex(safeIndex - 1)} disabled={safeIndex === 0 || Boolean(flip)} aria-label="Previous certificate">
          ‹
        </button>

        <div className="book-frame">
          {incoming && (
            <div className="book-page book-page-under">
              <CertificatePage cert={incoming} />
            </div>
          )}
          <div className={`book-page book-page-top ${flip?.dir === "next" ? "flip-next" : ""} ${flip?.dir === "prev" ? "flip-prev" : ""}`}>
            <CertificatePage cert={current} />
          </div>
        </div>

        <button type="button" className="book-arrow" onClick={() => goToIndex(safeIndex + 1)} disabled={safeIndex === certificates.length - 1 || Boolean(flip)} aria-label="Next certificate">
          ›
        </button>
      </div>

      <div className="book-footer">
        <div className="book-dots" role="tablist" aria-label="Certificate pages">
          {certificates.map((cert, dotIndex) => (
            <button
              key={cert.title}
              type="button"
              role="tab"
              aria-selected={dotIndex === safeIndex}
              className={dotIndex === safeIndex ? "active" : ""}
              onClick={() => goToIndex(dotIndex)}
              aria-label={`Go to certificate ${dotIndex + 1}`}
            />
          ))}
        </div>
        <p>
          Page {safeIndex + 1} of {certificates.length}
        </p>
      </div>
    </div>
  );
}

function CertificatePage({ cert }) {
  return (
    <div className="book-inner">
      <div className="book-image">
        <img src={cert.image} alt={cert.title} />
      </div>
      <div className="book-caption">
        <h4>{cert.title}</h4>
        <p>{cert.subtitle}</p>
      </div>
    </div>
  );
}

/* ---------- RESUMES (PDFs in public/resumes/ with exactly these names) ---------- */

const RESUMES = [
  {
    id: "python",
    tab: "Python Full Stack",
    role: "Python Full Stack Developer",
    headline: "FastAPI, Django REST, Flask and React.js",
    file: "/resumes/Rahul_S_Resume.pdf",
    summary: "End-to-end web applications from relational database design to cloud deployment, with JWT authentication, Docker, GitHub Actions CI/CD and LLM API integration.",
    focus: ["FastAPI", "Django REST Framework", "Flask", "React.js", "Node.js", "PostgreSQL", "MySQL", "Docker", "CI/CD"],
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
  const [showPreview, setShowPreview] = useState(false);
  const active = RESUMES.find((resume) => resume.id === activeId) ?? RESUMES[0];

  return (
    <section id="resumes" className="sec">
      <div className="wrap">
        <Reveal>
          <p className="tag">Resumes</p>
          <h2 className="title">
            The right resume
            <br />
            for the right role.
          </h2>
          <p className="sec-intro">Choose a role to see what that resume focuses on, then preview it or download the PDF.</p>
        </Reveal>

        <Reveal className="resume-panel">
          <div className="tabs tabs-flush" role="tablist" aria-label="Resume roles">
            {RESUMES.map((resume) => (
              <button
                key={resume.id}
                type="button"
                role="tab"
                aria-selected={resume.id === active.id}
                className={`tab ${resume.id === active.id ? "active" : ""}`}
                onClick={() => {
                  setActiveId(resume.id);
                  setShowPreview(false);
                }}
              >
                {resume.tab}
              </button>
            ))}
          </div>

          <div className="resume-body" role="tabpanel">
            <h3>{active.role}</h3>
            <p className="resume-headline">{active.headline}</p>
            <p className="resume-summary">{active.summary}</p>

            <div className="resume-block">
              <strong>Key skills</strong>
              <div className="pills">
                {active.focus.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="resume-block">
              <strong>Featured projects</strong>
              <ul>
                {active.projects.map((project) => (
                  <li key={project}>{project}</li>
                ))}
              </ul>
            </div>

            <div className="resume-block">
              <strong>Best for</strong>
              <p>{active.target}</p>
            </div>

            <div className="resume-actions">
              <a href={active.file} download className="btn btn-primary">
                Download PDF ↓
              </a>
              <button type="button" className="btn btn-ghost" onClick={() => setShowPreview((v) => !v)} aria-expanded={showPreview}>
                {showPreview ? "Hide preview" : "Preview resume"}
              </button>
              <a href={active.file} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Open in new tab ↗
              </a>
            </div>
          </div>

          {showPreview && (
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
    <section id="contact" className="sec contact">
      <div className="wrap">
        <Reveal>
          <p className="tag">Contact</p>
          <h2 className="mega">
            Let's build
            <br />
            something together.
          </h2>
          <p className="sec-intro">
            Open to Python Full Stack Developer roles, with AI/ML and Java experience as added strengths. Whether it's
            a quick question or a project idea, my inbox is open.
          </p>

          <a href="mailto:srinivasrahul838@gmail.com" className="contact-email">
            srinivasrahul838@gmail.com ↗
          </a>

          <div className="contact-meta">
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
      <div>Rahul S</div>
      <p>Built with React.js</p>
      <span>© 2026 Rahul S. All rights reserved.</span>
    </footer>
  );
}
