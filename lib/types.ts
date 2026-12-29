export type PostStatus = "draft" | "scheduled" | "published";
export type UserRole = "admin" | "writer";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at?: string;
}

export interface Author {
  id: string;
  user_id?: string | null;
  name: string;
  slug: string;
  role_title: string;
  bio: string;
  avatar_url: string | null;
  created_at?: string;
}

export interface Video {
  id: string;
  title: string;
  youtube_id: string;
  channel: string;
  description: string;
  duration_label: string;
  featured: boolean;
  published_at: string;
  created_at?: string;
}

export interface PostRecord {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body_html: string;
  video_url?: string;
  cover_image_url: string;
  cover_image_alt: string;
  category_id: string;
  author_id: string;
  status: PostStatus;
  featured: boolean;
  sponsored: boolean;
  sponsor_name: string;
  published_at: string | null;
  scheduled_for: string | null;
  reading_minutes: number;
  seo_title: string;
  seo_description: string;
  coin_tags: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Post extends PostRecord {
  category: Category | null;
  author: Author | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  approved: boolean;
  created_at: string;
}

export interface LocalUser extends Profile {
  password_hash: string;
  password_salt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface PostView {
  id: string;
  post_id: string;
  viewed_at: string;
}

export interface PostInput {
  title: string;
  slug: string;
  summary: string;
  body_html: string;
  video_url?: string;
  cover_image_url: string;
  cover_image_alt: string;
  category_id: string;
  author_id: string;
  status: PostStatus;
  featured: boolean;
  sponsored: boolean;
  sponsor_name: string;
  published_at: string | null;
  scheduled_for: string | null;
  seo_title: string;
  seo_description: string;
  coin_tags: string[];
  reading_minutes: number;
}

export interface AuthorInput {
  name: string;
  slug: string;
  role_title: string;
  bio: string;
  avatar_url: string | null;
  user_id?: string | null;
}

export interface VideoInput {
  title: string;
  youtube_id: string;
  channel: string;
  description: string;
  duration_label: string;
  featured: boolean;
  published_at: string;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
}

// ---------------------------------------------------------------------------
// Blogger multi-source integration
// ---------------------------------------------------------------------------
export type BloggerSourceStatus = "connected" | "error" | "disabled" | "untested";

export interface BloggerSource {
  id: string;
  name: string;
  site_url: string;
  feed_url: string;
  enabled: boolean;
  status: BloggerSourceStatus;
  last_sync_at: string | null;
  last_success_at: string | null;
  last_error: string | null;
  detected_count: number;
  imported_count: number;
  failed_count: number;
  duplicate_count: number;
  checkpoint: string | null;
  created_at: string;
  updated_at: string;
}

export interface BloggerSyncRun {
  id: string;
  source_id: string;
  started_at: string;
  finished_at: string | null;
  status: "running" | "success" | "partial" | "failed";
  detected: number;
  imported: number;
  duplicates: number;
  failed: number;
  error: string | null;
  log: string[];
}

export interface BloggerImportedPost {
  id: string;
  source_id: string;
  blogger_post_id: string;
  post_id: string;
  original_url: string | null;
  imported_at: string;
  status: "imported" | "duplicate" | "failed";
  error: string | null;
}
