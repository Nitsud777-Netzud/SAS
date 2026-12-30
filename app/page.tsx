"use client";

import Link from "next/link";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import SiteHeader from "./components/site-header";

const eyes = [
  ["8%", "12%", "-8deg"], ["25%", "30%", "9deg"], ["42%", "10%", "-3deg"],
  ["61%", "25%", "12deg"], ["78%", "9%", "-10deg"], ["90%", "36%", "5deg"],
  ["16%", "58%", "7deg"], ["36%", "54%", "-12deg"], ["55%", "56%", "4deg"],
  ["73%", "68%", "-6deg"], ["88%", "61%", "10deg"],
];

const marqueeText = "STUDENTS AGAINST SURVEILLANCE • INLAND EMPIRE → CALIFORNIA → BEYOND • ";

type SocialPlatform = "instagram" | "x" | "tiktok" | "youtube";

// Add a verified profile URL to a row to turn it into a link.
const socialPlatforms: { name: string; platform: SocialPlatform; href: string | null }[] = [
  { name: "Instagram", platform: "instagram", href: null },
  { name: "X", platform: "x", href: null },
  { name: "TikTok", platform: "tiktok", href: null },
  { name: "YouTube", platform: "youtube", href: null },
];

function Eye() {
  return (
    <svg className="eye-svg" viewBox="0 0 120 72" aria-hidden="true">
      <path className="eye-outline" d="M 5 36 C 30 4, 90 4, 115 36 C 90 68, 30 68, 5 36 Z" />
      <circle className="eye-iris" cx="60" cy="36" r="17" />
      <circle className="eye-pupil" cx="60" cy="36" r="8" />
      <path className="eye-lash" d="M 17 24 L 7 12 M 28 15 L 22 2 M 42 9 L 39 -4 M 78 9 L 81 -4 M 92 15 L 98 2 M 103 24 L 113 12" />
    </svg>
  );
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className={`social-icon social-icon-${platform}`} viewBox="0 0 24 24" aria-hidden="true">
      {platform === "instagram" && <>
        <rect x="3" y="3" width="18" height="18" rx="5" {...common} />
        <circle cx="12" cy="12" r="4" {...common} />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </>}
      {platform === "x" && <path d="M5 4h4.1l9.9 16h-4.1L5 4Zm0 16 6.1-7.2M12.2 10.5 19 4" {...common} />}
      {platform === "tiktok" && <path d="M14 3v11.2a4.2 4.2 0 1 1-3.2-4.1M14 3c.5 2.8 2.2 4.5 5 4.8" {...common} />}
      {platform === "youtube" && <>
        <rect x="2.5" y="5" width="19" height="14" rx="4" {...common} />
        <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
      </>}
    </svg>
  );
}

function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return <p className="section-label"><span>{number}</span> / {children}</p>;
}

