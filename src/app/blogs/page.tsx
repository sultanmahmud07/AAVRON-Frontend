import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { getPublishedBlogs } from "@/lib/services/blog-service";
import { getStorefrontCms } from "@/lib/services/cms-service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getStorefrontCms();
  const brand = cms.navbar?.brandName || "ARVYNO";
  return {
    title: `Blogs & Journal — ${brand}`,
    description: `Read the latest stories, lookbooks, drop alerts, and style editorials from ${brand}.`,
  };
}

export default async function BlogsPage() {
  const [blogs, cms] = await Promise.all([
    getPublishedBlogs(24),
    getStorefrontCms(),
  ]);
  const brandName = (cms.navbar?.brandName || "ARVYNO").toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#3b0305]">
          {brandName} Editorial
        </p>
        <h1 className="mt-2.5 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold uppercase tracking-[0.05em] text-neutral-900">
          Journal &amp; Drop News
        </h1>
        <p className="mt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
          Stories behind our fabrics, seasonal lookbooks, and limited-edition release notes.
        </p>
      </div>

      {blogs.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-12 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-[#3b0305]/60 mx-auto" />
          <h2 className="font-serif text-xl font-semibold text-neutral-900">
            No Journal Posts Yet
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto">
            New editorial stories and drop announcements are coming soon. Join our Society Club below to get notified first!
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-[#3b0305] hover:bg-[#520508] text-white font-bold text-xs uppercase tracking-[0.14em] px-6 py-3"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {blogs.map((post) => (
            <Link
              key={post._id}
              href={`/blogs/${post.slug}`}
              className="group rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-xs hover:border-[#3b0305]/30 hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden">
                {post.thumbnail ? (
                  <Image
                    src={post.thumbnail}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#3b0305]/5 text-[#3b0305]/40">
                    <BookOpen className="w-8 h-8" />
                  </div>
                )}
                {post.categoryName && (
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#2c0204]/85 backdrop-blur-md text-[#f3dfb6] text-[10px] font-bold uppercase tracking-[0.16em]">
                    {post.categoryName}
                  </span>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-semibold text-neutral-900 group-hover:text-[#3b0305] transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-600 line-clamp-3 leading-relaxed">
                    {post.description || post.metaDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-3 border-t border-neutral-100">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    {post.readTime ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {post.readTime} min
                      </span>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#3b0305]">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
