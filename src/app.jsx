import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Github,
  Gamepad2,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Maximize2,
  Minus,
  Minimize2,
  Moon,
  Plus,
  Send,
  Sun,
  X,
} from 'lucide-react';
import projects from './data/projects.json';
import brands from './data/brands.json';
import { localizeProject, siteContent } from './data/site-content.js';
import { createProjectFilter } from './project-search.js';
import './styles.css';

const ease = [0.22, 1, 0.36, 1];
const featuredProjectTitles = [
  'Laundry QU — Portal Pelanggan',
  'Canon-iPad Booth',
  'Laundry QU POS & Alur Operasional',
];
const excludedProjectTitles = [
  'Sistem Informasi Manajemen Markaz Yatim',
  'Wawancellcomp Enterprise POS & Inventory',
  'Portal Operasional & Evaluasi Lintas Divisi',
  'RESTful API Gateway & Authentication Service',
  'Sistem Akademik & Arsip Digital',
  'Dashboard Monitoring Program & KPI',
];
const portfolioProjects = projects.filter(({ title }) =>
  !excludedProjectTitles.includes(title),
);

function createFullStackCodeSamples(text) {
  return [
    {
      id: 'react',
      tab: text.reactTab,
      file: 'OrdersDashboard.jsx',
      layer: text.frontendLayer,
      code: [
        "import { useOrders } from './orders';",
        "import { DashboardShell } from './layout';",
        '',
        'export function OrdersDashboard() {',
        '  const { data, isLoading } = useOrders();',
        '',
        '  return (',
        '    <DashboardShell>',
        '      <OrderMetrics summary={data?.summary} />',
        '      <OrderTable rows={data?.orders} loading={isLoading} />',
        '    </DashboardShell>',
        '  );',
        '}',
      ].join('\n'),
    },
    {
      id: 'api',
      tab: text.apiTab,
      file: 'orders.route.js',
      layer: text.backendLayer,
      code: [
        "router.get('/orders', requireAuth, async (req, res, next) => {",
        '  try {',
        '    const orders = await orderService.list(req.user.id);',
        '    res.json({ data: orders });',
        '  } catch (error) {',
        '    next(error);',
        '  }',
        '});',
      ].join('\n'),
    },
    {
      id: 'database',
      tab: text.databaseTab,
      file: 'schema.sql',
      layer: text.dataLayer,
      code: [
        'CREATE TABLE orders (',
        '  id BIGINT PRIMARY KEY AUTO_INCREMENT,',
        '  customer_id BIGINT NOT NULL,',
        '  status VARCHAR(24) NOT NULL,',
        '  total DECIMAL(12, 2) NOT NULL,',
        '  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ');',
        '',
        'CREATE INDEX idx_orders_status_created',
        '  ON orders (status, created_at);',
      ].join('\n'),
    },
  ];
}

function Reveal({ children, className = '', delay = 0, as = 'div', enabled = true }) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={enabled ? { opacity: 0, y: 30 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: enabled ? 0.72 : 0, delay, ease }}
    >
      {children}
    </Component>
  );
}

function SectionHeading({ index, eyebrow, children, note }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span>{index}</span> / {eyebrow}</p>
        <h2 className="display section-title">{children}</h2>
      </div>
      {note && <p className="section-note">{note}</p>}
    </div>
  );
}

function ProfilePortrait({ text }) {
  return (
    <div className="portrait-art">
      <div className="portrait-halo" />
      <img
        src="./Asset/img/sulistiawan.webp"
        alt={text.aria.portrait}
      />
      <span className="portrait-caption"><span /> SULISTIAWAN · KAB. ASAHAN</span>
    </div>
  );
}

function ProjectCard({ project, index, onOpen, text, featured = false }) {
  return (
    <motion.article
      className={`project-card${featured ? ' project-featured' : ''}`}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, delay: Math.min(index % 4, 3) * 0.04, ease }}
    >
      <button className="project-card-button" onClick={() => onOpen(project)} aria-label={text.viewProject(project.title)}>
        <div className="project-art">
          <img className="project-preview-image" src={project.image} alt="" loading="lazy" decoding="async" />
          <span className="project-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="project-open"><ArrowUpRight size={17} /></span>
        </div>
        <div className="project-meta"><span>{project.category}</span><span>{project.year || 'LIVE'}</span></div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="project-footer">
          <span>{project.features.slice(0, 2).join(' · ')}</span>
          <span className="text-link">{text.caseStudy} <ArrowUpRight size={13} /></span>
        </div>
      </button>
    </motion.article>
  );
}

