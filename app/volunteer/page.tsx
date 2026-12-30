"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../components/site-header";

type Answers = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  zipCode: string;
  interests: string[];
  skills: string;
  availability: string;
  motivation: string;
};

type FieldKey = keyof Answers;
type FieldErrors = Partial<Record<FieldKey, string>>;
type VolunteerResponse = {
  ok?: boolean;
  skipped?: boolean;
  error?: string;
  fallbackEmail?: string;
  delivery?: { endpoint?: string; payload?: Record<string, string> };
};

const initialAnswers: Answers = {
  name: "",
  email: "",
  phone: "",
  birthDate: "",
  zipCode: "",
  interests: [],
  skills: "",
  availability: "",
  motivation: "",
};

const steps = [
  { label: "BASICS", title: "Let's start with the basics.", description: "What should we call you, and how can S.A.S. reach you?" },
  { label: "ABOUT YOU", title: "A little about you.", description: "This helps us understand the community you're joining." },
  { label: "INTERESTS", title: "Where would you like to help?", description: "Choose the areas that interest you. You can select more than one." },
  { label: "EXPERIENCE", title: "What can you bring to the table?", description: "Tell us about skills, experience, or something you would like to learn." },
  { label: "AVAILABILITY", title: "What does your time look like?", description: "There is no required weekly commitment. Let us know what is realistic for you." },
  { label: "MOTIVATION", title: "What brought you here?", description: "In a few words, tell us why you'd like to volunteer." },
  { label: "REVIEW", title: "Ready to send your interest?", description: "Take a moment to review your answers before submitting." },
];

const interestOptions = [
  ["Research", "Investigate surveillance technology, policies, and public records."],
  ["Design & media", "Create graphics, videos, and educational content."],
  ["Community outreach", "Help connect S.A.S. with students and local communities."],
  ["Writing", "Help produce articles, summaries, and resources."],
  ["Other", "Bring another skill, idea, or perspective."],
];

const availabilityOptions = [
  "A few hours when I can",
  "A few hours each month",
  "Regularly each week",
  "For a specific project",
  "Not sure yet",
];

const fieldIds: Record<FieldKey, string> = {
  name: "volunteer-name",
  email: "volunteer-email",
  phone: "volunteer-phone",
  birthDate: "volunteer-birth-date",
  zipCode: "volunteer-zip",
  interests: "volunteer-interest-0",
  skills: "volunteer-skills",
  availability: "volunteer-availability-0",
  motivation: "volunteer-motivation",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const zipPattern = /^\d{5}(?:-\d{4})?$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

function validateStep(step: number, answers: Answers): FieldErrors {
  const errors: FieldErrors = {};
  if (step === 0) {
    if (answers.name.trim().length < 2) errors.name = "Enter your name.";
    if (!emailPattern.test(answers.email.trim())) errors.email = "Enter a valid email address.";
    const digits = phoneDigits(answers.phone);
    if (digits.length < 7 || digits.length > 15) errors.phone = "Enter a valid phone number.";
  } else if (step === 1) {
    if (!answers.birthDate) {
      errors.birthDate = "Enter your date of birth.";
    } else {
      const parsed = new Date(`${answers.birthDate}T00:00:00Z`);
      const today = new Date().toISOString().slice(0, 10);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== answers.birthDate || answers.birthDate > today || answers.birthDate < "1900-01-01") {
        errors.birthDate = "Enter a valid date of birth.";
      }
    }
    if (!zipPattern.test(answers.zipCode.trim())) errors.zipCode = "Enter a valid 5-digit ZIP code.";
  } else if (step === 2) {
    if (answers.interests.length === 0) errors.interests = "Choose at least one area of interest.";
  } else if (step === 3) {
    if (!answers.skills.trim()) errors.skills = "Tell us about your skills or what you would like to learn.";
  } else if (step === 4) {
    if (!availabilityOptions.includes(answers.availability)) errors.availability = "Select your availability.";
  } else if (step === 5) {
    if (!answers.motivation.trim()) errors.motivation = "Tell us why you would like to volunteer.";
  }
  return errors;
}

