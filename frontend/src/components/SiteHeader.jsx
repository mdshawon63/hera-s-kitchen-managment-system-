import { useState } from "react";
import { ChevronDown, MapPin, Menu, ShoppingBag, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

function SiteHeader({ itemCount = 0, onOpenCart = () => {} }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const { pathname } = useLocation();

  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="hera_kithen home">
          <span className="brand-mark">h<span>.</span></span>
          <span className="brand-name">hera_kithen<span>®</span><small>GOOD FOOD, GOOD MOOD</small></span>
        </Link>
        <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`}>
          <Link className={pathname === "/menu" ? "nav-active" : ""} to="/menu" onClick={() => setMobileMenu(false)}>Explore menu</Link>
          <Link to="/#how-it-works" onClick={() => setMobileMenu(false)}>How it works</Link>
          <Link to="/#about" onClick={() => setMobileMenu(false)}>Our story</Link>
        </nav>
        <div className="header-actions">
          <button className="location-button" onClick={() => document.getElementById("delivery-address")?.focus()}>
            <MapPin size={16} /><span>Deliver to</span><strong>Dhaka, BD</strong><ChevronDown size={14} />
          </button>
          <button className="bag-button" onClick={onOpenCart} aria-label={`Open bag, ${itemCount} items`}>
            <ShoppingBag size={18} /><span>My bag</span><span className="bag-count">{itemCount}</span>
          </button>
        </div>
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>
    </>
  );
}

export default SiteHeader;
