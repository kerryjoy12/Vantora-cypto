"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Eye,
  ImagePlus,
  LoaderCircle,
  Save,
  Send,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { savePostAction, type SavePostState } from "@/lib/actions/posts";
import { uploadImageAction } from "@/lib/actions/uploads";
import { COIN_TAGS, COIN_TAG_COLORS } from "@/lib/constants";
import { slugify, toDateTimeLocalValue } from "@/lib/content";
import type { Author, Category, Post, UserRole } from "@/lib/types";

const initialState: SavePostState = { ok: false };

interface PostEditorProps {
  post: Post | null;
  role: UserRole;
  categories: Category[];
  authors: Author[];
  linkedAuthorId?: string | null;
}

export function PostEditor({ post, role, categories, authors, linkedAuthorId = null }: PostEditorProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(savePostAction, initialState);

  const defaultAuthor = role === "admin" ? (post?.author_id ?? authors[0]?.id ?? "") : (linkedAuthorId ?? "");

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [summary, setSummary] = useState(post?.summary ?? "");
  const [bodyHtml, setBodyHtml] = useState(post?.body_html ?? "");
  const [coverUrl, setCoverUrl] = useState(post?.cover_image_url ?? "");
  const [coverAlt, setCoverAlt] = useState(post?.cover_image_alt ?? "");
  const [categoryId, setCategoryId] = useState(post?.category_id ?? categories[0]?.id ?? "");
  const [authorId, setAuthorId] = useState(defaultAuthor);
  const [videoUrl, setVideoUrl] = useState(post?.video_url ?? "");
  const [coinTags, setCoinTags] = useState<string[]>(post?.coin_tags ?? []);
  const [featured, setFeatured] = useState(Boolean(post?.featured));
  const [sponsored, setSponsored] = useState(Boolean(post?.sponsored));
  const [sponsorName, setSponsorName] = useState(post?.sponsor_name ?? "");
  const [seoTitle, setSeoTitle] = useState(post?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(post?.seo_description ?? "");
  const [scheduledLocal, setScheduledLocal] = useState(toDateTimeLocalValue(post?.scheduled_for));

  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const intentRef = useRef<HTMLInputElement>(null);
  const previewNonceRef = useRef<number | null>(null);

  // The submit button name is not sent with React form actions, so write the
  // chosen action into a hidden field right before the form submits.
  function setIntent(intent: string) {
    if (intentRef.current) intentRef.current.value = intent;
  }

  const isAdmin = role === "admin";
  const existingStatus = post?.status ?? null;
  const isNew = !post;

  const statusLabel = isNew ? "New draft" : existingStatus === "published" ? "Published" : existingStatus === "scheduled" ? "Scheduled" : "Draft";
  const statusClass = isNew ? "draft" : existingStatus;

  useEffect(() => {
    if (state.ok && state.postId) {
      if (isNew || post?.id !== state.postId) {
        router.replace(`/admin/posts/${state.postId}`);
      }
      if (state.previewUrl && state.nonce && previewNonceRef.current !== state.nonce) {
        previewNonceRef.current = state.nonce;
        window.open(state.previewUrl, "_blank", "noopener,noreferrer");
      }
    }
    // Only react to a new action result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  useEffect(() => {
    if (!uploadMessage) return;
    const timer = window.setTimeout(() => setUploadMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [uploadMessage]);

  function onTitleChange(next: string) {
    setTitle(next);
    if (!slugTouched) setSlug(next ? slugify(next) : "");
  }

  function toggleCoin(tag: string) {
    setCoinTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]));
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "posts");
      const result = await uploadImageAction(formData);
      if (result.ok && result.url) {
        setCoverUrl(result.url);
        setUploadMessage({ kind: "success", text: "Image uploaded. Add a short description below." });
      } else {
        setUploadMessage({ kind: "error", text: result.error ?? "Upload failed." });
      }
    } catch {
      setUploadMessage({ kind: "error", text: "Upload failed. Check your connection and try again." });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const previewTitle = seoTitle || title || "Untitled story";
  const previewDescription = seoDescription || summary || "Your summary will appear here and in search results.";
  const previewSlug = slug || "your-story-url";
  const canSchedule = isAdmin && scheduledLocal.trim().length > 0;

  const titleCount = title.trim().length;
  const summaryCount = summary.trim().length;
  const seoTitleCount = (seoTitle || title).length;
  const seoDescCount = (seoDescription || summary).length;

  const authorOptions = useMemo(() => authors, [authors]);

  return (
    <form
      action={formAction}
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        if (event.key === "Enter" && target.tagName === "INPUT" && (target as HTMLInputElement).type !== "file") {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <input type="hidden" name="intent" ref={intentRef} defaultValue="save_draft" />
      <input type="hidden" name="body_html" value={bodyHtml} />

      <div className="editor-topbar">
        <div className="editor-topbar-left">
          <Link href="/admin/posts" className="btn btn-ghost btn-sm" aria-label="Back to posts">
            <ArrowLeft size={14} aria-hidden="true" /> Posts
          </Link>
          <h1>{isNew ? "New post" : "Edit post"}</h1>
          <span className={`status-pill status-${statusClass}`}>{statusLabel}</span>
        </div>
        <div className="editor-topbar-right">
          {existingStatus === "published" && post ? (
            <a href={`/article/${post.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              <ExternalLink size={14} aria-hidden="true" /> View live
            </a>
          ) : null}
          {post ? (
            <Link href={`/admin/preview/${post.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              <Eye size={14} aria-hidden="true" /> Preview saved
            </Link>
          ) : null}
        </div>
      </div>

      {state.error ? (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="editor-layout">
        <div className="editor-main">
          <section className="panel">
            <div className="panel-body">
              <label htmlFor="post-title" className="sr-only">
                Headline
              </label>
              <input
                id="post-title"
                name="title"
                className="title-input"
                value={title}
                onChange={(event) => onTitleChange(event.target.value)}
                placeholder="Headline"
                maxLength={200}
                required
                autoComplete="off"
              />
              <div className="slug-preview">
                <span>vantora.news/article/</span>
                <label htmlFor="post-slug" className="sr-only">
                  URL slug
                </label>
                <input
                  id="post-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                  placeholder="your-story-url"
                  spellCheck={false}
                  autoComplete="off"
                />
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Summary</h2>
              <span className="hint">{summaryCount}/500</span>
            </div>
            <div className="panel-body">
              <label htmlFor="post-summary" className="sr-only">
                Summary
              </label>
              <textarea
                id="post-summary"
                name="summary"
                className="textarea"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="One or two clear sentences that tell readers what the story is about. This shows on cards, in search and in social shares."
                maxLength={500}
                rows={3}
              />
              <p className="hint" style={{ marginTop: 8 }}>
                Required before publishing. Aim for 120–180 characters.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Story body</h2>
              <span className="hint">Use headings, lists, links and quotes</span>
            </div>
            <div className="panel-body">
              <RichTextEditor value={bodyHtml} onChange={setBodyHtml} />
              <label htmlFor="post-video" className="field-label" style={{ marginTop: 16 }}>
                Video embed <span className="optional">optional YouTube link or ID</span>
              </label>
              <input
                id="post-video"
                name="video_url"
                className="input"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
                inputMode="url"
                autoComplete="off"
              />
              <p className="hint" style={{ marginTop: 6 }}>
                Adds a responsive YouTube player below the summary on the article page.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Cover image</h2>
              <span className="hint">JPG, PNG, WebP, AVIF or GIF · max 6 MB</span>
            </div>
            <div className="panel-body">
              <input type="hidden" name="cover_image_url" value={coverUrl} />
              <div className="cover-preview">
                {coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverUrl} alt="Cover preview" />
                ) : (
                  <div className="cover-empty">
                    <div>
                      <ImagePlus size={24} aria-hidden="true" style={{ margin: "0 auto 8px" }} />
                      No cover image yet. Upload one before publishing.
                    </div>
                  </div>
                )}
              </div>
              <div className="cover-actions">
                <input
                  ref={fileInputRef}
                  id="cover-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  className="sr-only"
                  onChange={(event) => handleFile(event.target.files?.[0])}
                />
                <button type="button" className="btn btn-soft btn-sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  {uploading ? <LoaderCircle size={14} className="spin" aria-hidden="true" /> : <Upload size={14} aria-hidden="true" />}
                  {uploading ? "Uploading…" : coverUrl ? "Replace image" : "Upload image"}
                </button>
                {coverUrl ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCoverUrl("")}>
                    <Trash2 size={13} aria-hidden="true" /> Remove
                  </button>
                ) : null}
                <span className="hint">Wide 16:9 images look best.</span>
              </div>
              {uploadMessage ? (
                <p className={`upload-result ${uploadMessage.kind}`} role={uploadMessage.kind === "error" ? "alert" : "status"}>
                  {uploadMessage.text}
                </p>
              ) : null}
              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="post-cover-alt">
                  Image description (alt text) <span className="optional">required to publish</span>
                </label>
                <input
                  id="post-cover-alt"
                  name="cover_image_alt"
                  className="input"
                  value={coverAlt}
                  onChange={(event) => setCoverAlt(event.target.value)}
                  placeholder="Describe what is in the image for readers who cannot see it"
                  maxLength={200}
                />
              </div>
              <div className="field" style={{ marginTop: 10 }}>
                <label htmlFor="post-cover-url">
                  Image URL <span className="optional">upload above, or paste an https link</span>
                </label>
                <input
                  id="post-cover-url"
                  className="input"
                  value={coverUrl}
                  onChange={(event) => setCoverUrl(event.target.value.trim())}
                  placeholder="https://… or /images/cover.jpg"
                  inputMode="url"
                  autoComplete="off"
                />
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Search and social preview</h2>
              <span className="hint">Optional. Empty fields fall back to the headline and summary.</span>
            </div>
            <div className="panel-body">
              <div className="field">
                <label htmlFor="post-seo-title">
                  SEO title <span className="optional">{seoTitleCount}/70 recommended</span>
                </label>
                <input
                  id="post-seo-title"
                  name="seo_title"
                  className="input"
                  value={seoTitle}
                  onChange={(event) => setSeoTitle(event.target.value)}
                  placeholder={title || "Headline for search engines"}
                  maxLength={75}
                  autoComplete="off"
                />
              </div>
              <div className="field">
                <label htmlFor="post-seo-desc">
                  SEO description <span className="optional">{seoDescCount}/160 recommended</span>
                </label>
                <textarea
                  id="post-seo-desc"
                  name="seo_description"
                  className="textarea"
                  value={seoDescription}
                  onChange={(event) => setSeoDescription(event.target.value)}
                  placeholder={summary || "Short description for search results and social shares"}
                  maxLength={170}
                  rows={2}
                />
              </div>
              <div className="share-preview" aria-label="Search result preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverUrl || "/images/og-vantora.png"} alt="" />
                <div style={{ minWidth: 0 }}>
                  <strong>{previewTitle}</strong>
                  <span>vantora.news › article › {previewSlug}</span>
                  <span style={{ color: "var(--muted)" }}>{previewDescription.slice(0, 120)}{previewDescription.length > 120 ? "…" : ""}</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="editor-side">
          <section className="panel">
            <div className="panel-head">
              <h2>Publish settings</h2>
            </div>
            <div className="panel-body">
              <div className="field">
                <label htmlFor="post-category">Category</label>
                <select
                  id="post-category"
                  name="category_id"
                  className="select"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  required
                >
                  {categories.length === 0 ? <option value="">No categories yet</option> : null}
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="post-author">Author</label>
                {isAdmin ? (
                  <select
                    id="post-author"
                    name="author_id"
                    className="select"
                    value={authorId}
                    onChange={(event) => setAuthorId(event.target.value)}
                    required
                  >
                    {authorOptions.length === 0 ? <option value="">No authors yet</option> : null}
                    {authorOptions.map((author) => (
                      <option key={author.id} value={author.id}>
                        {author.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input type="hidden" name="author_id" value={authorId} />
                    <select id="post-author" className="select" value={authorId} disabled>
                      {authorOptions.length === 0 ? <option value="">No linked author</option> : null}
                      {authorOptions.map((author) => (
                        <option key={author.id} value={author.id}>
                          {author.name}
                        </option>
                      ))}
                    </select>
                    <span className="hint">Your byline is linked to this author by an admin.</span>
                  </>
                )}
              </div>

              <div className="field">
                <label htmlFor="post-coins">
                  Coin tags <span className="optional">shown on cards and articles</span>
                </label>
                <div className="coin-checks" id="post-coins">
                  {COIN_TAGS.map((tag) => (
                    <label className="coin-check" key={tag} style={{ ["--coin" as string]: COIN_TAG_COLORS[tag] }}>
                      <input type="checkbox" name="coin_tags" value={tag} checked={coinTags.includes(tag)} onChange={() => toggleCoin(tag)} />
                      {tag}
                    </label>
                  ))}
                </div>
              </div>

              {role === "admin" ? (
                <>
                  <label className="check-row" htmlFor="post-featured">
                    <input
                      id="post-featured"
                      type="checkbox"
                      name="featured"
                      checked={featured}
                      onChange={(event) => setFeatured(event.target.checked)}
                    />
                    <span>
                      <strong>
                        <Star size={12} aria-hidden="true" style={{ display: "inline", marginRight: 3, verticalAlign: "-1px" }} />
                        Feature in homepage slider
                      </strong>
                      <span>Shows in the large slider once the post is published.</span>
                    </span>
                  </label>

                  <label className="check-row" htmlFor="post-sponsored">
                    <input
                      id="post-sponsored"
                      type="checkbox"
                      name="sponsored"
                      checked={sponsored}
                      onChange={(event) => setSponsored(event.target.checked)}
                    />
                    <span>
                      <strong>Sponsored post</strong>
                      <span>Adds a clear Sponsored label to cards, the slider and the article.</span>
                    </span>
                  </label>
                  {sponsored ? (
                    <div className="field" style={{ marginTop: -2 }}>
                      <label htmlFor="post-sponsor-name">
                        Sponsor name <span className="optional">shown in the label</span>
                      </label>
                      <input
                        id="post-sponsor-name"
                        name="sponsor_name"
                        className="input"
                        value={sponsorName}
                        onChange={(event) => setSponsorName(event.target.value)}
                        placeholder="e.g. Northline Pay"
                        maxLength={80}
                        autoComplete="off"
                      />
                    </div>
                  ) : null}
                </>
              ) : null}

              <div className="field" style={{ marginTop: 12 }}>
                <label htmlFor="post-schedule">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <CalendarClock size={13} aria-hidden="true" /> Schedule date and time
                  </span>
                  <span className="optional">UTC</span>
                </label>
                <input
                  id="post-schedule"
                  name="scheduled_for_local"
                  type="datetime-local"
                  className="input"
                  value={scheduledLocal}
                  onChange={(event) => setScheduledLocal(event.target.value)}
                  disabled={!isAdmin || existingStatus === "published"}
                />
                <span className="hint">
                  {existingStatus === "published"
                    ? "This post is live. Move it to drafts to schedule it again."
                    : isAdmin
                      ? "Pick a future time (UTC), then choose Schedule post. The post goes live by itself."
                      : "An admin sets the publish or schedule time."}
                </span>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Readiness</h2>
            </div>
            <div className="panel-body" style={{ display: "grid", gap: 8 }}>
              <Readiness ok={titleCount >= 3} label="Headline" />
              <Readiness ok={summaryCount >= 20} label="Summary of 20+ characters" />
              <Readiness ok={bodyHtml.replace(/<[^>]*>/g, "").trim().length >= 80} label="Story body" />
              <Readiness ok={Boolean(coverUrl)} label="Cover image" />
              <Readiness ok={coverAlt.trim().length >= 5} label="Image description" />
              <Readiness ok={Boolean(categoryId && authorId)} label="Category and author" />
              <Readiness ok={!sponsored || sponsorName.trim().length >= 2} label="Sponsor name (if sponsored)" optional={!sponsored} />
              <p className="hint" style={{ marginTop: 2 }}>
                Drafts can be saved at any time. Publishing needs every required item.
              </p>
            </div>
          </section>
        </aside>
      </div>

      <div className="editor-actions" style={{ marginTop: 18 }}>
        <div className="editor-save-state" aria-live="polite">
          {state.error ? (
            <span className="editor-save-state error">{state.error}</span>
          ) : state.ok && state.message ? (
            <span className="editor-save-state ok" style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <CheckCircle2 size={14} aria-hidden="true" /> {state.message}
              {state.previewUrl ? (
                <a href={state.previewUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                  Open preview <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : null}
            </span>
          ) : (
            <span>{isNew ? "Not saved yet." : `Last saved ${existingStatus === "draft" ? "as a draft" : existingStatus}.`}</span>
          )}
        </div>
        <div className="editor-actions-group">
          <button type="submit" data-intent="preview" className="btn btn-ghost" formNoValidate onClick={() => setIntent("preview")}>
            <Eye size={15} aria-hidden="true" /> Preview
          </button>

          {isNew || existingStatus === "draft" ? (
            <>
              <button type="submit" data-intent="save_draft" className="btn btn-ghost" onClick={() => setIntent("save_draft")}>
                <Save size={15} aria-hidden="true" /> Save draft
              </button>
              {isAdmin ? (
                <>
                  <button
                    type="submit"
                    data-intent="schedule"
                    className="btn btn-soft"
                    disabled={!canSchedule || pending}
                    title={canSchedule ? "Schedule this post" : "Pick a future schedule date and time first"}
                    formNoValidate
                    onClick={() => setIntent("schedule")}
                  >
                    <CalendarClock size={15} aria-hidden="true" /> Schedule post
                  </button>
                  <button type="submit" data-intent="publish" className="btn btn-primary" disabled={pending} onClick={() => setIntent("publish")}>
                    {pending ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                    Publish now
                  </button>
                </>
              ) : null}
            </>
          ) : null}

          {existingStatus === "scheduled" ? (
            <>
              <button type="submit" data-intent="save_draft" className="btn btn-ghost" onClick={() => setIntent("save_draft")}>
                <Save size={15} aria-hidden="true" /> Move to draft
              </button>
              <button type="submit" data-intent="schedule" className="btn btn-soft" disabled={!canSchedule || pending} title="Save a new schedule time" onClick={() => setIntent("schedule")}>
                <CalendarClock size={15} aria-hidden="true" /> Reschedule
              </button>
              <button type="submit" data-intent="publish" className="btn btn-primary" disabled={pending} onClick={() => setIntent("publish")}>
                {pending ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                Publish now
              </button>
            </>
          ) : null}

          {existingStatus === "published" && isAdmin ? (
            <>
              <button type="submit" data-intent="save_draft" className="btn btn-ghost" onClick={() => setIntent("save_draft")}>
                Unpublish to draft
              </button>
              <button type="submit" data-intent="update" className="btn btn-primary" disabled={pending} onClick={() => setIntent("update")}>
                {pending ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
                Update published post
              </button>
            </>
          ) : null}
        </div>
      </div>
    </form>
  );
}

function Readiness({ ok, label, optional = false }: { ok: boolean; label: string; optional?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: ok ? "var(--text-soft)" : optional ? "var(--muted-2)" : "var(--muted)" }}>
      <span
        aria-hidden="true"
        style={{
          width: 15,
          height: 15,
          borderRadius: "50%",
          flex: "none",
          display: "grid",
          placeItems: "center",
          background: ok ? "rgba(52,211,153,.14)" : "rgba(255,255,255,.05)",
          border: `1px solid ${ok ? "rgba(52,211,153,.45)" : "var(--line)"}`,
          color: ok ? "#6ee7b7" : "transparent",
          fontSize: 10,
          lineHeight: 1,
        }}
      >
        ✓
      </span>
      {label}
    </div>
  );
}
