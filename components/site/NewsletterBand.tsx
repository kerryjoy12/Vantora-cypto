import Link from "next/link";
import { NewsletterForm } from "@/components/site/NewsletterForm";

export function NewsletterBand() {
  return (
    <section className="section-block" id="newsletter" aria-labelledby="newsletter-heading">
      <div className="container">
        <div className="newsletter">
          <div>
            <span className="eyebrow">The VANTORA Briefing</span>
            <h2 id="newsletter-heading">The market moves fast. Our morning email keeps up.</h2>
            <p>
              One concise email each weekday: the stories that matter, the numbers behind them and the guides worth
              your time. No hype. Unsubscribe at any time.
            </p>
          </div>
          <div>
            <NewsletterForm />
            <p className="newsletter-note">
              We use your email only to send the briefing. Read how we handle data in our{" "}
              <Link href="/privacy" className="text-link">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
