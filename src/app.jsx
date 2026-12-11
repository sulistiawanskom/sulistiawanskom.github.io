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
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Minus,
  Moon,
  Plus,
  Send,
  Sun,
  X,
} from 'lucide-react';
import projects from './data/projects.json';
import brands from './data/brands.json';
import { implementationSamples } from './data/implementation-samples.js';
import { portfolioProfiles, resolvePortfolioProfile } from './data/portfolio-profiles.js';
import { localizeProject, siteContent } from './data/site-content.js';
import { createProjectFilter } from './project-search.js';
import './styles.css';

const ease = [0.22, 1, 0.36, 1];

function CvDownloadMenu({ language, text, profile, className = '' }) {
  const resume = profile.cvFiles[language];
  return (
    <details className={`cv-download-menu${className ? ` ${className}` : ''}`}>
      <summary className="text-link cv-link">
        {text.downloadCv}
        <Download size={14} />
      </summary>
      <div className="cv-download-options">
        <p>{text.cvProfilePicker}</p>
        <a href={resume.href} download={resume.filename}>
          {text.cvTypes[resume.profile]}
        </a>
      </div>
    </details>
  );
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
        width="972"
        height="734"
        fetchPriority="high"
      />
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
          <span className="project-index">{project.number || String(index + 1).padStart(2, '0')}</span>
          <span className="project-open"><ArrowUpRight size={17} /></span>
        </div>
        <div className="project-meta">
          <span>{project.category}</span>
          <span className={`project-kind kind-${project.kind}`}>{text.projectKinds[project.kind]}</span>
          <span>{project.year || 'LIVE'}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <p className="project-card-role"><span>{text.roleLabel}:</span> {project.role}</p>
        <div className="project-footer">
          <span>{project.features.slice(0, 2).join(' · ')}</span>
          <span className="text-link">{text.caseStudy} <ArrowUpRight size={13} /></span>
        </div>
      </button>
    </motion.article>
  );
}

