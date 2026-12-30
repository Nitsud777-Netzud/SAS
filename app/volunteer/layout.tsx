import type { Metadata } from "next";

const title = "Volunteer";
const description = "Volunteer with Students Against Surveillance (S.A.S.). Share your time, skills, or ideas to help protect student privacy in the Inland Empire.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/volunteer" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/volunteer",
    siteName: "Students Against Surveillance",
    title: `${title} | Students Against Surveillance`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Students Against Surveillance`,
    description,
  },
};

export default function VolunteerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