export default function Home() {
  useEffect(() => {
    const root = document.documentElement;
    const updateScrollbar = () => {
      const section = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
        ?.closest(".about-section, .final-cta");
      root.classList.toggle("red-scrollbar", Boolean(section));
    };
    updateScrollbar();
    window.addEventListener("scroll", updateScrollbar, { passive: true });
    window.addEventListener("resize", updateScrollbar);
    return () => {
      window.removeEventListener("scroll", updateScrollbar);
      window.removeEventListener("resize", updateScrollbar);
      root.classList.remove("red-scrollbar");
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <div className="marquee" aria-label="Students Against Surveillance. Inland Empire, California and beyond">
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((group) => (
              <div className="marquee-group" key={group}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((item) => <span key={item}>{marqueeText}</span>)}
              </div>
            ))}
          </div>
        </div>

        <section id="top" className="hero grid-bg" aria-labelledby="hero-title">
          <div className="eye-field" aria-hidden="true">
            {eyes.map(([left, top, rotate], index) => (
              <span key={index} className="eye" style={{ left, top, "--rotate": rotate, "--delay": `${index * 1.1}s` } as CSSProperties}><Eye /></span>
            ))}
          </div>
          <div className="container hero-inner">
            <p className="eyebrow">YOUTH-LED <span>•</span> INLAND EMPIRE <span>•</span> CALIFORNIA</p>
            <h1 id="hero-title" className="hero-word">Students<br /><span>Against</span><br />Surveillance.</h1>
            <div className="hero-bottom">
              <p className="hero-intro">We are a youth-led organization working to challenge automated license plate readers (ALPRs) and related surveillance technologies, and build a future where students and communities have a real say in how they are watched.</p>
            </div>
          </div>
        </section>

        <section id="about" className="about-section" aria-labelledby="about-title">
          <div className="container about-grid">
            <div>
              <SectionLabel number="01">ABOUT S.A.S.</SectionLabel>
              <ol className="principles" aria-label="Our approach">
                <li><span>01</span> RESEARCH</li>
                <li><span>02</span> EDUCATE</li>
                <li><span>03</span> ORGANIZE</li>
              </ol>
            </div>
            <div className="about-copy">
              <h2 id="about-title">Privacy affects every student.</h2>
              <p>S.A.S. is based in Redlands and the Inland Empire. We are building a youth movement to research, explain, and organize around surveillance in our schools and communities.</p>
              <p>Our work starts with clear information, public accountability, and the belief that the people affected by surveillance deserve a meaningful voice in decisions about it.</p>
            </div>
          </div>
        </section>

        <section id="updates" className="updates-section" aria-labelledby="updates-title">
          <div className="container">
            <div className="updates-heading">
              <div><SectionLabel number="02">WHAT&apos;S HAPPENING</SectionLabel><h2 id="updates-title">What&apos;s happening.</h2></div>
              <span className="status-label">FOLLOW / READ</span>
            </div>
            <div className="happening-grid">
              <article className="happening-card social-card" id="socials">
                <span className="card-number">01 / SOCIAL CHANNELS</span>
                <h3>Follow the conversation.</h3>
                <p>Official S.A.S. social accounts are not live yet. Announcements, explainers, and new work will be linked here when they are published.</p>
                <div className="social-links" aria-label="S.A.S. social platforms">
                  {socialPlatforms.map(({ name, platform, href }) =>
                    href ? (
                      <a key={platform} href={href} target="_blank" rel="noreferrer">
                        <span className="social-link-label"><SocialIcon platform={platform} />{name.toUpperCase()}</span>
                        <span className="social-arrow" aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span key={platform} className="social-link is-pending">
                        <span className="social-link-label"><SocialIcon platform={platform} />{name.toUpperCase()}</span>
                        <span className="social-status">SOON</span>
                      </span>
                    )
                  )}
                </div>
              </article>
              <article className="happening-card public-updates-card" id="website-updates">
                <div className="updates-card-top">
                  <span className="card-number">02 / PUBLIC UPDATES</span>
                  <span className="status-label">PUBLIC LOG</span>
                </div>
                <h3>No public updates yet.</h3>
                <p>When new information, announcements, or project materials are ready, they will be published here with dates and context.</p>
                <span className="updates-card-note"><span aria-hidden="true" className="updates-status-dot" />UPDATES WILL APPEAR HERE</span>
              </article>
            </div>
          </div>
        </section>

        <section id="get-involved" className="final-cta" aria-labelledby="get-involved-title">
          <div className="container cta-inner">
            <SectionLabel number="03">PARTICIPATE</SectionLabel>
            <h2 id="get-involved-title">Make privacy<br />a public<br /><span>priority.</span></h2>
            <div className="cta-copy">
              <p>Volunteer with Students Against Surveillance. Help research surveillance, share clear information, and organize for privacy and student voice in our schools and communities.</p>
              <Link className="button button-dark" href="/volunteer">VOLUNTEER <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Link href="/#top" className="wordmark footer-wordmark">S.A.S.</Link>
            <p>Students Against Surveillance. Youth-led organizing for privacy, transparency, and student voice.</p>
          </div>
          <a href="#top" className="back-to-top">BACK TO TOP ↑</a>
          <p className="footer-location">INLAND EMPIRE <span>•</span> CALIFORNIA</p>
        </div>
      </footer>
    </>
  );
}
