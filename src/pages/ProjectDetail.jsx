import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import projects from '../data/projects.json';
import ZoomableImage from '../components/ZoomableImage.jsx';
import { asset } from '../lib/util.js';

export default function ProjectDetail() {
  const { id } = useParams();
  const items = projects.items;
  const index = items.findIndex((p) => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (index === -1) return <Navigate to="/" replace />;

  const p = items[index];
  const next = items[(index + 1) % items.length];
  const [l1, l2, l3] = p.stepLabels;

  return (
    <div>
      {/* 상단 소개 */}
      <div className="detail-hero">
        <div className="fade detail-hero-inner">
          <Link to="/" className="lift back-pill">← 전체 프로젝트</Link>
          <div className="detail-tags">
            <span className="detail-num">{p.num}</span>
            <span className="detail-tag">{p.tag}</span>
          </div>
          <h1>{p.title}</h1>
          <div className="detail-sub">{p.sub}</div>
          <p className="detail-oneline">{p.oneLine}</p>
          <div className="meta-grid">
            {p.meta.map((m) => (
              <div key={m.label} className="meta-box">
                <div className="meta-k">{m.label}</div>
                <div className="meta-v">{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="detail-body">
        {p.metrics.length > 0 && (
          <div className="fade d1 metric-grid">
            {p.metrics.map((m) => (
              <div key={m.label} className="metric">
                <div className="metric-v">{m.value}</div>
                <div className="metric-l">{m.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="fade d1">
          <h2 className="dh2 mb12">{p.problemTitle}</h2>
          <p className="problem-text">{p.problem}</p>
        </div>

        {p.gallery.length > 0 && (
          <div className="gallery">
            {p.gallery.map((g) => (
              <figure key={g.src} className={g.wide ? 'gallery-item wide' : 'gallery-item'}>
                <ZoomableImage src={asset(g.src)} alt={g.caption} caption={g.caption} />
                <figcaption>▲ {g.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        {p.image && (
          <figure className="single-figure">
            <ZoomableImage src={asset(p.image)} alt={p.imageCaption} caption={p.imageCaption} />
            <figcaption>▲ {p.imageCaption}</figcaption>
          </figure>
        )}

        <div>
          <h2 className="dh2 mb16">맡은 일</h2>
          <div className="roles-grid">
            {p.roles.map((r) => (
              <div key={r.title} className="role-card">
                <div className="role-title">{r.title}</div>
                {r.items.map((x) => (
                  <div key={x} className="check-item">
                    <span className="check">✓</span>
                    <span>{x}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="dh2 mb16">{p.stepsTitle}</h2>
          {p.stepsNote && <p className="steps-note">{p.stepsNote}</p>}
          <div className="steps">
            {p.steps.map((s, i) => (
              <div key={s.title} className="lift step">
                <div className="step-head">
                  <span className="step-n">{i + 1}</span>
                  <span className="step-t">{s.title}</span>
                </div>
                <div className="step-grid">
                  <div className="step-box a">
                    <div className="step-label">{l1}</div>
                    <div className="step-text">{s.first}</div>
                  </div>
                  <div className="step-box b">
                    <div className="step-label">{l2}</div>
                    <div className="step-text">{s.second}</div>
                  </div>
                  <div className="step-box c">
                    <div className="step-label">{l3}</div>
                    <div className="step-text">{s.third}</div>
                  </div>
                </div>
                {s.refs.length > 0 && (
                  <div className="refs">
                    {s.refs.map((r) => (
                      <a key={r.href} className="lift ref-link" href={r.href} target="_blank" rel="noreferrer">
                        참고: {r.label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {p.table && (
          <div>
            <h2 className="dh2 mb6">{p.table.title}</h2>
            <p className="section-note">{p.table.note}</p>
            <div className="table-wrap">
              <table className="result-table">
                <thead>
                  <tr>
                    {p.table.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.table.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, j) => (
                        <td key={j}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {p.codex && (
          <div>
            <h2 className="dh2 mb6">{p.codex.title}</h2>
            <p className="section-note">{p.codex.note}</p>
            <div className="codex-grid">
              {p.codex.items.map((c) => (
                <div key={c.title} className="codex-card">
                  <div className="codex-t">{c.title}</div>
                  <div className="codex-r">Codex 결과: {c.result}</div>
                  <div className="codex-j"><b>판단</b> {c.judgment}</div>
                  <div className="codex-q">“{c.quote}”</div>
                  {c.outcome && <div className="codex-j"><b>결과</b> {c.outcome}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="dh2 mb12">배운 점</h2>
          {p.learned.map((t) => (
            <p key={t} className="learned">· {t}</p>
          ))}
        </div>

        <div className="detail-foot">
          <div className="foot-tech">
            <h2 className="foot-h">사용 기술</h2>
            <div className="chips">
              {p.tech.map((t) => (
                <span key={t} className="tech-chip">{t}</span>
              ))}
            </div>
          </div>
          {/* 링크가 없고 noLinkText도 비어 있으면 링크 칸 자체를 숨긴다 */}
          {(p.links.length > 0 || p.noLinkText) && (
            <div className="foot-links">
              <h2 className="foot-h">링크</h2>
              {p.links.map((l) => (
                <a key={l.href} className="lift link-box" href={l.href} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              ))}
              {p.links.length === 0 && <div className="no-link">{p.noLinkText}</div>}
            </div>
          )}
        </div>

        <div className="pager">
          <Link to="/" className="lift btn-back">← 전체 프로젝트</Link>
          <Link to={`/project/${next.id}`} className="lift btn-next">다음: {next.title} →</Link>
        </div>
      </div>
    </div>
  );
}
