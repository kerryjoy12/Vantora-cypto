import {
  calculateReadingMinutes,
  isValidEmail,
  isValidSlug,
  plainText,
  sanitizePostHtml,
  slugify,
  youtubeIdFromInput,
  canonicalYoutubeUrl,
} from "@/lib/content";
import { COIN_TAGS, isCoinTag } from "@/lib/constants";
import type {
  AuthorInput,
  CategoryInput,
  PostInput,
  PostStatus,
  VideoInput,
} from "@/lib/types";

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function bool(value: unknown): boolean {
  return value === true || value === "true" || value === "on" || value === "1";
}

function stringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value.split(/[,\s]+/);
  return [];
}

function isHttpUrlOrPath(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const STATUSES: PostStatus[] = ["draft", "scheduled", "published"];

export function validatePostInput(raw: Record<string, unknown>): ValidationResult<PostInput> {
  const errors: string[] = [];

  const title = str(raw.title);
  if (title.length < 3 || title.length > 200) errors.push("Title must be between 3 and 200 characters.");

  const slugInput = str(raw.slug);
  const slug = slugInput ? slugify(slugInput) : slugify(title);
  if (!isValidSlug(slug)) errors.push("Slug must use lowercase letters, numbers and hyphens.");

  const rawStatus = str(raw.status);
  const status: PostStatus = STATUSES.includes(rawStatus as PostStatus) ? (rawStatus as PostStatus) : "draft";
  const strict = status !== "draft";

  const summary = str(raw.summary).slice(0, 600);
  if (summary.length > 500) errors.push("Summary must be 500 characters or fewer.");
  if (strict && summary.length < 20) errors.push("Add a summary of at least 20 characters before publishing or scheduling.");

  const bodyHtml = sanitizePostHtml(typeof raw.body_html === "string" ? raw.body_html : "");
  const bodyText = plainText(bodyHtml);
  if (strict && bodyText.length < 80) errors.push("Write a body of at least 80 characters before publishing or scheduling.");

  const coverImageUrl = str(raw.cover_image_url);
  if (coverImageUrl && !isHttpUrlOrPath(coverImageUrl)) errors.push("Cover image must be an uploaded file or a valid URL.");
  if (strict && !coverImageUrl) errors.push("Upload a cover image before publishing or scheduling.");

  const coverImageAlt = str(raw.cover_image_alt).slice(0, 240);
  if (strict && coverImageAlt.length < 5) errors.push("Add a short image description (alt text) before publishing or scheduling.");

  const categoryId = str(raw.category_id);
  const authorId = str(raw.author_id);
  if (!categoryId) errors.push("Choose a category.");
  if (!authorId) errors.push("Choose an author.");

  const sponsors = bool(raw.sponsored);
  const sponsorName = str(raw.sponsor_name).slice(0, 120);
  if (sponsors && sponsorName.length < 2) errors.push("Add the sponsor's name for a sponsored post.");

  let scheduledFor: string | null = null;
  if (status === "scheduled") {
    const candidate = str(raw.scheduled_for);
    const date = new Date(candidate);
    if (!candidate || Number.isNaN(date.getTime())) {
      errors.push("Choose a valid schedule date and time.");
    } else if (date.getTime() <= Date.now() + 30_000) {
      errors.push("Schedule time must be in the future (UTC).");
    } else {
      scheduledFor = date.toISOString();
    }
  }

  const videoInput = str(raw.video_url);
  let videoUrl = "";
  if (videoInput) {
    const youtubeId = youtubeIdFromInput(videoInput);
    if (!youtubeId) errors.push("Video embed must be a valid YouTube link or 11-character video ID.");
    else videoUrl = canonicalYoutubeUrl(youtubeId);
  }

  const coinTags = Array.from(
    new Set(
      stringList(raw.coin_tags)
        .map((tag) => tag.toUpperCase().replace(/[^A-Z]/g, ""))
        .filter(Boolean),
    ),
  );
  const badTag = coinTags.find((tag) => !isCoinTag(tag));
  if (badTag) errors.push(`Unknown coin tag "${badTag}". Allowed tags: ${COIN_TAGS.join(", ")}.`);

  let seoTitle = str(raw.seo_title).slice(0, 200);
  let seoDescription = str(raw.seo_description).slice(0, 400);
  if (seoTitle.length > 75) errors.push("SEO title must be 75 characters or fewer.");
  if (seoDescription.length > 170) errors.push("SEO description must be 170 characters or fewer.");
  if (!seoTitle) seoTitle = title.slice(0, 70);
  if (!seoDescription) seoDescription = summary.slice(0, 160);

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    data: {
      title,
      slug,
      summary,
      body_html: bodyHtml,
      video_url: videoUrl,
      cover_image_url: coverImageUrl,
      cover_image_alt: coverImageAlt,
      category_id: categoryId,
      author_id: authorId,
      status,
      featured: bool(raw.featured),
      sponsored: sponsors,
      sponsor_name: sponsors ? sponsorName : "",
      published_at: null,
      scheduled_for: scheduledFor,
      reading_minutes: calculateReadingMinutes(bodyHtml),
      seo_title: seoTitle,
      seo_description: seoDescription,
      coin_tags: coinTags.filter((tag) => isCoinTag(tag)),
    },
  };
}