function WebsiteBuildDemo({ motionEnabled, text }) {
  const [characterCount, setCharacterCount] = useState(0);
  const [run, setRun] = useState(0);
  const [activeFileId, setActiveFileId] = useState('react');
  const [previewShare, setPreviewShare] = useState(50);
  const demoRef = useRef(null);
  const isResizing = useRef(false);
  const codeSamples = createFullStackCodeSamples(text);
  const activeBuildFile = codeSamples.find(({ id }) => id === activeFileId) || codeSamples[0];
  const codeLines = activeBuildFile.code.split('\n');
  const resizeFromPointer = (clientX) => {
    const bounds = demoRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const separatorWidth = 42;
    const usableWidth = bounds.width - separatorWidth;
    const nextShare = ((clientX - bounds.left - separatorWidth / 2) / usableWidth) * 100;
    setPreviewShare(Math.min(70, Math.max(30, Math.round(nextShare))));
  };
  const handleResizeKeyDown = (event) => {
    let adjustment = 0;
    if (event.key === 'ArrowLeft') adjustment = -2;
    else if (event.key === 'ArrowRight') adjustment = 2;
    else if (event.key === 'Home') adjustment = 30 - previewShare;
    else if (event.key === 'End') adjustment = 70 - previewShare;
    else return;

    event.preventDefault();
    setPreviewShare((share) => Math.min(70, Math.max(30, share + adjustment)));
  };

  useEffect(() => {
    if (!motionEnabled) {
      setCharacterCount(activeBuildFile.code.length);
      return undefined;
    }

    let index = 0;
    let timeoutId;
    const typeNextCharacter = () => {
      if (index >= activeBuildFile.code.length) {
        index = 0;
        setCharacterCount(0);
        timeoutId = window.setTimeout(typeNextCharacter, 650);
        return;
      }

      index += 1;
      setCharacterCount(index);
      timeoutId = window.setTimeout(
        typeNextCharacter,
        index === activeBuildFile.code.length ? 1400 : 24,
      );
    };

    timeoutId = window.setTimeout(typeNextCharacter, 450);
    return () => window.clearTimeout(timeoutId);
  }, [activeBuildFile.code, motionEnabled, run]);

  return (
    <div
      ref={demoRef}
      className="website-build-demo"
      style={{
        '--preview-share': `${previewShare}fr`,
        '--code-share': `${100 - previewShare}fr`,
      }}
    >
      <div id="build-preview" className="website-build-preview" aria-label={text.preview}>
        <div className="build-preview-label">
          <span>{text.preview}</span>
          <div className="build-preview-badges">
            <span>{text.sampleData}</span>
            <i>{text.livePreview}</i>
          </div>
        </div>
        <div className="build-browser">
          <div className="build-browser-bar"><span /><span /><span /><div>{text.previewAddress}</div></div>
          <div className="build-dashboard">
            <aside className="build-dashboard-sidebar">
              <div className="build-dashboard-brand"><span>W.</span><strong>Wawancellcomp</strong></div>
              <p className="build-dashboard-label">{text.buildBrand}</p>
              <nav className="build-dashboard-nav" aria-label={text.dashboardNavigation}>
                {text.dashboardNavigationItems.map((item, index) => (
                  <span className={index === 0 ? 'active' : ''} key={item}>
                    <i>{String(index + 1).padStart(2, '0')}</i>{item}
                  </span>
                ))}
              </nav>
              <div className="build-sidebar-status">
                <i />
                <span><strong>{text.apiOnline}</strong><small>Node.js · REST</small></span>
              </div>
            </aside>
            <div className="build-dashboard-main">
              <header className="build-dashboard-heading">
                <div>
                  <p>{text.buildEyebrow}</p>
                  <h3>{text.buildTitle}</h3>
                  <span>{text.buildSummary}</span>
                </div>
                <div className="build-dashboard-user"><span>SW</span><i>{text.workspace}</i></div>
              </header>
              <div className="build-stack-flow" aria-label={text.stackFlow}>
                <div><i>01</i><strong>React</strong><small>{text.frontendLayer}</small></div>
                <ArrowRight size={14} />
                <div><i>02</i><strong>Node.js</strong><small>{text.backendLayer}</small></div>
                <ArrowRight size={14} />
                <div><i>03</i><strong>MySQL</strong><small>{text.dataLayer}</small></div>
              </div>
              <div className="build-metric-grid">
                {text.buildMetrics.map((metric) => (
                  <article className="build-metric-card" key={metric.label}>
                    <span>{metric.label}</span>
                    <strong>{metric.value}</strong>
                    <small>{metric.detail}</small>
                    <i className="build-metric-spark" aria-hidden="true"><b /><b /><b /><b /><b /></i>
                  </article>
                ))}
              </div>
              <div className="build-dashboard-lower">
                <section className="build-orders-panel">
                  <header><div><h4>{text.recentOrders}</h4><p>{text.ordersFromApi}</p></div><span>GET /api/orders</span></header>
                  <div className="build-orders-table-wrap">
                    <table className="build-orders-table">
                      <thead><tr><th>{text.orderColumn}</th><th>{text.customerColumn}</th><th>{text.statusColumn}</th><th>{text.totalColumn}</th></tr></thead>
                      <tbody>
                        {text.buildOrders.map((order) => (
                          <tr key={order.id}>
                            <td><strong>{order.id}</strong></td>
                            <td><span>{order.customer}</span><small>{order.service}</small></td>
                            <td><i className={`build-order-status ${order.statusClass}`}>{order.status}</i></td>
                            <td>{order.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                <aside className="build-health-panel">
                  <h4>{text.systemHealth}</h4>
                  <p>{text.servicesAndAccess}</p>
                  <div><i /><span><strong>REST API</strong><small>Node.js · /api/orders</small></span><b>200</b></div>
                  <div><i /><span><strong>MySQL</strong><small>{text.databaseConnection}</small></span><b>OK</b></div>
                  <footer><span>{text.authLayer}</span><strong>JWT · RBAC</strong></footer>
                </aside>
              </div>
            </div>
          </div>
        </div>
        <p className="build-preview-caption">{text.previewCaption}</p>
      </div>
      <div
        className="build-drag-handle"
        role="separator"
        aria-label={text.resizePanels}
        aria-orientation="vertical"
        aria-controls="build-preview build-code"
        aria-valuemin={30}
        aria-valuemax={70}
        aria-valuenow={previewShare}
        tabIndex={0}
        onKeyDown={handleResizeKeyDown}
        onPointerDown={(event) => {
          event.preventDefault();
          isResizing.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          resizeFromPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (isResizing.current) resizeFromPointer(event.clientX);
        }}
        onPointerUp={() => { isResizing.current = false; }}
        onLostPointerCapture={() => { isResizing.current = false; }}
      >
        <span>
          <span className="build-drag-arrows" aria-hidden="true"><ArrowLeft size={12} /><ArrowRight size={12} /></span>
          <i aria-hidden="true" />
          <em className="sr-only">{text.resizePanels}</em>
        </span>
      </div>
      <div id="build-code" className="website-build-code" aria-label={text.codeSamples}>
        <div className="build-code-toolbar">
          <div className="build-code-tabs" role="tablist" aria-label={text.codeSamples}>
            {codeSamples.map((sample) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeBuildFile.id === sample.id}
                className={activeBuildFile.id === sample.id ? 'active' : ''}
                key={sample.id}
                onClick={() => {
                  setActiveFileId(sample.id);
                  setCharacterCount(0);
                  setRun((value) => value + 1);
                }}
              >
                {sample.tab}
              </button>
            ))}
          </div>
          <button className="build-code-replay" type="button" onClick={() => { setCharacterCount(0); setRun((value) => value + 1); }}>
            {text.replay}
          </button>
        </div>
        <pre className="build-code-content" role="tabpanel" aria-label={`${text.codeSource}: ${activeBuildFile.file}`}><code>
          {codeLines.map((line, index) => {
            const lineStart = codeLines.slice(0, index).reduce((total, item) => total + item.length + 1, 0);
            const typedLine = activeBuildFile.code.slice(lineStart, Math.min(lineStart + line.length, characterCount));
            const isCurrentLine = characterCount >= lineStart && characterCount < lineStart + line.length + 1;
            return (
              <span className={`build-code-line${isCurrentLine ? ' is-typing' : ''}`} key={`${index}-${line}`}>
                <span className="build-line-number">{String(index + 1).padStart(2, '0')}</span>
                <span>{typedLine || '\u00a0'}</span>
                {isCurrentLine && <i className="build-code-caret" />}
              </span>
            );
          })}
        </code></pre>
        <div className="build-code-status"><span><i /> {motionEnabled && characterCount < activeBuildFile.code.length ? text.writingCode : text.codeComplete}<em>{activeBuildFile.layer}</em></span><span>{Math.min(100, Math.round((characterCount / activeBuildFile.code.length) * 100))}%</span></div>
      </div>
    </div>
  );
}

function ProjectDialog({ project, onClose, text }) {
  useEffect(() => {
    if (!project) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.classList.remove('modal-open');
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
        >
          <motion.section
            className="project-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          >
            <button className="dialog-close icon-button" onClick={onClose} aria-label={text.closeDetails}><X size={19} /></button>
            <div className="dialog-layout">
              <div className="dialog-visual"><img src={project.image} alt={project.alt} /></div>
              <div className="dialog-copy">
                <p className="eyebrow"><span>{project.category}</span> · {text.caseStudy}</p>
                <h2 className="display" id="dialog-title">{project.title}</h2>
                <p className="dialog-description">{project.description}</p>
                <p className="dialog-role"><span>{text.roleLabel}</span>{project.role}</p>
                <div className="dialog-stack">{project.features.map((item) => <span key={item}>{item}</span>)}</div>
                <div className="dialog-links">
                  {project.links.map((link) => (
                    <a className="button button-outline" href={link.url} target="_blank" rel="noreferrer" key={link.url}>
                      {link.label} <ArrowUpRight size={15} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <div className="case-study-grid">
              <article><span>{text.challenge}</span><p>{project.caseStudy.challenge}</p></article>
              <article><span>{text.approach}</span><p>{project.caseStudy.approach}</p></article>
              <article><span>{text.outcome}</span><p>{project.caseStudy.outcome}</p></article>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function App() {
  const prefersReducedMotion = useReducedMotion();
  const [language, setLanguage] = useState(
    () => window.localStorage.getItem('sulistiawan-language') === 'id' ? 'id' : 'en',
  );
  const text = siteContent[language];
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem('sulistiawan-theme') === 'light' ? 'light' : 'dark',
  );
  const [motionPreference, setMotionPreference] = useState(
    () => window.localStorage.getItem('sulistiawan-motion') !== 'off',
  );
  const motionEnabled = motionPreference && !prefersReducedMotion;
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [selectedProject, setSelectedProject] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFocused, setGameFocused] = useState(false);
  const [openExperience, setOpenExperience] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const heroRef = useRef(null);
  const gameFrameRef = useRef(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const progressSpring = useSpring(pageProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(heroProgress, [0, 1], [0, 110]);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0.35]);
  const localizedProjects = useMemo(
    () => portfolioProjects.map((project) => ({
      ...localizeProject(project, language),
      sourceTitle: project.title,
    })),
    [language],
  );
  const categoryLabels = {
    'Layanan Digital': language === 'en' ? 'Digital Service' : 'Layanan Digital',
    Kreatif: language === 'en' ? 'Creative' : 'Kreatif',
    Operasional: language === 'en' ? 'Operations' : 'Operasional',
    'Sistem Informasi': language === 'en' ? 'Information System' : 'Sistem Informasi',
  };
  const categories = [...new Set(portfolioProjects.map((project) => project.category))];
  const filterProjects = useMemo(
    () => createProjectFilter(localizedProjects),
    [localizedProjects],
  );
  const filteredProjects = useMemo(
    () => filterProjects(activeFilter === 'Semua' ? 'Semua' : categoryLabels[activeFilter], query),
    [activeFilter, categoryLabels, filterProjects, query],
  );
  const showFeaturedProjects = activeFilter === 'Semua' && !query.trim();
  const featuredProjects = localizedProjects.filter(({ sourceTitle }) =>
    featuredProjectTitles.includes(sourceTitle),
  );
  const archiveProjects = showFeaturedProjects
    ? localizedProjects.filter(({ sourceTitle }) => !featuredProjectTitles.includes(sourceTitle))
    : filteredProjects;

  useEffect(() => {
    window.localStorage.setItem('sulistiawan-motion', motionPreference ? 'on' : 'off');
    document.documentElement.dataset.motion = motionEnabled ? 'on' : 'off';
  }, [motionEnabled, motionPreference]);

  useEffect(() => {
    window.localStorage.setItem('sulistiawan-theme', theme);
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'light' ? '#f6f2e9' : '#14120f',
    );
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('sulistiawan-language', language);
    document.documentElement.lang = language;
    document.title = language === 'en'
      ? 'SULISTIAWAN® — Full Stack Developer & Operations Manager'
      : 'SULISTIAWAN® — Full Stack Developer & Manajer Operasional';
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    const description = language === 'en'
      ? 'Portfolio of Sulistiawan, S.Kom. — Full Stack Developer, Virtual Assistant, and Operations Manager from Asahan, North Sumatra.'
      : 'Portfolio Sulistiawan, S.Kom. — Full Stack Developer, Virtual Assistant, dan Manajer Operasional dari Kabupaten Asahan, Sumatera Utara.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  }, [language]);

  useEffect(() => {
    if (!gameFocused) return undefined;

    const previousOverflow = document.body.style.overflow;
    const exitOnEscape = (event) => {
      if (event.key === 'Escape') setGameFocused(false);
    };
    document.body.classList.add('game-focus-mode');
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', exitOnEscape);

    return () => {
      document.body.classList.remove('game-focus-mode');
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', exitOnEscape);
    };
  }, [gameFocused]);

  useEffect(() => {
    if (!gameFocused) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      gameFrameRef.current?.focus();
      gameFrameRef.current?.contentWindow?.postMessage(
        { type: 'pixel-ninja:focus' },
        window.location.origin,
      );
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [gameFocused]);

  useEffect(() => {
    const requestGameFocus = (event) => {
      if (event.origin !== window.location.origin ||
          event.source !== gameFrameRef.current?.contentWindow) return;
      if (event.data?.type === 'pixel-ninja:request-focus') setGameFocused(true);
      if (event.data?.type === 'pixel-ninja:exit-focus') setGameFocused(false);
    };

    window.addEventListener('message', requestGameFocus);
    return () => window.removeEventListener('message', requestGameFocus);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'work', 'game', 'recognition', 'architecture', 'about', 'journey', 'contact'];
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort(
          (first, second) => second.intersectionRatio - first.intersectionRatio,
        );
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: [0, 0.2, 0.5] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const navItems = [
    ['work', text.nav.work],
    ['game', text.nav.game],
    ['about', text.nav.about],
    ['journey', text.nav.journey],
    ['contact', text.nav.contact],
  ];

  function selectFilter(category) {
    setActiveFilter(category);
    setVisibleCount(12);
  }

  return (
    <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'}>
      <motion.div className="reading-progress" style={{ scaleX: motionEnabled ? progressSpring : pageProgress }} />
      {gameFocused && <button className="game-focus-backdrop" type="button" aria-label={text.closeGame} onClick={() => setGameFocused(false)} />}
      <header className="site-header">
        <a className="wordmark" href="https://sulistiawan.web.id/" aria-label={text.aria.home}>SULISTIAWAN<span>®</span></a>
        <nav className={`desktop-nav${menuOpen ? ' is-open' : ''}`} aria-label={language === 'en' ? 'Main navigation' : 'Navigasi utama'}>
          {navItems.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={activeSection === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="language-toggle"
            type="button"
            onClick={() => {
              setLanguage((value) => value === 'en' ? 'id' : 'en');
              setSelectedProject(null);
            }}
            aria-label={text.languageLabel}
            aria-pressed={language === 'id'}
            data-language={language}
          >
            <span className={language === 'en' ? 'is-current' : ''}>EN</span>
            <i aria-hidden="true">/</i>
            <span className={language === 'id' ? 'is-current' : ''}>ID</span>
          </button>
          <button className="motion-toggle" onClick={() => setMotionPreference((value) => !value)} aria-label={`${text.motion} ${motionEnabled ? 'ON' : 'OFF'}`} aria-pressed={!motionEnabled}>
            <span className={`toggle-track${motionEnabled ? ' is-on' : ''}`}><i /></span>
            <span>{text.motion} {motionEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button
            className="theme-toggle icon-button"
            onClick={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? text.aria.themeLight : text.aria.themeDark}
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? text.aria.themeLight : text.aria.themeDark}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <a className="header-cta" href="#contact">{text.connect} <ArrowUpRight size={14} /></a>
          <button className="menu-toggle icon-button" onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? text.aria.closeMenu : text.aria.openMenu} aria-expanded={menuOpen}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="home" ref={heroRef}>
          <div className="hero-topline"><span>PORTFOLIO · 2026</span><span className="availability"><i /> {text.availability}</span></div>
          <motion.div className="hero-backdrop" style={motionEnabled ? { y: heroY, opacity: heroOpacity } : undefined} aria-hidden="true">PORTFOLIO</motion.div>
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">{text.role}</p>
              <p className="hero-greeting">{text.greeting}</p>
              <h1 className="display">Sulistiawan<span>.</span></h1>
              <p className="hero-role">{text.role}</p>
              <p className="hero-intro">{text.heroIntro}</p>
              <div className="hero-actions">
                <a className="button button-accent" href="#work">{text.exploreWork} <ArrowDownRight size={16} /></a>
                <a className="text-link cv-link" href="./Asset/documents/Sulistiawan-CV.pdf" download>{text.downloadCv} <Download size={14} /></a>
              </div>
            </div>
            <ProfilePortrait text={text} />
            <aside className="hero-stats" aria-label={text.aria.experience}>
              {['15+', '06', '10+'].map((value, index) => (
                <div key={value}><strong>{value}</strong><small>{text.stats[index]}</small></div>
              ))}
            </aside>
          </div>
          <div className="hero-bottom">
            <span><MapPin size={13} /> {text.location}</span>
            <span className="hero-bottom-note">{language === 'en'
              ? <>Clean code. <i>Solid operations.</i></>
              : <>Kode yang rapi. <i>Operasional yang solid.</i></>}</span>
            <a href="#work" aria-label={text.aria.scrollWork}><ArrowDown size={16} /></a>
          </div>
        </section>

        <section className="intro-band section-wrap">
          <Reveal enabled={motionEnabled} className="intro-band-inner">
            <span className="intro-mark">“</span>
            <p>{language === 'en'
              ? <>Connecting the right <em>technology</em> with <em>impactful leadership.</em></>
              : <>Menghubungkan <em>teknologi</em> yang tepat dengan <em>kepemimpinan yang berdampak.</em></>}</p>
            <span className="intro-signature">Sulistiawan, S.Kom.</span>
          </Reveal>
        </section>

        <section className="work-section section-wrap" id="work">
          <Reveal enabled={motionEnabled}>
            <SectionHeading index="01" eyebrow={text.selectedWork} note={text.selectedNote}>
                {language === 'en' ? <>Selected <span className="accent">work.</span></> : <>Karya <span className="accent">terpilih.</span></>}
              </SectionHeading>
            </Reveal>
          {showFeaturedProjects && <div className="featured-grid">
            {featuredProjects.map((project, index) => (
            <ProjectCard key={`featured-${project.sourceTitle}`} project={project} index={index} featured text={text} onOpen={setSelectedProject} />
            ))}
            </div>}

          <div className="archive-heading">
              <div><p className="eyebrow"><span>01.2</span> {text.projectArchive}</p><h3 className="display">{showFeaturedProjects ? text.exploreOther : text.searchResults}<span className="accent">.</span></h3></div>
              <span className="archive-count">{archiveProjects.length.toString().padStart(2, '0')} {text.works}</span>
          </div>
          <div className="archive-tools">
            <div className="filter-list" role="group" aria-label={text.filter}>
              {['Semua', ...categories].map((category) => (
                <button key={category} className={activeFilter === category ? 'filter-chip active' : 'filter-chip'} onClick={() => selectFilter(category)} aria-pressed={activeFilter === category}>
                  {category === 'Semua' ? (language === 'en' ? 'All' : 'Semua') : categoryLabels[category]}{activeFilter === category && <span className="filter-indicator" />}
                </button>
              ))}
            </div>
            <label className="search-field">
              <span className="sr-only">{text.search}</span>
              <input value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(12); }} placeholder={text.search} />
              <span aria-hidden="true">⌕</span>
            </label>
          </div>
          <motion.div className="archive-grid" layout>
            <AnimatePresence mode="popLayout">
              {archiveProjects.slice(0, visibleCount).map((project, index) => (
                <ProjectCard key={project.sourceTitle} project={project} index={index} text={text} onOpen={setSelectedProject} />
              ))}
            </AnimatePresence>
          </motion.div>
          {archiveProjects.length === 0 ? (
            <div className="empty-state"><p>{text.noResults}</p><button className="text-link" onClick={() => { setQuery(''); selectFilter('Semua'); }}>{text.clearFilter} <ArrowRight size={13} /></button></div>
          ) : archiveProjects.length > visibleCount ? (
            <button className="load-more" onClick={() => setVisibleCount((count) => count + 4)}>{text.loadMore} <Plus size={15} /></button>
          ) : (
            <p className="archive-end"><Check size={14} /> {text.allShown}</p>
          )}
        </section>

        <section className={`game-section section-wrap${gameFocused ? ' is-focused' : ''}`} id="game">
          <div className="game-heading">
            <div className="game-intro">
              <p className="eyebrow"><span>02</span> / {text.gameLabel}</p>
              <h2 className="display section-title">Pixel Ninja<span className="accent">{language === 'en' ? ': The Last Seal.' : ': Segel Terakhir.'}</span></h2>
              <p>{text.gameDescription}</p>
            </div>
          </div>
          {!gameStarted ? (
            <button className="game-cover-launch" type="button" onClick={() => setGameStarted(true)} aria-label={text.playGame}>
              <img src="./Asset/img/projects/pixel-ninja.webp" alt={text.gameCoverAlt} loading="lazy" decoding="async" />
              <span><Gamepad2 size={17} /> {text.playGame}</span>
            </button>
          ) : <div className="game-frame-shell">
            <div className="game-frame-toolbar">
              <span><i /> {text.gameInBrowser}</span>
              <div className="game-toolbar-actions">
                <button type="button" onClick={() => setGameFocused((focused) => !focused)}>
                  {gameFocused ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  {gameFocused ? text.returnPortfolio : text.focusMode}
                </button>
                <a href="./game.html" target="_blank" rel="noreferrer">{text.openGame} <ArrowUpRight size={13} /></a>
              </div>
            </div>
            <iframe
              ref={gameFrameRef}
              className="game-frame"
              src="./game.html?embed=portfolio"
              title={text.gameTitle}
              loading="lazy"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>}
          {gameStarted && <p className="game-controls"><Gamepad2 size={15} /> {text.gameControls}</p>}
        </section>

        <section className="brand-strip" aria-label={text.growingTogether}>
          <span className="brand-label">{text.growingTogether}</span>
          <div className="brand-viewport"><div className="brand-rail">
            {[...brands, ...brands].map((brand, index) => <span className="brand-item" key={`${brand}-${index}`}>{brand}<i>✳</i></span>)}
          </div></div>
        </section>

        <section className="recognition-section section-wrap" id="recognition">
          <Reveal enabled={motionEnabled}>
            <SectionHeading index="02" eyebrow={language === 'en' ? 'RECOGNITION & MILESTONES' : 'PENGAKUAN & PENCAPAIAN'} note={language === 'en' ? 'Milestones that shaped how I work.' : 'Babak perjalanan yang membentuk cara saya bekerja.'}>
              {language === 'en' ? <>Meaningful <span className="accent">milestones.</span></> : <>Jejak <span className="accent">bermakna.</span></>}
            </SectionHeading>
          </Reveal>
          <ol className="milestone-timeline" aria-label={text.milestoneTimeline}>
            {[...text.milestones]
              .sort((a, b) => Number(a.year.slice(0, 4)) - Number(b.year.slice(0, 4)))
              .map((item) => (
                <li className="milestone-timeline-item" key={`${item.year}-${item.title}`}>
                  <span className="milestone-timeline-year">{item.year}</span>
                  <span className="milestone-timeline-marker" aria-hidden="true" />
                  <div className="milestone-timeline-detail">
                    <h3>{item.title}</h3>
                    <span>{item.place}</span>
                  </div>
                </li>
              ))}
          </ol>
          <div className="milestone-list">
            {text.milestones.map((item, index) => (
              <Reveal enabled={motionEnabled} as="article" className="milestone-row" delay={index * 0.035} key={item.title}>
                <span className="milestone-year">{item.year}</span>
                <h3>{item.title}</h3>
                <span className="milestone-place">{item.place}</span>
                <ArrowUpRight size={17} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="architecture-section section-wrap" id="architecture">
          <Reveal enabled={motionEnabled}>
            <SectionHeading index="03" eyebrow={text.webBuild} note={text.webBuildNote}>
              {language === 'en' ? <>From code to <span className="accent">web page.</span></> : <>Dari kode ke <span className="accent">halaman web.</span></>}
            </SectionHeading>
          </Reveal>
          <WebsiteBuildDemo motionEnabled={motionEnabled} text={text} />
        </section>

        <section className="about-section section-wrap" id="about">
          <Reveal enabled={motionEnabled}>
            <SectionHeading index="04" eyebrow={text.aboutLabel} note={text.aboutNote}>
              {language === 'en' ? <>About <span className="accent">me.</span></> : <>Tentang <span className="accent">saya.</span></>}
            </SectionHeading>
          </Reveal>
          <div className="about-grid">
            <div className="about-story">
              <span className="about-big-mark">S.</span>
              <p className="about-lead">{language === 'en'
                ? <>Two worlds. One goal: <span>make things work better.</span></>
                : <>Dua dunia. Satu tujuan: <span>membuat semuanya bekerja lebih baik.</span></>}</p>
              <p>{text.aboutFirst}</p>
              <p>{text.aboutSecond}</p>
              <span className="handwriting">Build with purpose.</span>
            </div>
            <div className="about-details">
              <div className="education-block">
                <p className="eyebrow">{text.education}</p>
                <article><span>2026</span><div><h3>Universitas Royal</h3><p>{text.degree}</p></div><ArrowUpRight size={15} /></article>
                <article><span>2012</span><div><h3>AMIK Royal Kisaran</h3><p>{text.diploma}</p></div><ArrowUpRight size={15} /></article>
                <article><span>2011—26</span><div><h3>{text.industryExperience}</h3><p>Wawancellcomp · Markaz Yatim</p></div><ArrowUpRight size={15} /></article>
              </div>
              <div className="skills-block"><p className="eyebrow">{text.selectedSkills}</p><div className="skill-cloud">{text.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>
            </div>
          </div>
          <div className="process-row">
            {text.process.map((step, index) => (
              <div className="process-step" key={step}><span>0{index + 1}</span><strong>{step}</strong>{index < 3 && <ArrowRight size={14} />}</div>
            ))}
          </div>
        </section>

        <section className="journey-section section-wrap" id="journey">
          <Reveal enabled={motionEnabled}>
            <SectionHeading index="05" eyebrow={text.journey} note={text.journeyNote}>
              {language === 'en' ? <>My <span className="accent">journey.</span></> : <>Perjalanan <span className="accent">saya.</span></>}
            </SectionHeading>
          </Reveal>
          <div className="journey-grid">
            <div className="experience-list">
              {text.experience.map((item, index) => (
                <article className={`experience-item${openExperience === index ? ' expanded' : ''}`} key={index}>
                  <button className="experience-trigger" onClick={() => setOpenExperience(openExperience === index ? -1 : index)} aria-expanded={openExperience === index}>
                    <span className="experience-number">{String(index + 1).padStart(2, '0')}</span>
                    <span className="experience-main"><small>{item.date}</small><strong>{item.title}</strong><em>{item.company} · {item.workMode}</em></span>
                    <span className="experience-plus">{openExperience === index ? <Minus size={17} /> : <Plus size={17} />}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openExperience === index && (
                      <motion.div className="experience-description" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: motionEnabled ? 0.34 : 0 }}>
                        <p>{item.description}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              ))}
              <a className="button button-outline journey-cv" href="./Asset/documents/Sulistiawan-CV.pdf" download>{text.downloadCv} <Download size={14} /></a>
            </div>
            <div className="journey-quote">
              <span className="quote-mark">“</span>
              <p>{language === 'en'
                ? <>Technology is a tool. <em>Leadership is how we guide it.</em></>
                : <>Teknologi adalah alat. <em>Kepemimpinan adalah cara kita mengarahkannya.</em></>}</p>
              <span className="quote-credit">SULISTIAWAN, S.KOM. <i>— 2026</i></span>
              <div className="quote-decoration">S.</div>
            </div>
          </div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <Reveal enabled={motionEnabled}>
            <p className="eyebrow"><span>06</span> / {text.contactEyebrow}</p>
            <h2 className="display contact-title">{language === 'en'
              ? <>Have an idea?<br /><span>Let’s make it real.</span></>
              : <>Ada ide?<br /><span>Mari wujudkan.</span></>}</h2>
          </Reveal>
          <div className="contact-grid">
            <div className="contact-intro">
              <p>{text.contactIntro}</p>
              <a className="contact-email" href="mailto:sulist.master@gmail.com">sulist.master@gmail.com <ArrowUpRight size={17} /></a>
              <p className="contact-location"><MapPin size={14} /> {text.location}</p>
            </div>
            <form className="contact-form" onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const name = String(form.get('name') ?? '').trim();
              const message = String(form.get('message') ?? '').trim();
              const greeting = language === 'en'
                ? `Hello Sulistiawan, my name is ${name}. ${message}`
                : `Halo Sulistiawan, saya ${name}. ${message}`;
              window.open(`https://wa.me/6285261804096?text=${encodeURIComponent(greeting)}`, '_blank', 'noopener,noreferrer');
            }}>
              <label>{text.name}<input name="name" autoComplete="name" required placeholder={text.namePlaceholder} /></label>
              <label>{text.messageLabel}<textarea name="message" rows="3" required placeholder={text.messagePlaceholder} /></label>
              <button className="button button-accent" type="submit">{text.sendWhatsApp} <Send size={14} /></button>
              <span className="form-note">{text.formNote} · +62 852-6180-4096</span>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="https://sulistiawan.web.id/">SULISTIAWAN<span>®</span></a>
        <span className="footer-copy">{text.footer}</span>
        <div className="social-links">
          <a href="https://www.linkedin.com/in/sulistiawan-s-kom-56215b92" target="_blank" rel="noreferrer" aria-label={text.aria.linkedin}><Linkedin size={16} /></a>
          <a href="https://github.com/wawancellcomp" target="_blank" rel="noreferrer" aria-label={text.aria.github}><Github size={16} /></a>
          <a href="https://sulistiawan.web.id/" target="_blank" rel="noreferrer" aria-label={text.aria.website}><Globe size={16} /></a>
          <a href="https://www.instagram.com/wansulistiawan/" target="_blank" rel="noreferrer" aria-label={text.aria.instagram}><Instagram size={16} /></a>
          <a href="mailto:sulist.master@gmail.com" aria-label={text.aria.email}><Mail size={16} /></a>
        </div>
      </footer>

      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} text={text} />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')).render(<App />);
