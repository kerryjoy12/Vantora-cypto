"use server";

import { redirect } from "next/navigation";
import { getApprovedUser } from "@/lib/auth";
import { parseBloggerXml, isBloggerXml } from "@/lib/blogger/parse";
import { savePreview, clearPreview } from "@/lib/blogger/storage";
import { getCategories } from "@/lib/data/public";
import { matchCategory, extractCoinTags } from "@/lib/blogger/match";
import { plainText } from "@/lib/content";
import { importBloggerPosts } from "@/lib/blogger/import";

export async function uploadBloggerXmlAction(formData: FormData): Promise<void> {
  const user = await getApprovedUser();
  if (!user || user.role !== "admin") redirect("/admin/login");

  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("No file uploaded.");
  if (file.size === 0) throw new Error("The file is empty.");
  if (file.size > 25 * 1024 * 1024) throw new Error("File is too large (max 25 MB).");

  const text = await file.text();
  if (!isBloggerXml(text)) throw new Error("This does not look like a Blogger export (Atom feed).");

  const posts = parseBloggerXml(text);
  if (posts.length === 0) throw new Error("No posts found in the file.");

  const categories = await getCategories();

  const previewPosts = posts.map((p) => {
    const { categoryId, unmatchedLabels } = matchCategory(p.labels, categories, {
      title: p.title,
      body: plainText(p.content),
    });
    const cat = categories.find((c) => c.id === categoryId);
    return {
      bloggerId: p.bloggerId,
      title: p.title,
      status: p.status,
      trashed: p.trashed,
      author: p.author,
      published: p.published,
      created: p.created,
      updated: p.updated,
      labels: p.labels,
      filename: p.filename,
      bloggerUrl: p.bloggerUrl,
      images: p.images,
      coverImage: p.images[0]?.src ?? null,
      contentLength: p.content.length,
      summary: (p.metaDescription || "").slice(0, 200),
      matchedCategoryId: categoryId,
      matchedCategoryName: cat?.name ?? null,
      unmatchedLabels,
      coinTags: extractCoinTags(p.labels),
    };
  });

  await savePreview({ fileName: file.name, posts: previewPosts, rawPosts: posts, uploadedAt: new Date().toISOString() });
  redirect("/admin/migration/preview");
}

export async function clearPreviewAction(): Promise<void> {
  const user = await getApprovedUser();
  if (!user || user.role !== "admin") redirect("/admin/login");
  await clearPreview();
  redirect("/admin/migration");
}

export async function importSelectedAction(formData: FormData): Promise<void> {
  const user = await getApprovedUser();
  if (!user || user.role !== "admin") redirect("/admin/login");

  const ids = formData.getAll("selected").map(String);
  if (ids.length === 0) throw new Error("Select at least one article to import.");

  await importBloggerPosts(user.id, ids);
  redirect("/admin/migration/results");
}