function TradeIllustration({ variant, label }) {
  const isShip = variant === 'cargo-ship';
  const isDocument = variant === 'documents';
  const viewBox = isShip ? '0 0 640 420' : '0 0 400 240';

  return (
    <svg
      className="build-trade-illustration"
      viewBox={viewBox}
      role="img"
      aria-label={label}
      focusable="false"
    >
      {isShip ? (
        <>
          <rect width="640" height="420" fill="var(--trade-sky)" />
          <circle cx="520" cy="82" r="44" fill="var(--trade-sun)" />
          <path d="M0 204 115 131l93 58 112-96 151 111 80-50 89 56v86H0Z" fill="var(--trade-hill)" />
          <path d="M0 264c75-22 136-22 212 0s137 22 213 0 139-22 215 0v156H0Z" fill="var(--trade-water)" />
          <path d="M0 309c75-17 136-17 212 0s137 17 213 0 139-17 215 0" fill="none" stroke="var(--trade-wave)" strokeWidth="5" />
          <path d="M0 354c75-17 136-17 212 0s137 17 213 0 139-17 215 0" fill="none" stroke="var(--trade-wave)" strokeWidth="5" opacity=".65" />
          <path d="M63 249c45-63 111-86 177-71" fill="none" stroke="var(--trade-route)" strokeDasharray="9 10" strokeLinecap="round" strokeWidth="4" />
          <circle cx="68" cy="247" r="8" fill="var(--trade-coral)" />
          <circle cx="240" cy="179" r="8" fill="var(--trade-coral)" />
          <path d="M148 214V95h9v119m-2-2 53-73 7 6-54 74m-10-60h48v8h-48m-19-33h43v8h-43" fill="none" stroke="var(--trade-crane)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" />
          <path d="M222 237h68v-59h-68z" fill="var(--trade-teal)" />
          <path d="M296 237h70v-59h-70z" fill="var(--trade-yellow)" />
          <path d="M224 172h67v-54h-67z" fill="var(--trade-coral)" />
          <path d="M297 172h68v-54h-68z" fill="var(--trade-blue)" />
          <path d="M235 123v43m15-43v43m15-43v43m15-43v43m-47 20v47m16-47v47m15-47v47m16-47v47m-37-107h40m-41 64h41" fill="none" stroke="var(--trade-container-line)" strokeWidth="3" />
          <path d="M177 239h220l-37 49H207z" fill="var(--trade-hull)" />
          <path d="M192 251h191" stroke="var(--trade-hull-line)" strokeWidth="5" />
          <rect x="198" y="289" width="172" height="8" rx="4" fill="var(--trade-foam)" opacity=".8" />
        </>
      ) : (
        <>
          <rect width="400" height="240" rx="16" fill={isDocument ? 'var(--trade-coral-soft)' : 'var(--trade-sky)'} />
          <circle cx="334" cy="54" r="27" fill="var(--trade-sun)" opacity=".85" />
          {isDocument ? (
            <>
              <path d="M132 34h111l42 42v126H132z" fill="var(--trade-paper)" />
              <path d="M243 34v43h42" fill="none" stroke="var(--trade-paper-fold)" strokeLinejoin="round" strokeWidth="8" />
              <path d="M154 102h107m-107 22h107m-107 22h72" stroke="var(--trade-doc-line)" strokeLinecap="round" strokeWidth="7" />
              <circle cx="244" cy="174" r="17" fill="var(--trade-teal)" />
              <path d="m237 174 5 5 10-12" fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
            </>
          ) : (
            <>
              <path d="M104 174h188l-26 34H128z" fill="var(--trade-hull)" />
              <rect x="133" y="124" width="55" height="47" rx="3" fill="var(--trade-coral)" />
              <rect x="193" y="124" width="54" height="47" rx="3" fill="var(--trade-yellow)" />
              <rect x="162" y="74" width="54" height="45" rx="3" fill="var(--trade-blue)" />
              <path d="M145 130v35m14-35v35m49-35v35m14-35v35m-47-83v33m15-33v33" stroke="var(--trade-container-line)" strokeWidth="3" />
              <path d={variant === 'import' ? 'M83 56h35v35m-35-35 42 42' : 'M318 185h-35v-35m35 35-42-42'} fill="none" stroke="var(--trade-route)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" />
            </>
          )}
        </>
      )}
    </svg>
  );
}

