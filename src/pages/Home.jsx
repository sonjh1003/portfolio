import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import profile from '../data/profile.json';
import overview from '../data/overview.json';
import projects from '../data/projects.json';
import stack from '../data/stack.json';
import experience from '../data/experience.json';
import { asset, hideOnError, useScrollToSection } from '../lib/util.js';

export default function Home() {
  const location = useLocation();

  // 상세 화면에서 메뉴를 눌러 넘어온 경우 해당 섹션으로, 아니면 맨 위로 스크롤
  useEffect(() => {
    const id = location.state?.scrollTo;
    if (id) document.getElementById(id)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.key]);

  return (
    <>
      <Hero />
      <Stats />
      <Overview />
      <Projects />
      <Stack />
      <Experience />
      <Contact />
    </>
  );
}

function Hero() {
  const { hero, contact } = profile;
  const scrollTo = useScrollToSection();
  const marquee = stack.marquee.concat(stack.marquee); // 두 번 이어 붙여 끊김 없이 흐르게
  return (
    <div id="about" className="hero">
      <div className="hero-inner">
        <div className="hero-text">
          <div className="fade hero-eyebrow">{hero.eyebrow}</div>
          <h1 className="fade d1">
            {hero.headingLines.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </h1>
          <p className="fade d2 hero-intro">{hero.intro}</p>
          <div className="fade d3 hero-actions">
            <button type="button" className="lift btn-primary" onClick={() => scrollTo('projects')}>
              {hero.projectsButton}
            </button>
            <a className="lift btn-ghost" href={contact.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="lift btn-ghost" href={`mailto:${contact.email}`}>Email</a>
          </div>
        </div>
        <div className="fade d2 hero-photo-wrap">
          <div className="ph hero-photo">
            <img src={asset(hero.photo)} alt={hero.photoAlt} onError={hideOnError} />
          </div>
          <div className="float hero-badge">
            <div className="hero-badge-title">{hero.badgeTitle}</div>
            <div className="hero-badge-text">{hero.badgeText}</div>
          </div>
        </div>
      </div>
      <div className="marquee-bar">
        <div className="marq">
          {marquee.map((name, i) => (
            <span key={i} className="marquee-chip">{name}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stats() {
  return (
    <div className="stats-wrap">
      <div className="stats">
        {profile.stats.map((s) => (
          <div key={s.label} className="lift stat">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title, className = '' }) {
  return (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className={`section-title ${className}`}>{title}</h2>
    </>
  );
}

function Overview() {
  return (
    <div className="section">
      <SectionHead eyebrow={overview.eyebrow} title={overview.title} className="overview-title" />
      <p className="section-intro">{overview.intro}</p>
      <div className="overview-grid">
        {overview.cards.map((c) => (
          <div key={c.title} className="card ov-card">
            <span className="pill-accent">{c.tag}</span>
            <h3>{c.title}</h3>
            <p>{c.body}</p>
            {c.highlights.map((h) => (
              <div key={h} className="ov-highlight">{h}</div>
            ))}
            {c.evidenceUrl && (
              <a className="lift evidence" href={c.evidenceUrl} target="_blank" rel="noreferrer">
                근거: {c.evidenceLabel} ↗
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Projects() {
  return (
    <div id="projects" className="section">
      <div className="projects-head">
        <div>
          <SectionHead eyebrow={projects.eyebrow} title={projects.title} className="projects-title" />
        </div>
        <p className="projects-hint">{projects.hint}</p>
      </div>
      <div className="projects-grid">
        {projects.items.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ p }) {
  return (
    <Link to={`/project/${p.id}`} className="card project-card">
      <div className="project-cover" style={{ background: p.coverBg || '#0B1220' }}>
        {p.cover ? (
          <img
            src={asset(p.cover)}
            alt={`${p.title} 대표 이미지`}
            style={{ objectFit: p.coverFit || 'cover' }}
            onError={hideOnError}
          />
        ) : (
          <div className="flow">
            {p.flow.map((name, i) => (
              <span key={name} className="flow-item">
                <span className="flow-chip">{name}</span>
                {i < p.flow.length - 1 && <span className="flow-arrow">→</span>}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="project-body">
        <div className="project-meta">
          <span className="project-num">{p.num}</span>
          <span className="tag-gray">{p.tag}</span>
          <span className="project-period">{p.period}</span>
        </div>
        <div className="project-title">{p.title}</div>
        <div className="project-summary">{p.summary}</div>
        <div className="project-hl">{p.highlight}</div>
        <div className="tech-mini-list">
          {p.tech.slice(0, 4).map((t) => (
            <span key={t} className="tech-mini">{t}</span>
          ))}
        </div>
        <div className="go">
          자세히 보기 <span aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}

function Stack() {
  return (
    <div className="section">
      <SectionHead eyebrow={stack.eyebrow} title={stack.title} />
      <div className="stack-grid">
        {stack.groups.map((g) => (
          <div key={g.title} className="lift stack-card">
            <div className="stack-title">{g.title}</div>
            <div className="chips">
              {g.items.map((name) => (
                <span key={name} className={stack.strong.includes(name) ? 'chip strong' : 'chip'}>
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="legend">
        <span><span className="legend-dot strong" />{stack.legendStrong}</span>
        <span><span className="legend-dot" />{stack.legendUsed}</span>
      </div>
    </div>
  );
}

function Experience() {
  const { talk, poster } = experience;
  return (
    <div id="experience" className="section">
      <SectionHead eyebrow={experience.eyebrow} title={experience.title} />
      <div className="exp-row">
        <div className="timeline">
          {experience.timeline.map((e) => (
            <div key={e.date + e.title} className="tl-item">
              <div className="tl-rail">
                <div className={e.highlight ? 'tl-dot key' : 'tl-dot'} />
                <div className="tl-line" />
              </div>
              <div className="tl-body">
                <div className="tl-date">{e.date}</div>
                <div className="tl-title">{e.title}</div>
                <div className="tl-desc">{e.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="exp-side">
          <div className="ph talk-card">
            <img src={asset(talk.photo)} alt={talk.photoAlt} onError={hideOnError} />
            <div className="talk-caption">
              <div className="talk-title">{talk.title}</div>
              <div className="talk-desc">{talk.desc}</div>
            </div>
          </div>
          <div className="paper-card">
            <div className="paper-title">{poster.title}</div>
            <div className="paper-desc">{poster.desc}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Contact() {
  const { contact } = profile;
  return (
    <div id="contact" className="contact">
      <div className="contact-inner">
        <div>
          <div className="eyebrow light">{contact.eyebrow}</div>
          <h2>{contact.title}</h2>
        </div>
        <div className="contact-links">
          <a className="lift contact-link" href={`mailto:${contact.email}`}>{contact.email}</a>
          <a className="lift contact-link" href={contact.github} target="_blank" rel="noreferrer">
            {contact.githubLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
