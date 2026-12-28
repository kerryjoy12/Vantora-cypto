import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { StaticPage } from "@/components/site/StaticPage";

export const metadata: Metadata = {
  title: "Contact the newsroom",
  description: "Contact VANTORA with news tips, corrections, feedback or partnership questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "newsroom@vantora.news";

  return (
    <StaticPage
      eyebrow="Contact"
      title="Talk to the newsroom"
      lede="Tips, corrections, story ideas and feedback all go to the same inbox. We read every message."
    >
      <div className="contact-card">
        <Mail size={20} aria-hidden="true" />
        <div>
          <h2>Email</h2>
          <p>
            <a href={`mailto:${email}`} className="contact-email">
              {email}
            </a>
          </p>
          <p className="contact-note">We usually reply within two working days.</p>
        </div>
      </div>

      <h2>What to send</h2>
      <ul>
        <li><strong>News tips.</strong> Tell us what you know and how we can check it. Include documents or links when you can.</li>
        <li><strong>Corrections.</strong> Send the article link and the detail that needs fixing. We review every request.</li>
        <li><strong>Sponsored content.</strong> Put “Sponsorship” in the subject line. All sponsored posts are labelled.</li>
        <li><strong>Feedback.</strong> Tell us what you want more of, or what we can do better.</li>
      </ul>

      <h2>Before you write</h2>
      <p>
        We cannot give investment, legal or tax advice. Please do not send passwords, private keys or seed phrases. See
        our <Link href="/privacy">privacy policy</Link> for how we handle your data.
      </p>
    </StaticPage>
  );
}