function WebsiteBuildDemo({ motionEnabled, text }) {
  const [characterCount, setCharacterCount] = useState(0);
  const [run, setRun] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [codeShare, setCodeShare] = useState(50);
  const demoRef = useRef(null);
  const isDragging = useRef(false);
  const companySite = text.companySite;
  const codeLines = [
    '<header class="build-company-nav">',
    `  <a class="build-company-brand"><strong>${companySite.companyName}</strong></a>`,
    `  <nav aria-label="${companySite.navigationLabel}">`,
    `    <a>${companySite.capabilitiesNav}</a> <a>${companySite.workNav}</a> <a>${companySite.contactNav}</a>`,
    '  </nav>',
    `  <a class="build-company-nav-cta">${companySite.contactAction}</a>`,
    '</header>',
    '<section class="build-company-hero">',
    `  <p class="build-company-kicker">${companySite.heroKicker}</p>`,
    `  <h1>${companySite.heroTitle}</h1>`,
    `  <p>${companySite.heroDescription}</p>`,
    `  <a class="build-company-primary">${companySite.heroAction}</a>`,
    `  <img alt="${companySite.heroVisualLabel}" />`,
    '</section>',
    '<section class="build-company-capabilities">',
    `  <h2>${companySite.capabilitiesTitle}</h2>`,
    ...companySite.capabilities.map((capability, index) =>
      `  <article data-service="${index}">${capability.title}</article>`),
    '</section>',
    '<section class="build-company-work">',
    `  <h2>${companySite.workTitle}</h2>`,
    ...companySite.projects.map((project, index) =>
      `  <article data-project="${index}">${project.title}</article>`),
    '</section>',
    '<section class="build-company-contact">',
    `  <p>${companySite.contactKicker}</p>`,
    `  <h2>${companySite.contactTitle}</h2>`,
    `  <a>${companySite.contactAction}</a>`,
    '</section>',
    `<footer>${companySite.companyName}</footer>`,
  ];
  const buildCode = codeLines.join('\n');
  const stageMarkers = {
    navBrand: `<a class="build-company-brand"><strong>${companySite.companyName}</strong></a>`,
    navLinks: '  </nav>',
    navAction: `  <a class="build-company-nav-cta">${companySite.contactAction}</a>`,
    hero: '<section class="build-company-hero">',
    heroKicker: `  <p class="build-company-kicker">${companySite.heroKicker}</p>`,
    heroTitle: `  <h1>${companySite.heroTitle}</h1>`,
    heroDescription: `  <p>${companySite.heroDescription}</p>`,
    heroAction: `  <a class="build-company-primary">${companySite.heroAction}</a>`,
    heroVisual: `  <img alt="${companySite.heroVisualLabel}" />`,
    services: '<section class="build-company-capabilities">',
    servicesTitle: `  <h2>${companySite.capabilitiesTitle}</h2>`,
    work: '<section class="build-company-work">',
    workTitle: `  <h2>${companySite.workTitle}</h2>`,
    contact: '<section class="build-company-contact">',
    contactKicker: `  <p>${companySite.contactKicker}</p>`,
    contactTitle: `  <h2>${companySite.contactTitle}</h2>`,
    footer: `<footer>${companySite.companyName}</footer>`,
  };
  companySite.capabilities.forEach((capability, index) => {
    stageMarkers[`service${index}`] = `  <article data-service="${index}">${capability.title}</article>`;
  });
  companySite.projects.forEach((project, index) => {
    stageMarkers[`project${index}`] = `  <article data-project="${index}">${project.title}</article>`;
  });
  const isStageVisible = (stage) => {
    const marker = stageMarkers[stage];
    const markerIndex = marker ? buildCode.indexOf(marker) : -1;
    return markerIndex >= 0 && characterCount >= markerIndex + marker.length;
  };
  useEffect(() => {
    const element = demoRef.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const updatePreviewShare = (clientX) => {
    const bounds = demoRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const nextShare = ((clientX - bounds.left) / bounds.width) * 100;
    setCodeShare(Math.min(100, Math.max(0, Math.round(nextShare))));
  };
  const handleDividerKeyDown = (event) => {
    let nextShare;
    if (event.key === 'ArrowLeft') nextShare = codeShare - 5;
    else if (event.key === 'ArrowRight') nextShare = codeShare + 5;
    else if (event.key === 'Home') nextShare = 0;
    else if (event.key === 'End') nextShare = 100;
    else return;

    event.preventDefault();
    setCodeShare(Math.min(100, Math.max(0, nextShare)));
  };
  const handleDividerPointerDown = (event) => {
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updatePreviewShare(event.clientX);
  };
  const handleDividerPointerMove = (event) => {
    if (isDragging.current) updatePreviewShare(event.clientX);
  };
  const handleDividerPointerUp = (event) => {
    isDragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  useEffect(() => {
    if (!isInView) return undefined;

    if (!motionEnabled) {
      setCharacterCount(buildCode.length);
      return undefined;
    }

    setCharacterCount(0);
    let index = 0;
    let timeoutId;
    const typeNextCharacter = () => {
      if (index >= buildCode.length) {
        index = 0;
        setCharacterCount(0);
        timeoutId = window.setTimeout(typeNextCharacter, 650);
        return;
      }

      index += 1;
      setCharacterCount(index);
      timeoutId = window.setTimeout(
        typeNextCharacter,
        index === buildCode.length ? 1400 : 12,
      );
    };

    timeoutId = window.setTimeout(typeNextCharacter, 450);
    return () => window.clearTimeout(timeoutId);
  }, [buildCode, isInView, motionEnabled, run]);

  return (
    <div
      className="website-build-demo"
      ref={demoRef}
      style={{ '--code-share': `${codeShare}%` }}
    >
      <div id="build-code" className="website-build-code" aria-label={text.codeSamples}>
        <div className="build-code-toolbar">
          <strong className="build-code-label">{text.builderTab}</strong>
          <button className="build-code-replay" type="button" onClick={() => { setCharacterCount(0); setRun((value) => value + 1); }}>{text.replay}</button>
        </div>
        <pre className="build-code-content" aria-label={text.builderTab}><code>
          {codeLines.map((line, index) => {
            const lineStart = codeLines.slice(0, index).reduce((total, item) => total + item.length + 1, 0);
            const typedLine = buildCode.slice(lineStart, Math.min(lineStart + line.length, characterCount));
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
        <div className="build-code-status">
          <span><i /> {motionEnabled && characterCount < buildCode.length ? text.writingCode : text.codeComplete}<em>{text.htmlLayer}</em></span>
          <span>{text.conceptBadge}</span>
          <span>{Math.min(100, Math.round((characterCount / buildCode.length) * 100))}%</span>
        </div>
      </div>
      <div
        id="build-preview"
        className="website-build-preview"
        aria-label={text.preview}
      >
        <div className="build-preview-label">
          <span>{text.preview}</span>
          <span className="concept-badge">{text.conceptBadge}</span>
        </div>
        <div className="build-company-site">
          {isStageVisible('navBrand') && (
            <header className="build-company-nav">
              <a className="build-company-brand" href="#build-company-home" aria-label={companySite.companyName}>
                <span aria-hidden="true">NT</span><strong>{companySite.companyName}</strong>
              </a>
              {isStageVisible('navLinks') && <nav aria-label={companySite.navigationLabel}>
                <a href="#build-company-capabilities">{companySite.capabilitiesNav}</a>
                <a href="#build-company-work">{companySite.workNav}</a>
                <a href="#build-company-contact">{companySite.contactNav}</a>
              </nav>}
              {isStageVisible('navAction') && <a className="build-company-nav-cta" href="#build-company-contact">{companySite.contactAction}</a>}
            </header>
          )}
          {isStageVisible('hero') && (
            <section className="build-company-hero" id="build-company-home">
              <div className="build-company-hero-copy">
                {isStageVisible('heroKicker') && (
                  <p className="build-company-kicker">{companySite.heroKicker}</p>
                )}
                {isStageVisible('heroTitle') && (
                  <h2>{companySite.heroTitle}</h2>
                )}
                {isStageVisible('heroDescription') && (
                  <p className="build-company-description">{companySite.heroDescription}</p>
                )}
                {isStageVisible('heroAction') && (
                  <a className="build-company-primary" href="#build-company-work">
                    {companySite.heroAction}<ArrowDownRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
              {isStageVisible('heroVisual') && (
                <div className="build-company-hero-image">
                  <TradeIllustration variant={companySite.heroVisual} label={companySite.heroVisualLabel} />
                  <span>{companySite.heroVisualCaption}</span>
                </div>
              )}
            </section>
          )}
          {isStageVisible('services') && (
            <section className="build-company-capabilities" id="build-company-capabilities">
              {isStageVisible('servicesTitle') && <h3>{companySite.capabilitiesTitle}</h3>}
              <div>
                {companySite.capabilities.map((capability, index) => (
                  isStageVisible(`service${index}`) && <article key={capability.title} className={`build-capability-card tone-${index + 1}`}>
                    <span>0{index + 1}</span>
                    <h4>{capability.title}</h4>
                    <p>{capability.description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
          {isStageVisible('work') && (
            <section className="build-company-work" id="build-company-work">
              <header>
                <div><p>{companySite.workKicker}</p>{isStageVisible('workTitle') && <h3>{companySite.workTitle}</h3>}</div>
                <span>{companySite.workNote}</span>
              </header>
              <div className="build-company-projects">
                {companySite.projects.map((project, index) => (
                  isStageVisible(`project${index}`) ? (
                    <article className="build-company-project" key={project.title}>
                      <div className={`build-project-image tone-${index + 1}`}>
                        <TradeIllustration variant={project.visual} label={project.visualLabel} />
                      </div>
                      <p>{project.type}</p>
                      <h4>{project.title}</h4>
                    </article>
                  ) : null
                ))}
              </div>
            </section>
          )}
          {isStageVisible('contact') && (
            <section className="build-company-contact" id="build-company-contact">
              <div>
                {isStageVisible('contactKicker') && <p>{companySite.contactKicker}</p>}
                {isStageVisible('contactTitle') && <h3>{companySite.contactTitle}</h3>}
              </div>
              {isStageVisible('contactTitle') && <a href="mailto:me@sulistiawan.web.id">{companySite.contactAction}<ArrowUpRight size={16} aria-hidden="true" /></a>}
            </section>
          )}
          {isStageVisible('footer') && (
            <footer className="build-company-footer">
              <strong>{companySite.companyName}</strong><span>{companySite.footerNote}</span>
            </footer>
          )}
        </div>
      </div>
      <div
        className="build-drag-handle"
        role="slider"
        aria-orientation="horizontal"
        tabIndex={0}
        aria-label={text.revealCode}
        aria-controls="build-preview build-code"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={codeShare}
        aria-valuetext={`${codeShare}% ${text.codeVisible}`}
        onKeyDown={handleDividerKeyDown}
        onPointerDown={handleDividerPointerDown}
        onPointerMove={handleDividerPointerMove}
        onPointerUp={handleDividerPointerUp}
        onPointerCancel={handleDividerPointerUp}
      >
        <span aria-hidden="true" />
      </div>
    </div>
  );
}

function ImplementationSamples({ text }) {
  return (
    <section className="implementation-samples" aria-label={text.implementationTitle}>
      <h3>{text.implementationTitle}</h3>
      <div className="implementation-sample-grid">
        {implementationSamples.map((sample, index) => (
          <details className="implementation-sample" key={sample.id}>
            <summary>
              <span>{text[sample.tabKey]}</span>
              <code>{sample.file}</code>
            </summary>
            <p className="implementation-sample-layer">{text[sample.layerKey]}</p>
            <pre><code>{sample.code}</code></pre>
            <a href={sample.sourceUrl} target="_blank" rel="noreferrer">
              {text.viewSource} <ArrowUpRight size={13} />
            </a>
          </details>
        ))}
      </div>
    </section>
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
                <p className="eyebrow">
                  <span>{project.category}</span> · {text.projectKinds[project.kind]} · {text.caseStudy}
                </p>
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
            {project.technical && (
              <section className="technical-summary" aria-label={text.technicalSummary}>
                <h3>{text.technicalSummary}</h3>
                <div className="technical-summary-grid">
                  {[
                    ['architecture', text.architecture],
                    ['decisions', text.decisions],
                    ['limitations', text.limitations],
                    ['contribution', text.contribution],
                  ].map(([key, label]) => (
                    <article key={key}>
                      <span>{label}</span>
                      <p>{project.technical[key]}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}
            <div className="case-study-grid">
              <article><span>{text.challenge}</span><p>{project.caseStudy.challenge}</p></article>
              <article><span>{text.approach}</span><p>{project.caseStudy.approach}</p></article>
              <article><span>{text.valueImpact}</span><p>{project.caseStudy.outcome}</p></article>
            </div>
            {/\d/.test(project.caseStudy.outcome) && (
              <p className="metric-evidence-note">
                <strong>{text.metricDisclosureLabel}:</strong> {text.metricDisclosure}
              </p>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function App() {
  const prefersReducedMotion = useReducedMotion();
  const profileId = resolvePortfolioProfile(window.location.pathname);
  const profile = portfolioProfiles[profileId];
  const [language, setLanguage] = useState('en');
  const text = { ...siteContent[language], ...profile.content?.[language] };
  const routeProjects = projects.filter((project) =>
    !profile.projectTitles || profile.projectTitles.includes(project.title),
  );
  const orderedMilestones = [...text.milestones].sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  const groupedMilestones = orderedMilestones.reduce((groups, item) => {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.year === item.year) {
      lastGroup.items.push(item);
    } else {
      groups.push({ year: item.year, items: [item] });
    }
    return groups;
  }, []);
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
  const [visibleCount, setVisibleCount] = useState(projects.length);
  const [selectedProject, setSelectedProject] = useState(null);
  const [openExperience, setOpenExperience] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const heroRef = useRef(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const progressSpring = useSpring(pageProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(heroProgress, [0, 1], [0, 110]);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0.35]);
  const localizedProjects = useMemo(
    () => routeProjects.map((project) => {
      const localized = localizeProject(project, language);
      return {
        ...localized,
        role: profile.projectRoles?.[project.title]?.[language] || localized.role,
        caseStudy: profile.caseStudyOverrides?.[project.title]?.[language] || localized.caseStudy,
        sourceTitle: project.title,
      };
    }),
    [language, profileId],
  );
  const categoryLabels = {
    'Layanan Digital': language === 'en' ? 'Digital Service' : 'Layanan Digital',
    Kreatif: language === 'en' ? 'Creative' : 'Kreatif',
    Operasional: language === 'en' ? 'Operations' : 'Operasional',
    'Sistem Informasi': language === 'en' ? 'Information System' : 'Sistem Informasi',
    'Full Stack': 'Full Stack',
    'Web App': 'Web App',
    'Backend & API': 'Backend & API',
    'Frontend UI': 'Frontend UI',
    Interactive: language === 'en' ? 'Interactive' : 'Interaktif',
  };
  const categories = [...new Set(routeProjects.map((project) => project.category))];
  const filterProjects = useMemo(
    () => createProjectFilter(localizedProjects),
    [localizedProjects],
  );
  const filteredProjects = useMemo(
    () => filterProjects(activeFilter === 'Semua' ? 'Semua' : categoryLabels[activeFilter], query),
    [activeFilter, categoryLabels, filterProjects, query],
  );
  const showFeaturedProjects = activeFilter === 'Semua' && !query.trim();
  const featuredTitleSet = new Set(profile.featuredProjectTitles);
  const featuredProjects = profile.featuredProjectTitles
    .map((title) => localizedProjects.find(({ sourceTitle }) => sourceTitle === title))
    .filter(Boolean);
  const archiveProjects = showFeaturedProjects
    ? localizedProjects.filter(({ sourceTitle }) => !featuredTitleSet.has(sourceTitle))
    : filteredProjects;
  const archiveGroups = profileId === 'technical-va' && showFeaturedProjects
    ? [
      {
        id: 'operations',
        title: text.archivePrimaryGroup,
        projects: archiveProjects.filter(({ kind }) => kind === 'production' || kind === 'internal'),
      },
      {
        id: 'concepts',
        title: text.archiveSecondaryGroup,
        projects: archiveProjects.filter(({ kind }) => kind === 'concept' || kind === 'interactiveDemo'),
      },
    ]
    : [{ id: 'all', title: '', projects: archiveProjects }];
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
    document.documentElement.lang = language;
    const title = language === 'en'
      ? profile.seo.title
      : `Sulistiawan | ${text.role}`;
    const description = `${text.role}. ${text.heroIntro}`.slice(0, 180);
    const socialDescription = `${text.heroIntro} ${text.contactIntro}`.slice(0, 220);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', socialDescription);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute('content', profile.seo.imageAlt);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', socialDescription);
    document.querySelector('meta[name="twitter:image:alt"]')?.setAttribute('content', profile.seo.imageAlt);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://sulistiawan.web.id${profile.path}`);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', `https://sulistiawan.web.id${profile.path}`);
    document.querySelector('meta[property="og:locale"]')?.setAttribute(
      'content',
      language === 'en' ? 'en_US' : 'id_ID',
    );
  }, [language, profileId]);

  useEffect(() => {
    const sectionIds = ['home', 'work', 'architecture', 'about', 'journey', 'contact'];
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
    ['architecture', text.nav.code],
    ['about', text.nav.about],
    ['journey', text.nav.journey],
    ['contact', text.nav.contact],
  ];

  function selectFilter(category) {
    setActiveFilter(category);
    setVisibleCount(projects.length);
  }

  return (
    <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'}>
      <motion.div className="reading-progress" style={{ scaleX: motionEnabled ? progressSpring : pageProgress }} />
      <header className="site-header">
        <a className="wordmark" href={profile.path} aria-label={text.aria.home}>SULISTIAWAN<span>®</span></a>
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
          <div className="hero-topline"><span>PORTFOLIO · 2026</span><span className="availability"><i aria-hidden="true" /> {text.availability}</span></div>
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
                <CvDownloadMenu language={language} text={text} profile={profile} />
              </div>
            </div>
            <ProfilePortrait text={text} />
            <aside className="hero-stats" aria-label={text.aria.experience}>
              {profile.stats[language].map(({ value, label }) => (
                <div key={label}><strong>{value}</strong><small>{label}</small></div>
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
              ? <>Reliable operations. <em>Practical technology.</em></>
              : <>Operasional yang andal. <em>Teknologi yang tepat guna.</em></>}</p>
            <span className="intro-signature">Sulistiawan, S.Kom.</span>
          </Reveal>
        </section>

        {profileId === 'technical-va' && (
          <section className="capability-section section-wrap" aria-labelledby="operational-scope-title">
            <div className="capability-heading">
              <p className="eyebrow">{text.operationalScope}</p>
              <h2 className="display" id="operational-scope-title">
                {language === 'en' ? <>Support that keeps <span className="accent">work moving.</span></> : <>Dukungan yang menjaga <span className="accent">kerja tetap berjalan.</span></>}
              </h2>
              <p>{text.operationalScopeNote}</p>
            </div>
            <div className="capability-grid">
              {text.capabilities.map((capability, index) => (
                <article className="capability-card" key={capability.title}>
                  <span className="capability-index">0{index + 1}</span>
                  <h3>{capability.title}</h3>
                  <p>{capability.description}</p>
                  <div className="capability-tools">
                    {capability.tools.map((tool) => <span key={tool}>{tool}</span>)}
                  </div>
                  <small>{capability.outputs}</small>
                </article>
              ))}
            </div>
          </section>
        )}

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
              <input value={query} onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setVisibleCount(nextQuery.trim() ? 12 : projects.length);
              }} placeholder={text.search} />
              <span aria-hidden="true">⌕</span>
            </label>
          </div>
          {archiveGroups.map((group) => (
            <section className="archive-project-group" key={group.id} aria-label={group.title || text.projectArchive}>
              {group.title && (
                <div className="archive-project-group-heading">
                  <h4>{group.title}</h4>
                  <span>{group.projects.length.toString().padStart(2, '0')}</span>
                </div>
              )}
              <motion.div className="archive-grid" layout>
                <AnimatePresence mode="popLayout">
                  {group.projects.slice(0, visibleCount).map((project, index) => (
                    <ProjectCard key={project.sourceTitle} project={project} index={index} text={text} onOpen={setSelectedProject} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </section>
          ))}
          {archiveProjects.length === 0 ? (
            <div className="empty-state"><p>{text.noResults}</p><button className="text-link" onClick={() => { setQuery(''); selectFilter('Semua'); }}>{text.clearFilter} <ArrowRight size={13} /></button></div>
          ) : archiveProjects.length > visibleCount ? (
            <button className="load-more" onClick={() => setVisibleCount((count) => count + 4)}>{text.loadMore} <Plus size={15} /></button>
          ) : (
            <p className="archive-end"><Check size={14} /> {text.allShown}</p>
          )}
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
            {groupedMilestones.map(({ year, items }) => (
              <li className="milestone-timeline-item" key={year}>
                <span className="milestone-timeline-year">{year}</span>
                <span className="milestone-timeline-marker" aria-hidden="true" />
                <div className="milestone-timeline-detail">
                  {items.map((item) => (
                    <div className="milestone-timeline-entry" key={`${item.sortDate}-${item.title}`}>
                      <h3>{item.timelineTitle}</h3>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className="milestone-list">
            <h3 className="milestone-table-title">{text.milestoneTableTitle}</h3>
            <div className="milestone-table-header" aria-hidden="true">
              <span>{text.milestoneStart}</span>
              <span>{text.milestoneAchievement}</span>
              <span>{text.milestoneDuration}</span>
            </div>
            {orderedMilestones.map((item, index) => (
              <Reveal enabled={motionEnabled} as="article" className="milestone-row" delay={index * 0.035} key={`${item.sortDate}-${item.title}`}>
                <span className="milestone-year">{item.tableDate}</span>
                <div className="milestone-detail">
                  <h3>{item.title}</h3>
                  <span className="milestone-place">{item.place}</span>
                </div>
                <span className="milestone-duration">
                  <strong>{item.durationMonths}</strong>
                  <span>{text.durationMonthUnit}</span>
                  {item.durationNote && <small>{item.durationNote}</small>}
                </span>
                {item.description && (
                  <details className="milestone-description">
                    <summary>{text.responsibilities}</summary>
                    {item.highlights ? (
                      <ul className="experience-highlights">
                        {item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                      </ul>
                    ) : (
                      <p>{item.description}</p>
                    )}
                  </details>
                )}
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
          <ImplementationSamples text={text} />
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
              <p className="about-lead">{text.aboutLead}</p>
              <p>{text.aboutFirst}</p>
              <p>{text.aboutSecond}</p>
              <span className="handwriting">Build with purpose.</span>
            </div>
            <div className="about-details">
              <div className="education-block">
                <p className="eyebrow">{text.education}</p>
                <article><span>Jun 2026</span><div><h3>Universitas Royal</h3><p>{text.degree}</p></div><ArrowUpRight size={15} /></article>
                <article><span>Nov 2012</span><div><h3>AMIK Royal Kisaran</h3><p>{text.diploma}</p></div><ArrowUpRight size={15} /></article>
                <p className="education-languages"><strong>{text.languagesLabel}</strong>{text.languages}</p>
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
              <CvDownloadMenu className="journey-cv button-outline" language={language} text={text} profile={profile} />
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
              <a className="contact-email" href="mailto:me@sulistiawan.web.id">me@sulistiawan.web.id <ArrowUpRight size={17} /></a>
              <p className="contact-location"><MapPin size={14} /> {text.location}</p>
            </div>
            <form className="contact-form" onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const name = String(form.get('name') ?? '').trim();
              const message = String(form.get('message') ?? '').trim();
              if (language === 'en') {
                const subject = `${profile.name} portfolio inquiry`;
                const body = `Hello Sulistiawan,\n\nMy name is ${name}.\n\n${message}`;
                window.location.href = `mailto:me@sulistiawan.web.id?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                return;
              }

              const greeting = `Halo Sulistiawan, saya ${name}. ${message}`;
              window.open(`https://wa.me/6285261804096?text=${encodeURIComponent(greeting)}`, '_blank', 'noopener,noreferrer');
            }}>
              <label>{text.name}<input name="name" autoComplete="name" required placeholder={text.namePlaceholder} /></label>
              <label>{text.messageLabel}<textarea name="message" rows="3" required placeholder={text.messagePlaceholder} /></label>
              <button className="button button-accent" type="submit">
                {language === 'en' ? text.sendEmail : text.sendWhatsApp} <Send size={14} />
              </button>
              <span className="form-note">
                {text.formNote}{language === 'id' ? ' · +62 852-6180-4096' : ''}
              </span>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href={profile.path}>SULISTIAWAN<span>®</span></a>
        <span className="footer-copy">{text.footer}</span>
        <div className="social-links">
          <a href="https://www.linkedin.com/in/wansulistiawan" target="_blank" rel="noreferrer" aria-label={text.aria.linkedin}><Linkedin size={16} /></a>
          <a href="https://github.com/wawancellcomp" target="_blank" rel="noreferrer" aria-label={text.aria.github}><Github size={16} /></a>
          <a href="https://sulistiawan.web.id/" target="_blank" rel="noreferrer" aria-label={text.aria.website}><Globe size={16} /></a>
          <a href="https://www.instagram.com/wansulistiawan/" target="_blank" rel="noreferrer" aria-label={text.aria.instagram}><Instagram size={16} /></a>
          <a href="mailto:me@sulistiawan.web.id" aria-label={text.aria.email}><Mail size={16} /></a>
        </div>
      </footer>

      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} text={text} />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')).render(<App />);
