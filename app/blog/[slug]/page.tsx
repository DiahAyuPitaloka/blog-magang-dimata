import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) return notFound();

  const allPosts = getAllPosts();
  const currentIndex = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;

  return (
    <div
      style={{
        backgroundImage:
          "url('/images/bg-pastel.png'), radial-gradient(circle at 12% 10%, #F4B8BD 0%, #FDF8F2 42%, #DCE3F5 100%)",
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundAttachment: "fixed",
      }}
      className="min-h-screen bg-[#FCF7F0] text-[#1A1714]"
    >
      {/* Floating Glass Navbar */}
      <div className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <header className="mx-auto flex max-w-5xl items-center justify-between rounded-2xl border border-white/80 bg-white/75 px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-md sm:px-7">
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            <span className="text-[#E60000]">diah</span>
            <span className="text-black">.</span>
            <span className="text-[#0018A8]">magang</span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E60000] hover:text-[#B80000]"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </Link>

            <span className="hidden items-center gap-2 rounded-full bg-[#E2E6F5]/90 py-1 pr-3.5 pl-1.5 text-xs font-medium text-zinc-800 sm:inline-flex">
              <span className="flex h-5 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white px-1 shadow-2xs">
                <img
                  src="/images/logo-dimata.png"
                  alt="Logo PT Dimata Sora Jayate"
                  className="h-3.5 w-auto object-contain"
                />
              </span>
              PT Dimata Sora Jayate Intern
            </span>
          </div>
        </header>
      </div>

      {/* Lembar Baca Kertas Krem */}
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <article className="rounded-[28px] border border-[#EDE3D2] bg-[#F7EFE1]/95 px-6 py-8 shadow-[0_20px_50px_-12px_rgba(63,57,49,0.16)] backdrop-blur-xs sm:px-10 sm:py-10">
          {/* Header Artikel */}
          <header>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5C5349]">
              <span className="rounded-full bg-[#1E1B18] px-3 py-1 text-white">
                {post.week}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {post.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {post.readingTime} menit baca
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#1A1714] sm:text-4xl">
              {post.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#4A433B] sm:text-base">
              {post.summary}
            </p>

            {/* Info Penulis */}
            <div className="mt-6 flex items-center gap-3 border-y border-[#E6DBC7] py-4">
              <AuthorAvatar size="md" />
              <div>
                <p className="text-sm font-bold text-[#1A1714]">
                  Ni Ketut Diah Ayu Pitaloka
                </p>
                <p className="text-xs text-[#5C5349]">
                  UI/UX & Frontend Developer Intern • PT Dimata Sora Jayate
                </p>
              </div>
            </div>

            {/* Foto Sampul Mingguan */}
            {post.coverImage && (
              <div className="mt-7 overflow-hidden rounded-2xl border border-black/5 bg-white">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            )}
          </header>

          {/* Konten Markdown (Rata Kanan Kiri) */}
          <div className="mt-8 space-y-5 text-justify text-base leading-[1.85] text-[#2B2621]">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ children }) => (
                  <h2 className="mt-10 mb-3 text-left text-2xl font-bold tracking-tight text-[#1A1714]">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mt-6 mb-2 text-left text-xl font-semibold text-[#1A1714]">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="mb-4 text-justify">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="mb-5 list-disc space-y-2 pl-6 text-justify">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-5 list-decimal space-y-2 pl-6 text-justify">
                    {children}
                  </ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-6 rounded-r-xl border-l-4 border-[#E60000] bg-white/70 py-2.5 px-4 text-justify italic text-[#4A433B]">
                    {children}
                  </blockquote>
                ),
                img: ({ src, alt }) => (
                  <figure className="my-8">
                    <img
                      src={src}
                      alt={alt || ""}
                      className="w-full rounded-2xl border border-black/5 bg-white shadow-xs"
                    />
                    {alt && (
                      <figcaption className="mt-2.5 text-center text-xs text-[#5C5349]">
                        {alt}
                      </figcaption>
                    )}
                  </figure>
                ),
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* Navigasi Minggu Sebelumnya & Berikutnya */}
          <nav className="mt-14 grid grid-cols-1 gap-4 border-t border-[#E6DBC7] pt-8 sm:grid-cols-2">
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="rounded-2xl border border-[#E6DBC7] bg-white/80 p-4 transition-colors hover:border-[#E60000] hover:bg-white"
              >
                <span className="flex items-center gap-1 text-xs font-medium text-[#5C5349]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Minggu Sebelumnya
                </span>
                <p className="mt-1 line-clamp-1 font-bold text-[#1A1714]">
                  {prevPost.week}: {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="rounded-2xl border border-[#E6DBC7] bg-white/80 p-4 text-right transition-colors hover:border-[#E60000] hover:bg-white"
              >
                <span className="flex items-center justify-end gap-1 text-xs font-medium text-[#5C5349]">
                  Minggu Berikutnya <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <p className="mt-1 line-clamp-1 font-bold text-[#1A1714]">
                  {nextPost.week}: {nextPost.title}
                </p>
              </Link>
            )}
          </nav>
        </article>
      </main>
    </div>
  );
}