const links = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/rishabh-joshi-992834326/',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.7 20.5H3.4V9h3.3v11.5ZM5.1 7.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8ZM20.6 20.5h-3.3v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H10V9h3.2v1.6h.1c.4-.8 1.5-1.9 3.1-1.9 3.4 0 4 2.2 4 5.1v6.7Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/rishabh_4769',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.2 3.5h9.6a3.7 3.7 0 0 1 3.7 3.7v9.6a3.7 3.7 0 0 1-3.7 3.7H7.2a3.7 3.7 0 0 1-3.7-3.7V7.2a3.7 3.7 0 0 1 3.7-3.7Zm0 2A1.7 1.7 0 0 0 5.5 7.2v9.6a1.7 1.7 0 0 0 1.7 1.7h9.6a1.7 1.7 0 0 0 1.7-1.7V7.2a1.7 1.7 0 0 0-1.7-1.7H7.2Zm4.8 3.1a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8Zm0 2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm4.1-2.3a.9.9 0 1 1 1.8 0 .9.9 0 0 1-1.8 0Z" />
      </svg>
    ),
  },
  {
    label: 'Email',
    href: 'mailto:rishabh.joshi.work.mail@gmail.com',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 5.8h15A2.5 2.5 0 0 1 22 8.3v7.4a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 15.7V8.3a2.5 2.5 0 0 1 2.5-2.5Zm0 2a.5.5 0 0 0-.5.5v.3l8 4.9 8-4.9v-.3a.5.5 0 0 0-.5-.5h-15Zm15 8.4a.5.5 0 0 0 .5-.5v-4.8l-7.5 4.6a1 1 0 0 1-1 0L4 10.9v4.8a.5.5 0 0 0 .5.5h15Z" />
      </svg>
    ),
  },
];

export default function SocialLinks({ className = '' }) {
  return (
    <div className={`social-links ${className}`} aria-label="Social links">
      {links.map((link) => (
        <a key={link.label} href={link.href} target={link.href.startsWith('mailto:') ? undefined : '_blank'} rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}>
          {link.icon}
          <span>{link.label}</span>
        </a>
      ))}
    </div>
  );
}