function formatBirthDate(value: string) {
  if (!datePattern.test(value)) return value;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date);
}

function buildEmailBody(answers: Answers) {
  return [
    "Volunteer interest form - Students Against Surveillance",
    "",
    `Name: ${answers.name.trim()}`,
    `Email: ${answers.email.trim()}`,
    `Phone: ${answers.phone.trim()}`,
    `Date of birth: ${formatBirthDate(answers.birthDate)}`,
    `ZIP code: ${answers.zipCode.trim()}`,
    `Areas of interest: ${answers.interests.join(", ")}`,
    `Availability: ${answers.availability}`,
    "",
    "Skills and experience:",
    answers.skills.trim(),
    "",
    "Motivation:",
    answers.motivation.trim(),
  ].join("\n");
}

function describedBy(...ids: Array<string | false | undefined>) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return <label className="volunteer-field-label" htmlFor={htmlFor}>{children}</label>;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="volunteer-error" id={id}>{message}</p>;
}

export default function VolunteerPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [attempted, setAttempted] = useState(false);
  const [notice, setNotice] = useState("");
  const [fallbackEmail, setFallbackEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "success">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const focusNoticeOnRender = useRef(false);
  const firstRender = useRef(true);
  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);
  const errors: FieldErrors = attempted ? validateStep(step, answers) : {};

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (submitState === "success") successHeadingRef.current?.focus();
  }, [submitState]);

  useEffect(() => {
    if (notice && focusNoticeOnRender.current) {
      focusNoticeOnRender.current = false;
      noticeRef.current?.focus();
    }
  }, [notice]);

  const mailtoHref = useMemo(() => {
    if (!fallbackEmail) return "";
    const subject = `Volunteer interest from ${answers.name.trim() || "a student"}`;
    return `mailto:${fallbackEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildEmailBody(answers))}`;
  }, [fallbackEmail, answers]);

  const update = <K extends FieldKey>(key: K, value: Answers[K]) => {
    setAnswers((current) => ({ ...current, [key]: value }));
    setNotice("");
    setFallbackEmail("");
  };

  const toggleInterest = (interest: string) => {
    setAnswers((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
    setNotice("");
  };

  const focusFirstError = (stepErrors: FieldErrors) => {
    const firstKey = (Object.keys(stepErrors) as FieldKey[])[0];
    if (!firstKey) return;
    requestAnimationFrame(() => {
      document.getElementById(fieldIds[firstKey])?.focus();
    });
  };

  const next = () => {
    const stepErrors = validateStep(step, answers);
    if (Object.keys(stepErrors).length > 0) {
      setAttempted(true);
      setNotice("Check the highlighted fields to continue.");
      focusFirstError(stepErrors);
      return;
    }
    setAttempted(false);
    setNotice("");
    setFallbackEmail("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const back = () => {
    setAttempted(false);
    setNotice("");
    setFallbackEmail("");
    setStep((current) => Math.max(current - 1, 0));
  };

  const sendAnswers = async () => {
    setNotice("");
    setFallbackEmail("");
    setSubmitState("submitting");

    let data: VolunteerResponse | null = null;
    try {
      const response = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...answers, website: honeypot }),
      });
      data = (await response.json().catch(() => null)) as VolunteerResponse | null;
      if (!response.ok || !data?.ok) {
        setSubmitState("idle");
        setFallbackEmail(typeof data?.fallbackEmail === "string" ? data.fallbackEmail : "");
        focusNoticeOnRender.current = true;
        setNotice(data?.error ?? "We could not send your answers right now. Please try again.");
        return;
      }
    } catch {
      setSubmitState("idle");
      focusNoticeOnRender.current = true;
      setNotice("We could not reach the server. Check your connection and try again.");
      return;
    }

    if (data.skipped !== true) {
      const delivery = data.delivery;
      if (!delivery?.endpoint || !delivery.payload) {
        setSubmitState("idle");
        setFallbackEmail(typeof data.fallbackEmail === "string" ? data.fallbackEmail : "");
        focusNoticeOnRender.current = true;
        setNotice("We could not send your answers right now. Please try again, or email your answers instead.");
        return;
      }

      let delivered = false;
      try {
        const deliveryResponse = await fetch(delivery.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(delivery.payload),
          signal: AbortSignal.timeout(15_000),
        });
        const result = (await deliveryResponse.json().catch(() => null)) as { success?: unknown } | null;
        delivered = deliveryResponse.ok && (result?.success === true || result?.success === "true");
      } catch {
        delivered = false;
      }
      if (!delivered) {
        setSubmitState("idle");
        setFallbackEmail(typeof data.fallbackEmail === "string" ? data.fallbackEmail : "");
        focusNoticeOnRender.current = true;
        setNotice("We could not send your answers right now. Please try again, or email your answers instead.");
        return;
      }
    }

    setSubmitState("success");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === "submitting") return;
    if (step < steps.length - 1) {
      next();
      return;
    }
    void sendAnswers();
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />

      <main className="volunteer-page">
        {submitState === "success" ? (
          <section className="volunteer-success grid-bg" id="main-content" tabIndex={-1}>
            <div className="container">
              <p className="section-label">VOLUNTEER INTAKE</p>
              <h1 ref={successHeadingRef} tabIndex={-1}>Interest<br /><span>sent.</span></h1>
              <p>Thanks, {answers.name.trim()}. Your volunteer interest was sent to S.A.S. We will reply to {answers.email.trim()}.</p>
              <Link className="button button-primary" href="/">BACK TO HOME <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        ) : (
          <>
            <section className="volunteer-hero grid-bg" id="main-content" tabIndex={-1}>
              <div className="container">
                <Link className="article-back" href="/">← BACK TO S.A.S.</Link>
                <p className="eyebrow">STUDENTS AGAINST SURVEILLANCE / GET INVOLVED</p>
                <h1>Put your concern<br />into <span>action.</span></h1>
                <p className="volunteer-deck">Want to help S.A.S. protect student privacy? Share your time, skills, or ideas. Start by telling us a little about yourself.</p>
                <div className="volunteer-areas" aria-label="Ways to contribute">
                  {interestOptions.slice(0, 4).map(([name], index) => (
                    <span key={name}><b>0{index + 1}</b>{name}</span>
                  ))}
                </div>
              </div>
            </section>

            <section className="volunteer-form-section">
              <div className="container volunteer-form-layout">
                <aside className="volunteer-aside">
                  <p className="section-label">VOLUNTEER INTAKE</p>
                  <h2>Every contribution moves the work forward.</h2>
                  <p>This is an expression of interest, not an employment application. There is no required weekly commitment.</p>
                  <p className="volunteer-privacy">Your answers are sent only when you submit, through our form service FormSubmit, to the S.A.S. volunteer inbox. Do not include sensitive personal information.</p>
                </aside>

                <form className="volunteer-questionnaire" onSubmit={submit} noValidate aria-busy={submitState === "submitting"}>
                  <div className="volunteer-honeypot" aria-hidden="true">
                    <label htmlFor="volunteer-website">Website</label>
                    <input id="volunteer-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
                  </div>

                  <div className="questionnaire-topline">
                    <span>YOUR VOLUNTEER PROFILE</span>
                    <span>{String(step + 1).padStart(2, "0")} <i>/</i> {String(steps.length).padStart(2, "0")}</span>
                  </div>
                  <div className="questionnaire-progress" role="progressbar" aria-label="Questionnaire progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
                    <span style={{ width: `${progress}%` }} />
                  </div>

                  <div className="question-card" key={step}>
                    <div className="question-card-meta"><span>STEP 0{step + 1}</span><span>{steps[step].label}</span></div>
                    <h2 ref={headingRef} tabIndex={-1}>{steps[step].title}</h2>
                    <p className="question-description">{steps[step].description}</p>

                    {step === 0 && (
                      <div className="volunteer-fields">
                        <div>
                          <FieldLabel htmlFor="volunteer-name">Your name</FieldLabel>
                          <input id="volunteer-name" autoComplete="name" maxLength={120} value={answers.name} onChange={(event) => update("name", event.target.value)} placeholder="Enter your name" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "volunteer-name-error" : undefined} required />
                          <FieldError id="volunteer-name-error" message={errors.name} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="volunteer-email">Email address</FieldLabel>
                          <input id="volunteer-email" type="email" autoComplete="email" maxLength={254} value={answers.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "volunteer-email-error" : undefined} required />
                          <FieldError id="volunteer-email-error" message={errors.email} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="volunteer-phone">Phone number</FieldLabel>
                          <input id="volunteer-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} value={answers.phone} onChange={(event) => update("phone", event.target.value)} placeholder="(555) 555-5555" aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? "volunteer-phone-error" : undefined} required />
                          <FieldError id="volunteer-phone-error" message={errors.phone} />
                        </div>
                      </div>
                    )}

                    {step === 1 && (
                      <div className="volunteer-fields">
                        <div>
                          <FieldLabel htmlFor="volunteer-birth-date">Date of birth</FieldLabel>
                          <input id="volunteer-birth-date" type="date" autoComplete="bday" value={answers.birthDate} onChange={(event) => update("birthDate", event.target.value)} aria-invalid={errors.birthDate ? true : undefined} aria-describedby={describedBy(errors.birthDate && "volunteer-birth-date-error", "volunteer-about-helper")} required />
                          <FieldError id="volunteer-birth-date-error" message={errors.birthDate} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="volunteer-zip">ZIP code</FieldLabel>
                          <input id="volunteer-zip" inputMode="numeric" autoComplete="postal-code" pattern="\d{5}(-\d{4})?" maxLength={10} value={answers.zipCode} onChange={(event) => update("zipCode", event.target.value)} placeholder="92359" aria-invalid={errors.zipCode ? true : undefined} aria-describedby={describedBy(errors.zipCode && "volunteer-zip-error", "volunteer-about-helper")} required />
                          <FieldError id="volunteer-zip-error" message={errors.zipCode} />
                        </div>
                        <p className="volunteer-helper" id="volunteer-about-helper">We use your date of birth to plan age-appropriate participation and your ZIP code to understand local reach.</p>
                      </div>
                    )}

                    {step === 2 && (
                      <fieldset className={`volunteer-interest-list ${errors.interests ? "has-error" : ""}`} aria-describedby={errors.interests ? "volunteer-interests-error" : undefined}>
                        <legend className="sr-only">Choose areas of interest</legend>
                        {interestOptions.map(([name, description], index) => (
                          <label className={`volunteer-interest-option ${answers.interests.includes(name) ? "is-selected" : ""}`} key={name}>
                            <input id={`volunteer-interest-${index}`} type="checkbox" checked={answers.interests.includes(name)} onChange={() => toggleInterest(name)} aria-invalid={errors.interests ? true : undefined} aria-describedby={errors.interests ? "volunteer-interests-error" : undefined} />
                            <span className="volunteer-interest-copy"><strong>{name}</strong><small>{description}</small></span>
                            <i aria-hidden="true" />
                          </label>
                        ))}
                        <FieldError id="volunteer-interests-error" message={errors.interests} />
                      </fieldset>
                    )}

                    {step === 3 && (
                      <div>
                        <FieldLabel htmlFor="volunteer-skills">Skills, experience, or something you would like to learn</FieldLabel>
                        <textarea id="volunteer-skills" rows={5} maxLength={400} value={answers.skills} onChange={(event) => update("skills", event.target.value)} placeholder="Tell us about any relevant experience, interests, or skills you'd like to develop." aria-invalid={errors.skills ? true : undefined} aria-describedby={errors.skills ? "volunteer-skills-error" : undefined} required />
                        <FieldError id="volunteer-skills-error" message={errors.skills} />
                      </div>
                    )}

                    {step === 4 && (
                      <fieldset className={`volunteer-choice-group ${errors.availability ? "has-error" : ""}`} aria-describedby={errors.availability ? "volunteer-availability-error" : undefined}>
                        <legend className="volunteer-field-label">How often would you like to contribute?</legend>
                        {availabilityOptions.map((option, index) => (
                          <label className={`volunteer-choice ${answers.availability === option ? "is-selected" : ""}`} key={option}>
                            <input id={`volunteer-availability-${index}`} type="radio" name="availability" value={option} checked={answers.availability === option} onChange={() => update("availability", option)} aria-describedby={errors.availability ? "volunteer-availability-error" : undefined} />
                            <span>{option}</span><i aria-hidden="true" />
                          </label>
                        ))}
                        <FieldError id="volunteer-availability-error" message={errors.availability} />
                      </fieldset>
                    )}

                    {step === 5 && (
                      <div>
                        <FieldLabel htmlFor="volunteer-motivation">Why would you like to volunteer?</FieldLabel>
                        <textarea id="volunteer-motivation" rows={5} maxLength={600} value={answers.motivation} onChange={(event) => update("motivation", event.target.value)} placeholder="What made you interested in getting involved?" aria-invalid={errors.motivation ? true : undefined} aria-describedby={errors.motivation ? "volunteer-motivation-error" : undefined} required />
                        <FieldError id="volunteer-motivation-error" message={errors.motivation} />
                      </div>
                    )}

                    {step === 6 && (
                      <div className="volunteer-review">
                        <div><span>NAME</span><strong>{answers.name.trim()}</strong></div>
                        <div><span>EMAIL</span><strong>{answers.email.trim()}</strong></div>
                        <div><span>PHONE</span><strong>{answers.phone.trim()}</strong></div>
                        <div><span>DATE OF BIRTH</span><strong>{formatBirthDate(answers.birthDate)}</strong></div>
                        <div><span>ZIP CODE</span><strong>{answers.zipCode.trim()}</strong></div>
                        <div><span>AREAS OF INTEREST</span><strong>{answers.interests.join(", ")}</strong></div>
                        <div><span>SKILLS &amp; EXPERIENCE</span><strong>{answers.skills.trim()}</strong></div>
                        <div><span>AVAILABILITY</span><strong>{answers.availability}</strong></div>
                        <div><span>MOTIVATION</span><strong>{answers.motivation.trim()}</strong></div>
                      </div>
                    )}
                  </div>

                  {notice && <p ref={noticeRef} className="questionnaire-notice" role="alert" tabIndex={-1}>{notice}</p>}
                  {fallbackEmail && mailtoHref && submitState === "idle" && (
                    <p className="questionnaire-fallback">
                      <a className="button button-secondary" href={mailtoHref}>EMAIL YOUR ANSWERS INSTEAD <span aria-hidden="true">↗</span></a>
                    </p>
                  )}

                  <div className="questionnaire-controls">
                    <button className="question-back" type="button" onClick={back} disabled={step === 0 || submitState === "submitting"}>← BACK</button>
                    <button className="button button-primary" type="submit" disabled={submitState === "submitting"}>
                      {step < steps.length - 1 ? (
                        <>CONTINUE <span aria-hidden="true">→</span></>
                      ) : submitState === "submitting" ? (
                        "SENDING..."
                      ) : (
                        <>SUBMIT INTEREST <span aria-hidden="true">↗</span></>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Link href="/" className="wordmark footer-wordmark">S.A.S.</Link>
            <p>Students Against Surveillance. Youth-led organizing for privacy, transparency, and student voice.</p>
          </div>
          <Link href="/" className="back-to-top">BACK TO HOME ↑</Link>
          <p className="footer-location">INLAND EMPIRE <span>•</span> CALIFORNIA</p>
        </div>
      </footer>
    </>
  );
}
