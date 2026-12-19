import { Link } from "react-router-dom";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="brand footer-brand" to="/">
        <span className="brand-mark">h<span>.</span></span>
        <span className="brand-name">hera_kithen<span>®</span><small>GOOD FOOD, GOOD MOOD</small></span>
      </Link>
      <span>Made for good days & hungry people.</span>
      <div>
        <Link to="/menu">Explore menu</Link>
        <Link to="/#about">Our story</Link>
        <span>© 2025 hera_kithen</span>
      </div>
    </footer>
  );
}

export default SiteFooter;
