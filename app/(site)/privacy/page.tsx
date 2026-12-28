import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/site/StaticPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How VANTORA collects, uses and protects personal data.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 2026";

export default function PrivacyPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      title="Privacy policy"
      lede={`This policy explains what data VANTORA collects, why we collect it and what choices you have. Last updated: ${UPDATED}.`}
    >
      <h2>Who we are</h2>
      <p>
        VANTORA is a crypto news website. This policy applies to this website and its newsletter. For privacy questions,
        use the <Link href="/contact">contact page</Link>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Newsletter email.</strong> If you subscribe, we store the email address you give us and the date you signed up.</li>
        <li><strong>Newsroom accounts.</strong> Approved editors and writers have an account with an email address, a display name and a role. Passwords are handled by our authentication provider and are never visible to us in plain text.</li>
        <li><strong>Technical logs.</strong> Like most websites, our hosting provider records basic request data such as IP address, browser type and time of visit to keep the site secure and reliable.</li>
        <li><strong>Market data requests.</strong> Price data is requested from our server to CoinGecko. Your browser requests prices from our server, not directly from CoinGecko.</li>
      </ul>

      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell personal data.</li>
        <li>We do not run advertising trackers or third-party analytics that follow you across other sites.</li>
        <li>We do not ask for private keys, seed phrases or exchange passwords.</li>
      </ul>

      <h2>How we use data</h2>
      <p>
        We use your email only to send the VANTORA briefing and occasional updates about the site. You can unsubscribe at
        any time using the link in every email or by contacting us. We use newsroom account data to run the admin
        backend and keep it secure.
      </p>

      <h2>Third-party services</h2>
      <ul>
        <li><strong>Supabase</strong> for the database, login and image storage.</li>
        <li><strong>CoinGecko</strong> for market data. Their API receives requests from our server, not from you.</li>
        <li><strong>YouTube</strong> for embedded videos. When a video loads, YouTube may set cookies under its own policy.</li>
        <li><strong>Our hosting provider</strong> to deliver the site and keep it secure.</li>
      </ul>

      <h2>Retention and rights</h2>
      <p>
        We keep newsletter addresses until you ask us to remove them. You can ask to see, correct or delete the personal
        data we hold about you by contacting the newsroom. We will reply within a reasonable time and follow the law
        that applies to you.
      </p>

      <h2>Changes</h2>
      <p>
        We may update this policy as the site changes. When we do, we change the date at the top of this page.
      </p>
    </StaticPage>
  );
}
