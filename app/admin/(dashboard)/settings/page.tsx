import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Settings as SettingsIcon } from "lucide-react";
import { Flash, firstParam } from "@/components/admin/Flash";
import { saveSettingsAction } from "@/lib/actions/settings";
import { getApprovedUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const settings = await getSiteSettings();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Site settings</h1>
          <p>Manage site-wide options. Changes appear on the public site after saving.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="manage-grid">
        <section className="admin-card manage-form">
          <div className="admin-card-head">
            <h2>
              <SettingsIcon size={15} aria-hidden="true" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
              Google Analytics
            </h2>
          </div>
          <div className="admin-card-body">
            <form action={saveSettingsAction}>
              <div className="field">
                <label htmlFor="ga_measurement_id">
                  Measurement ID <span className="optional">optional</span>
                </label>
                <input
                  id="ga_measurement_id"
                  name="ga_measurement_id"
                  className="input"
                  placeholder="G-XXXXXXXXXX"
                  defaultValue={settings.ga_measurement_id ?? ""}
                  pattern="G-[A-Za-z0-9]+"
                />
                <span className="hint">
                  Paste the Measurement ID from Google Analytics (Admin → Data Streams → your web stream). Leave empty to disable tracking.
                </span>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Save settings
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}
