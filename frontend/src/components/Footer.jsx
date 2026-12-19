import { Link } from 'react-router-dom';
import SocialLinks from './SocialLinks';

export default function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="site-footer">
            <div className="footer-divider" aria-hidden="true" />
            <div className="footer-inner">
                <div className="footer-section">
                    <Link className="footer-brand" to="/">
                        <span className="brand-mark" aria-hidden="true">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                            </svg>
                        </span>
                        Cyber<strong>Blogs</strong>
                    </Link>
                    <p className="footer-tagline">
                        Community-driven writing on cyber security, digital crime, and code.
                    </p>
                </div>
                <div className="footer-section">
                    <h3 className="footer-section-title">Explore</h3>
                    <nav className="footer-links" aria-label="Footer navigation">
                        <Link to="/">Home</Link>
                        <Link to="/posts">All Posts</Link>
                        <Link to="/posts?category=Cyber+Security">Cyber Security</Link>
                        <Link to="/posts?category=Coding">Coding</Link>
                    </nav>
                </div>
                <div className="footer-section">
                    <h3 className="footer-section-title">Connect</h3>
                    <SocialLinks className="footer-socials" />
                </div>
            </div>
            <div className="footer-bottom">
                <p className="footer-credit">© {year} CyberBlogs — built for the community</p>
            </div>
        </footer>
    );
}
