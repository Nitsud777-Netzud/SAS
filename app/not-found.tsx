import Link from "next/link";
import SiteHeader from "./components/site-header";

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="not-found-page grid-bg">
        <div className="container">
          <p className="section-label">ERROR 404</p>
          <h1>Page not<br /><span>found.</span></h1>
          <p>The page you are looking for does not exist or has moved.</p>
          <Link className="button button-primary" href="/">BACK TO HOME <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    </>
  );
}
