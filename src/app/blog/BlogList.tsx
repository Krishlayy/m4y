"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, User } from "lucide-react";
import Link from "next/link";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  categories: unknown;
  authorName: string | null;
  readingTime?: string | null;
  status: string;
  publishDate: Date | null;
};

export default function BlogList({ posts }: { posts: BlogPost[] }) {
  if (!posts || posts.length === 0) {
    return (
      <div className="bg-white border-4 border-black p-12 text-center shadow-[8px_8px_0_#000]">
        <h3 className="text-2xl font-black uppercase mb-2">No articles yet</h3>
        <p className="font-bold text-black/70">Check back soon for new engineering guides.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {posts.map((post, index) => {
        const category =
          Array.isArray(post.categories) && post.categories.length > 0
            ? String(post.categories[0])
            : "Technology";
        return (
          <motion.article
            key={post.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: (index % 2) * 0.08 }}
            className="bg-white border-4 border-black p-8 sm:p-10 shadow-[8px_8px_0_#000] flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b-4 border-black/15">
                <span className="px-3 py-1 bg-[#FFD700] text-black border-2 border-black font-black text-xs uppercase tracking-wider">
                  {category}
                </span>
                <span className="font-black text-xs uppercase text-black/55">
                  {post.publishDate
                    ? new Date(post.publishDate).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })
                    : "Published"}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3 leading-tight hover:text-[#FF3B00] transition-colors">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>

              <p className="font-bold text-base text-black/75 leading-relaxed">
                {post.excerpt}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t-4 border-black/15">
              <div className="flex items-center gap-4 text-xs font-black uppercase text-black/65">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#FF3B00]" />
                  {post.authorName || "M4Y Team"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-black" />
                  {post.readingTime || "5 min read"}
                </span>
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1.5 font-black text-sm uppercase hover:text-[#FF3B00] transition-colors"
              >
                Read
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
