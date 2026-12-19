export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TrimLine</span>
          <span className="brand-tag">by Meterline</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a href="#calculator">Calculator</a>
          <a href="#methodology">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
    </header>
  );
}
