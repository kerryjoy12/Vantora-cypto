import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FolderPlus, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { deleteCategoryAction, saveCategoryAction } from "@/lib/actions/manage";
import { getApprovedUser } from "@/lib/auth";
import { getCategories } from "@/lib/data/public";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const categories = await getCategories();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Categories</h1>
          <p>Categories power the main menu, the homepage sections and the category pages. Every post needs one.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="manage-grid">
        <section className="admin-card manage-form">
          <div className="admin-card-head">
            <h2>
              <FolderPlus size={15} aria-hidden="true" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
              Add a category
            </h2>
          </div>
          <div className="admin-card-body">
            <form action={saveCategoryAction}>
              <div className="field">
                <label htmlFor="category-name">Name</label>
                <input id="category-name" name="name" className="input" placeholder="e.g. Mining" required minLength={2} maxLength={60} />
              </div>
              <div className="field">
                <label htmlFor="category-slug">
                  Slug <span className="optional">URL part, optional</span>
                </label>
                <input id="category-slug" name="slug" className="input" placeholder="mining" pattern="[a-z0-9-]*" autoComplete="off" />
                <span className="hint">Leave empty to build it from the name. Example: /mining</span>
              </div>
              <div className="field">
                <label htmlFor="category-desc">
                  Description <span className="optional">optional</span>
                </label>
                <textarea id="category-desc" name="description" className="textarea" rows={3} maxLength={400} placeholder="One sentence about what readers will find here." />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Add category
                </button>
              </div>
            </form>
            <p className="hint" style={{ marginTop: 14 }}>
              The seven main menu links include five categories: News, Markets, Regulation, DeFi and Learn. New categories appear on category pages and in the editor.
            </p>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>All categories</h2>
            <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{categories.length} total</span>
          </div>
          <div className="admin-card-body flush">
            {categories.length === 0 ? (
              <div className="admin-card-body">
                <div className="empty-state">
                  <h3>No categories yet</h3>
                  <p>Add your first category with the form.</p>
                </div>
              </div>
            ) : (
              categories.map((category) => (
                <div className="manage-item" key={category.id}>
                  <div className="manage-item-head">
                    <div>
                      <h3>{category.name}</h3>
                      <div className="sub">/{category.slug}</div>
                      {category.description ? <div className="manage-item-body">{category.description}</div> : null}
                    </div>
                    <form action={deleteCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <ConfirmButton message={`Delete the “${category.name}” category? If posts use it, deletion will be blocked.`}>
                        <Trash2 size={13} aria-hidden="true" /> Delete
                      </ConfirmButton>
                    </form>
                  </div>
                  <details>
                    <summary>Edit category</summary>
                    <form action={saveCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <div className="input-row">
                        <div className="field">
                          <label htmlFor={`cat-name-${category.id}`}>Name</label>
                          <input id={`cat-name-${category.id}`} name="name" className="input" defaultValue={category.name} required minLength={2} maxLength={60} />
                        </div>
                        <div className="field">
                          <label htmlFor={`cat-slug-${category.id}`}>Slug</label>
                          <input id={`cat-slug-${category.id}`} name="slug" className="input" defaultValue={category.slug} pattern="[a-z0-9-]+" required />
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor={`cat-desc-${category.id}`}>Description</label>
                        <textarea id={`cat-desc-${category.id}`} name="description" className="textarea" rows={2} maxLength={400} defaultValue={category.description} />
                      </div>
                      <div className="form-actions">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Save changes
                        </button>
                      </div>
                    </form>
                  </details>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
