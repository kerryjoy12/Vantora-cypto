import Link from "next/link";
import { redirect } from "next/navigation";
import { Upload } from "lucide-react";
import { getApprovedUser } from "@/lib/auth";
import { uploadBloggerXmlAction } from "@/lib/actions/migration";
import { loadPreview } from "@/lib/blogger/storage";

export const metadata = { title: "Blogger migration" };
export const dynamic = "force-dynamic";

export default async function MigrationPage() {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const preview = (await loadPreview()) as { fileName?: string; posts?: Array<Record<string, unknown>> } | null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Blogger migration</h1>
          <p>Import posts from a Blogger export (Atom XML). Categories are matched to your existing categories only.</p>
        </div>
        <div className="page-head-actions">
          <Link href="/admin/posts" className="btn btn-ghost btn-sm">Back to posts</Link>
        </div>
      </div>

      {preview ? (
        <section className="admin-card" style={{ marginBottom: 18 }}>
          <div className="admin-card-head">
            <div>
              <h2>Preview ready</h2>
              <p>A preview from &ldquo;{preview.fileName}&rdquo; is available ({preview.posts?.length ?? 0} posts).</p>
            </div>
          </div>
          <div className="admin-card-body">
            <Link href="/admin/migration/preview" className="btn btn-primary">Open preview</Link>
          </div>
        </section>
      ) : null}

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Upload Blogger export</h2>
        </div>
        <div className="admin-card-body">
          <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>
            Upload the Blogger backup file (usually an Atom XML file named feed.atom or similar). Max 25 MB.
            Do not modify the original backup files.
          </p>
          <form action={uploadBloggerXmlAction} encType="multipart/form-data">
            <input type="file" name="file" accept=".xml,.atom,.txt,application/xml,text/xml" required />
            <div style={{ marginTop: 12 }}>
              <button type="submit" className="btn btn-primary">
                <Upload size={14} aria-hidden="true" /> Parse and preview
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
