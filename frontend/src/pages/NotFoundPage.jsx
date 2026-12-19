import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteHeader from "../components/SiteHeader.jsx";

function NotFoundPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="not-found-page">
        <span>404</span>
        <h1>Oops, this page<br /><em>is off the menu.</em></h1>
        <p>Let's get you back to the good stuff.</p>
        <Link className="button button-dark" to="/"><ArrowLeft size={15} /> Back to home</Link>
      </main>
      <SiteFooter />
    </div>
  );
}

export default NotFoundPage;
