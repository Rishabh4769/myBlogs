import { Link } from 'react-router-dom';
import SocialLinks from '../components/SocialLinks';

const TOPICS = [
    { icon: '🔐', title: 'Cyber Security', desc: 'Vulnerabilities, defenses, and the evolving threat landscape.', pill: 'pill--cyan' },
    { icon: '🕵️', title: 'Cyber Crime', desc: 'Case studies on digital fraud, social engineering, and investigations.', pill: 'pill--red' },
    { icon: '💻', title: 'Coding', desc: 'Practical tutorials, patterns, and lessons from building real software.', pill: 'pill--purple' },
    { icon: '📝', title: 'General', desc: 'Thoughts, notes, and field reports that don\'t fit a single box.', pill: 'pill--gray' },
];

export default function Home() {
    return (
        <>
            {/* ── Hero ─────────────────────────────────────────────────── */}
            <section className="home-hero" aria-labelledby="hero-heading">
                <div className="hero-copy">
                    <div className="hero-eyebrow">LIVE — Cyber Intelligence Feed</div>
                    <h1 id="hero-heading">
                        Explore the<br />
                        <span className="hero-accent">cyber world</span>
                    </h1>
                    <p>
                        A community-driven platform for cyber security research, coding deep-dives,
                        and digital crime analysis. Write, read, and connect.
                    </p>
                    <div className="hero-actions">
                        <Link className="btn-primary" to="/posts">Browse posts</Link>
                        <Link className="btn-ghost" to="/signup">Join &amp; write</Link>
                    </div>
                    <SocialLinks className="hero-socials" />
                </div>

                {/* Terminal window art */}
                <div className="hero-art" aria-hidden="true">
                    <div className="terminal-window">
                        <div className="terminal-bar">
                            <span className="terminal-dot" />
                            <span className="terminal-dot" />
                            <span className="terminal-dot" />
                            <span className="terminal-title">cyberblogs — threat-intel.sh</span>
                        </div>
                        <div className="terminal-body">
                            <span className="t-line"><span className="t-prompt">$ </span><span className="t-cmd">./scan --target network</span></span>
                            <span className="t-line t-out">Initializing scan engine v4.2.1...</span>
                            <span className="t-line t-success">✓ Connected to threat database</span>
                            <span className="t-line t-out">&nbsp;</span>
                            <span className="t-line"><span className="t-prompt">$ </span><span className="t-cmd">fetch --latest posts</span></span>
                            <span className="t-line t-out">Fetching intelligence reports...</span>
                            <span className="t-line t-success">✓ [CYBER SEC] Zero-day in OpenSSL</span>
                            <span className="t-line t-warn">⚠ [CYBER CRIME] Phishing campaign detected</span>
                            <span className="t-line t-purple">◆ [CODING] Secure auth patterns 2024</span>
                            <span className="t-line t-out">&nbsp;</span>
                            <span className="t-line"><span className="t-prompt">$ </span><span className="t-cmd">status --community</span></span>
                            <span className="t-line t-success">✓ Authors online: active</span>
                            <span className="t-line t-success">✓ New posts: published daily</span>
                            <span className="t-line t-out">&nbsp;</span>
                            <span className="t-line"><span className="t-prompt">$ </span><span className="t-cursor" /></span>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <span className="hero-stat-value">4</span>
                                <span className="hero-stat-label">Topics</span>
                            </div>
                            <div className="hero-stat">
                                <span className="hero-stat-value">∞</span>
                                <span className="hero-stat-label">Posts</span>
                            </div>
                            <div className="hero-stat">
                                <span className="hero-stat-value">Open</span>
                                <span className="hero-stat-label">Community</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Topics ───────────────────────────────────────────────── */}
            <section className="home-topics" aria-labelledby="topics-heading">
                <div className="topics-header">
                    <span className="section-label">Coverage areas</span>
                    <h2 id="topics-heading">What we cover</h2>
                </div>
                <div className="topics-grid">
                    {TOPICS.map((t) => (
                        <Link
                            key={t.title}
                            className="topic-card"
                            to={`/posts?category=${encodeURIComponent(t.title)}`}
                            style={{ textDecoration: 'none' }}
                        >
                            <span className="topic-icon">{t.icon}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <h3 style={{ margin: 0 }}>{t.title}</h3>
                                <span className={`category-pill ${t.pill}`}>{t.title}</span>
                            </div>
                            <p>{t.desc}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────────────────── */}
            <section className="home-cta" aria-labelledby="cta-heading">
                <div className="cta-inner">
                    <span className="section-label">Open community</span>
                    <h2 id="cta-heading">Share your knowledge</h2>
                    <p>
                        Sign up for free and publish your own research, tutorials, and analysis.
                        Every voice in the cyber community matters.
                    </p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link className="btn-primary" to="/signup">Create account</Link>
                        <Link className="btn-ghost" to="/posts">Read posts</Link>
                    </div>
                </div>
            </section>
        </>
    );
}