export function validateCategoryInput(raw: Record<string, unknown>): ValidationResult<CategoryInput> {
  const errors: string[] = [];
  const name = str(raw.name);
  if (name.length < 2 || name.length > 60) errors.push("Category name must be between 2 and 60 characters.");
  const slug = slugify(str(raw.slug) || name);
  if (!isValidSlug(slug)) errors.push("Slug must use lowercase letters, numbers and hyphens.");
  const description = str(raw.description).slice(0, 400);
  if (errors.length) return { ok: false, errors };
  return { ok: true, data: { name, slug, description } };
}

export function validateAuthorInput(raw: Record<string, unknown>): ValidationResult<AuthorInput> {
  const errors: string[] = [];
  const name = str(raw.name);
  if (name.length < 2 || name.length > 100) errors.push("Author name must be between 2 and 100 characters.");
  const slug = slugify(str(raw.slug) || name);
  if (!isValidSlug(slug)) errors.push("Slug must use lowercase letters, numbers and hyphens.");
  const roleTitle = str(raw.role_title).slice(0, 100);
  const bio = str(raw.bio).slice(0, 1200);
  const avatarInput = str(raw.avatar_url);
  const avatarUrl = avatarInput || null;
  if (avatarUrl && !isHttpUrlOrPath(avatarUrl)) errors.push("Avatar must be a valid URL or an uploaded image.");
  const userId = str(raw.user_id) || null;
  if (errors.length) return { ok: false, errors };
  return { ok: true, data: { name, slug, role_title: roleTitle, bio, avatar_url: avatarUrl, user_id: userId } };
}

export function validateVideoInput(raw: Record<string, unknown>): ValidationResult<VideoInput> {
  const errors: string[] = [];
  const title = str(raw.title);
  if (title.length < 3 || title.length > 200) errors.push("Video title must be between 3 and 200 characters.");
  const youtubeId = youtubeIdFromInput(str(raw.youtube_id) || str(raw.youtube_url));
  if (!youtubeId) errors.push("Enter a valid YouTube link or 11-character video ID.");
  const channel = str(raw.channel).slice(0, 100);
  const description = str(raw.description).slice(0, 1200);
  const durationLabel = str(raw.duration_label).slice(0, 30);
  const dateInput = str(raw.published_at);
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) errors.push("Published date is not valid.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      title,
      youtube_id: youtubeId!,
      channel,
      description,
      duration_label: durationLabel,
      featured: bool(raw.featured),
      published_at: date.toISOString(),
    },
  };
}

export function validateEmail(raw: unknown): ValidationResult<string> {
  const email = str(raw).toLowerCase();
  if (!isValidEmail(email)) return { ok: false, errors: ["Enter a valid email address."] };
  return { ok: true, data: email };
}
