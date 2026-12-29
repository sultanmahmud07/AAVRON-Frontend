import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getBlogBySlug } from "@/lib/services/blog-service";
import { getStorefrontCms } from "@/lib/services/cms-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, cms] = await Promise.all([
    getBlogBySlug(slug),
    getStorefrontCms(),
  ]);
  const brand = cms.navbar?.brandName || "ARVYNO";
  if (!post) {
    return { title: `Article Not Found — ${brand}` };
  }
  return {
    title: post.metaTitle || `${post.title} — ${brand}`,
    description: post.metaDescription || post.description,
    openGraph: post.thumbnail ? { images: [post.thumbnail] } : undefined,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post || post.isPublished === false) {
    notFound();
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#3b0305] hover:underline mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to All Journal Posts
      </Link>

      <header className="space-y-4">
        {post.categoryName && (
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#3b0305]/8 border border-[#3b0305]/20 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3b0305]">
            {post.categoryName}
          </span>
        )}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-neutral-900 leading-tight">
          {post.title}
        </h1>
        {post.description && (
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            {post.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 pt-2">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#3b0305]" />
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
          {post.readTime ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#3b0305]" />
              {post.readTime} min read
            </span>
          ) : null}
        </div>
      </header>

      {post.thumbnail && (
        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-neutral-200 my-8 shadow-md">
          <Image
            src={post.thumbnail}
            alt={post.title}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div
        className="prose prose-neutral max-w-none text-sm sm:text-base leading-relaxed text-neutral-700 [&_img]:rounded-xl [&_img]:my-6 [&_a]:text-[#3b0305] [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: post.content || "" }}
      />

      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-neutral-200 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
