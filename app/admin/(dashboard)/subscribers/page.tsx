import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Mail, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { deleteSubscriberAction } from "@/lib/actions/manage";
import { getApprovedUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/content";
import { listSubscribers } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Subscribers" };
export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const subscribers = await listSubscribers(user);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Newsletter subscribers</h1>
          <p>Readers who signed up through the newsletter form on the public site. Use this list to export addresses to your email tool.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 280px))" }}>
        <div className="stat-card">
          <div className="stat-card-label">
            <Mail size={14} aria-hidden="true" /> Total subscribers
          </div>
          <div className="stat-card-value">{subscribers.length}</div>
          <div className="stat-card-hint">All confirmed signups from the site form</div>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Subscriber list</h2>
          <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{subscribers.length} total</span>
        </div>
        <div className="admin-card-body flush">
          {subscribers.length === 0 ? (
            <div className="admin-card-body">
              <div className="empty-state">
                <h3>No subscribers yet</h3>
                <p>
                  The signup form is on the{" "}
                  <Link href="/#newsletter" className="text-link">
                    homepage
                  </Link>
                  . New addresses appear here right away.
                </p>
              </div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Email address</th>
                    <th>Signed up</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((subscriber) => (
                    <tr key={subscriber.id}>
                      <td style={{ color: "#fff" }}>{subscriber.email}</td>
                      <td className="nowrap" style={{ color: "var(--muted)" }}>
                        {formatDateTime(subscriber.created_at)}
                      </td>
                      <td>
                        <form action={deleteSubscriberAction} className="inline-form">
                          <input type="hidden" name="id" value={subscriber.id} />
                          <ConfirmButton message={`Remove ${subscriber.email} from the newsletter list?`}>
                            <Trash2 size={13} aria-hidden="true" /> Remove
                          </ConfirmButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <p style={{ color: "var(--muted-2)", fontSize: 12, marginTop: 14, lineHeight: 1.6 }}>
        Privacy note: keep this list private. Use it only for VANTORA emails, and remove anyone who asks to leave.
      </p>
    </>
  );
}
