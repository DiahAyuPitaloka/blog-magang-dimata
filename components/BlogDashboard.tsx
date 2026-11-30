"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { BlogPost } from "@/lib/posts";
import AuthorAvatar from "@/components/AuthorAvatar";
import {
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Search,
  LayoutGrid,
  List,
  GraduationCap,
  Briefcase,
  MapPin,
  Layers,
  ExternalLink,
  Calendar,
  MoreHorizontal,
  PlusCircle,
  Bookmark,
  Share,
  ArrowRightCircle,
  Menu,
} from "lucide-react";

interface Props {
  posts: BlogPost[];
}

function CoverPhoto({
  src,
  alt,
  className = "",
  fallbackLabel = "Dokumentasi Magang",
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-900 text-white/80 ${className}`}
      >
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setImgError(true)}
      className={className}
    />
  );
}

function parseDateBadge(dateStr: string) {
  const cleanDate = (dateStr || "").trim();

  const monthsShort = [
    "JANUARI",
    "FEBRUARI",
    "MARET",
    "APRIL",
    "MEI",
    "JUNI",
    "JULI",
    "AGUSTUS",
    "SEPTEMBER",
    "OKTOBER",
    "NOVEMBER",
    "DESEMBER",
  ];

  // 1. Format ISO: 2026-08-26
  const isoMatch = cleanDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIdx = Math.max(0, Math.min(11, parseInt(isoMatch[2], 10) - 1));
    const day = isoMatch[3].padStart(2, "0");
    return {
      centerBig: day,
      monthLabel: monthsShort[monthIdx],
      yearBar: year,
    };
  }

  // 2. Format rentang lintas bulan: "28 September – 3 Oktober 2026" atau "28 September - 3 Oktober 2026"
  const crossMonthMatch = cleanDate.match(
    /^(\d{1,2})\s+([A-Za-z]+)\s*[-–]\s*\d{1,2}(?:\s+[A-Za-z]+)?\s+(\d{4})$/
  );
  if (crossMonthMatch) {
    return {
      centerBig: crossMonthMatch[1].padStart(2, "0"),
      monthLabel: crossMonthMatch[2].toUpperCase(),
      yearBar: crossMonthMatch[3],
    };
  }

  // 3. Format tanggal atau rentang di bulan yang sama: "26 - 29 Agustus 2026" atau "26 Agustus 2026"
  const sameMonthMatch = cleanDate.match(
    /^(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\s+([A-Za-z]+)\s+(\d{4})$/
  );
  if (sameMonthMatch) {
    return {
      centerBig: sameMonthMatch[1].padStart(2, "0"),
      monthLabel: sameMonthMatch[2].toUpperCase(),
      yearBar: sameMonthMatch[3],
    };
  }

  // 4. Fallback aman jika format berbeda
  const yearOnly = cleanDate.match(/\b(20\d{2})\b/);
  const dayOnly = cleanDate.match(/\b(\d{1,2})\b/);
  const monthOnly = cleanDate.match(
    /\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/i
  );

  return {
    centerBig: dayOnly ? dayOnly[1].padStart(2, "0") : "01",
    monthLabel: monthOnly ? monthOnly[1].toUpperCase() : "MAGANG",
    yearBar: yearOnly ? yearOnly[1] : "2026",
  };
}

export default function BlogDashboard({ posts }: Props) {
  const [dark, setDark] = useState(false);
  const [activeNav, setActiveNav] = useState<"blog" | "about">("blog");
  const [activeSection, setActiveSection] = useState<
    "summary" | "highlights" | "archive"
  >("summary");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [memoTwoCols, setMemoTwoCols] = useState(true);

  const summarySectionRef = useRef<HTMLElement | null>(null);
  const deckSectionRef = useRef<HTMLElement | null>(null);
  const archiveSectionRef = useRef<HTMLElement | null>(null);

  const scrollToSection = (section: "summary" | "highlights" | "archive") => {
    setActiveNav("blog");
    setActiveSection(section);

    const targetRef =
      section === "summary"
        ? summarySectionRef
        : section === "highlights"
        ? deckSectionRef
        : archiveSectionRef;

    setTimeout(() => {
      targetRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  // Urutan kronologis (Week 01 -> Week 14) untuk Papan Sticky Note
  const chronologicalPosts = [...posts];

  // Urutan terbaru di depan (Week 14 -> Week 01) untuk Carousel & Arsip
  const sortedPosts = [...posts].reverse();

  const [activeSlide, setActiveSlide] = useState(0);

  const handlePrevSlide = () => {
    if (sortedPosts.length === 0) return;
    setActiveSlide(
      (prev) => (prev - 1 + sortedPosts.length) % sortedPosts.length
    );
  };

  const handleNextSlide = () => {
    if (sortedPosts.length === 0) return;
    setActiveSlide((prev) => (prev + 1) % sortedPosts.length);
  };

  const deckOffsets = [-2, -1, 0, 1, 2];

  // Filter arsip blog mingguan berdasarkan pencarian
  const filteredPosts = sortedPosts.filter((post) => {
    return (
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.week.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.date.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div
      style={
        dark
          ? undefined
          : {
              backgroundImage:
                "url('/images/bg-pastel.png'), radial-gradient(circle at 12% 10%, #F4B8BD 0%, #FDF8F2 42%, #DCE3F5 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center top",
              backgroundAttachment: "fixed",
            }
      }
      className={`min-h-screen scroll-smooth transition-colors duration-300 ${
        dark ? "bg-[#0B0F17] text-zinc-100" : "bg-[#FCF7F0] text-[#1A1714]"
      }`}
    >
      {/* FLOATING GLASSMORPHIC PILL NAVBAR */}
      <div className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <header
          className={`mx-auto max-w-6xl rounded-2xl border px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-md transition-colors sm:px-7 ${
            dark
              ? "border-zinc-800/90 bg-[#141923]/85"
              : "border-white/80 bg-white/75"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Brand Logo Text */}
            <button
              onClick={() => scrollToSection("summary")}
              className="shrink-0 text-left text-lg font-extrabold tracking-tight"
            >
              <span className="text-[#E60000]">diah</span>
              <span className={dark ? "text-white" : "text-black"}>.</span>
              <span className={dark ? "text-[#4F7CFF]" : "text-[#0018A8]"}>
                magang
              </span>
            </button>

            {/* Right Group: Section Links + Tentang Saya + Intern Pill + Switch */}
            <div className="flex items-center gap-4 lg:gap-6">
              <nav className="hidden items-center gap-5 md:flex">
                <button
                  onClick={() => scrollToSection("summary")}
                  className={`text-xs font-semibold transition-colors lg:text-sm ${
                    activeNav === "blog" && activeSection === "summary"
                      ? "text-[#E60000]"
                      : dark
                      ? "text-zinc-400 hover:text-white"
                      : "text-zinc-700 hover:text-zinc-950"
                  }`}
                >
                  Ringkasan Kegiatan Per Minggu
                </button>

                <button
                  onClick={() => scrollToSection("highlights")}
                  className={`text-xs font-semibold transition-colors lg:text-sm ${
                    activeNav === "blog" && activeSection === "highlights"
                      ? "text-[#E60000]"
                      : dark
                      ? "text-zinc-400 hover:text-white"
                      : "text-zinc-700 hover:text-zinc-950"
                  }`}
                >
                  Sorotan Mingguan
                </button>

                <button
                  onClick={() => scrollToSection("archive")}
                  className={`text-xs font-semibold transition-colors lg:text-sm ${
                    activeNav === "blog" && activeSection === "archive"
                      ? "text-[#E60000]"
                      : dark
                      ? "text-zinc-400 hover:text-white"
                      : "text-zinc-700 hover:text-zinc-950"
                  }`}
                >
                  Arsip Laporan
                </button>

                <button
                  onClick={() => {
                    setActiveNav("about");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`text-xs font-semibold transition-colors lg:text-sm ${
                    activeNav === "about"
                      ? "text-[#E60000]"
                      : dark
                      ? "text-zinc-400 hover:text-white"
                      : "text-zinc-700 hover:text-zinc-950"
                  }`}
                >
                  Tentang Saya
                </button>
              </nav>

              {/* Pill Badge dengan Logo PT Dimata Sora Jayate */}
              <span
                className={`hidden items-center gap-2 rounded-full py-1 pr-3.5 pl-1.5 text-xs font-medium xl:inline-flex ${
                  dark
                    ? "bg-zinc-800/90 text-zinc-200 ring-1 ring-zinc-700"
                    : "bg-[#E2E6F5]/90 text-zinc-800"
                }`}
              >
                <span className="flex h-5 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white px-1 shadow-2xs">
                  <img
                    src="/images/logo-dimata.png"
                    alt="Logo PT Dimata Sora Jayate"
                    className="h-3.5 w-auto object-contain"
                  />
                </span>
                PT Dimata Sora Jayate Intern
              </span>

              {/* Pill Theme Switch */}
              <button
                onClick={() => setDark(!dark)}
                aria-label="Ganti Mode Tampilan"
                className={`relative flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  dark ? "bg-[#E60000]" : "bg-[#3A3E4B]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full bg-white text-zinc-800 shadow-xs transition-transform duration-300 ${
                    dark ? "translate-x-5" : "translate-x-0"
                  }`}
                >
                  {dark ? (
                    <Sun className="h-3 w-3 text-amber-500" />
                  ) : (
                    <Moon className="h-3 w-3 text-zinc-700" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Navigasi Mobile */}
          <div
            className={`mt-2.5 flex flex-wrap justify-center gap-x-5 gap-y-1.5 border-t pt-2 text-[11px] font-semibold md:hidden ${
              dark ? "border-zinc-800" : "border-zinc-200/60"
            }`}
          >
            <button
              onClick={() => scrollToSection("summary")}
              className={
                activeNav === "blog" && activeSection === "summary"
                  ? "text-[#E60000]"
                  : ""
              }
            >
              Ringkasan Kegiatan Per Minggu
            </button>
            <button
              onClick={() => scrollToSection("highlights")}
              className={
                activeNav === "blog" && activeSection === "highlights"
                  ? "text-[#E60000]"
                  : ""
              }
            >
              Sorotan Mingguan
            </button>
            <button
              onClick={() => scrollToSection("archive")}
              className={
                activeNav === "blog" && activeSection === "archive"
                  ? "text-[#E60000]"
                  : ""
              }
            >
              Arsip Laporan
            </button>
            <button
              onClick={() => {
                setActiveNav("about");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={activeNav === "about" ? "text-[#E60000]" : ""}
            >
              Tentang Saya
            </button>
          </div>
        </header>
      </div>

      {/* ========================================================= */}
      {/* VIEW 1: BLOG MINGGUAN                                     */}
      {/* ========================================================= */}
      {activeNav === "blog" && (
        <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6">
          {/* 1. PAPAN STICKY NOTE / MINIMAL PAPER MEMO BOARD */}
          <section
            ref={summarySectionRef}
            id="ringkasan-kegiatan-per-minggu"
            className="mx-auto max-w-[740px] scroll-mt-24"
          >
            <div
              className={`relative rounded-[28px] border px-7 py-7 transition-all sm:px-10 sm:py-8 ${
                dark
                  ? "border-[#332E25] bg-[#1C1A16]/95 text-[#F3ECE0] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)]"
                  : "border-[#EDE3D2] bg-[#F7EFE1]/95 text-[#1E1B18] shadow-[0_20px_50px_-12px_rgba(63,57,49,0.16)] backdrop-blur-xs"
              }`}
            >
              {/* Baris Ikon Atas */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Calendar
                    className={`h-4 w-4 ${
                      dark ? "text-[#C7BFA9]" : "text-[#4A433B]"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                      dark ? "text-[#A99F8E]" : "text-[#5C5349]"
                    }`}
                  >
                    CATATAN AGENDA MAGANG • {chronologicalPosts.length} MINGGU
                  </span>
                </div>

                {/* Tombol (...) Pojok Kanan Atas */}
                <button
                  type="button"
                  onClick={() => setMemoTwoCols(!memoTwoCols)}
                  title={
                    memoTwoCols
                      ? "Ubah menjadi daftar 1 kolom"
                      : "Ubah menjadi daftar 2 kolom"
                  }
                  aria-label="Ubah Tata Letak Papan"
                  className={`rounded-lg p-1.5 transition-colors ${
                    dark
                      ? "text-[#C7BFA9] hover:bg-[#2A261F] hover:text-white"
                      : "text-[#4A433B] hover:bg-[#EDE3D2]"
                  }`}
                >
                  <MoreHorizontal className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              {/* Judul Utama Papan Memo */}
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-[26px]">
                Ringkasan Kegiatan 
              </h1>

              {/* Daftar Kegiatan Per Minggu */}
              <div
                className={`mt-6 grid grid-cols-1 gap-x-8 gap-y-2.5 ${
                  memoTwoCols ? "sm:grid-cols-2" : "sm:grid-cols-1"
                }`}
              >
                {chronologicalPosts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className="group flex items-baseline gap-1.5 py-0.5 text-[13.5px] leading-relaxed"
                  >
                    <span
                      className={`shrink-0 font-bold ${
                        dark ? "text-[#F3ECE0]" : "text-[#1A1714]"
                      }`}
                    >
                      {post.week}
                    </span>
                    <span
                      className={dark ? "text-[#8C8272]" : "text-[#5C5349]"}
                    >
                      —
                    </span>
                    <span
                      className={`truncate font-normal transition-colors ${
                        dark
                          ? "text-[#D8CEBE] group-hover:text-white"
                          : "text-[#2B2621] group-hover:text-[#E60000]"
                      }`}
                    >
                      {post.title}
                    </span>
                  </Link>
                ))}
              </div>

              {/* Baris 5 Ikon Hiasan Bawah (Nonaktif / Hiasan Saja) */}
              <div
                aria-hidden="true"
                className={`pointer-events-none mt-9 flex select-none items-center justify-between px-1 sm:px-4 ${
                  dark ? "text-[#C7BFA9]" : "text-[#3E3832]"
                }`}
              >
                <span className="p-1.5">
                  <PlusCircle className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <span className="p-1.5">
                  <Bookmark className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <span className="p-1.5">
                  <Share className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <span className="p-1.5">
                  <ArrowRightCircle className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <span className="p-1.5">
                  <Menu className="h-5 w-5" strokeWidth={1.5} />
                </span>
              </div>
            </div>
          </section>

          {/* 2. INTERACTIVE 5-CARD CREAM-FRAMED JOURNEY DECK */}
          {sortedPosts.length > 0 && (
            <section
              ref={deckSectionRef}
              id="sorotan-mingguan"
              className="mt-14 scroll-mt-24 overflow-hidden py-4"
            >
              <div className="mx-auto max-w-2xl text-center">
                <p
                  className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                    dark ? "text-zinc-400" : "text-[#2B2621]"
                  }`}
                >
                  SOROTAN MINGGUAN
                </p>

                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-[32px]">
                  Jelajahi Sorotan Minggu Magangku
                </h2>
              </div>

              {/* 5 Kartu Bertingkat Berbingkai Kertas Krem */}
              <div className="relative mt-8 flex items-center justify-center">
                {deckOffsets.map((offset) => {
                  const total = sortedPosts.length;
                  const targetIndex =
                    (((activeSlide + offset) % total) + total) % total;
                  const post = sortedPosts[targetIndex];
                  const isCenter = offset === 0;
                  const isInner = Math.abs(offset) === 1;

                  const frameClasses = isCenter
                    ? "z-30 w-[275px] sm:w-[320px] p-2.5 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.22)] scale-100 opacity-100"
                    : isInner
                    ? "hidden sm:block z-20 w-[230px] md:w-[255px] -mx-6 p-2 shadow-lg scale-[0.93] opacity-95 hover:opacity-100 cursor-pointer"
                    : "hidden lg:block z-10 w-[200px] -mx-8 p-2 shadow-md scale-[0.85] opacity-90 hover:opacity-100 cursor-pointer";

                  const cardBody = (
                    <>
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-black/5 bg-white dark:bg-zinc-900">
                        <CoverPhoto
                          src={post.coverImage}
                          alt={post.title}
                          fallbackLabel={post.week}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="px-1 pt-2.5 pb-1 text-center">
                        <p
                          className={`truncate font-bold tracking-tight ${
                            isCenter
                              ? "text-xs sm:text-sm"
                              : "text-[11px] sm:text-xs"
                          }`}
                        >
                          Laporan Mingguan - {post.week}
                        </p>
                      </div>
                    </>
                  );

                  if (isCenter) {
                    return (
                      <Link
                        key={`${offset}-${post.slug}`}
                        href={`/blog/${post.slug}`}
                        className={`group relative shrink-0 rounded-2xl border transition-all duration-500 ${
                          dark
                            ? "border-[#332E25] bg-[#1C1A16] text-[#F3ECE0]"
                            : "border-[#E7DEC8] bg-[#F7EFE1] text-[#1A1714]"
                        } ${frameClasses}`}
                      >
                        {cardBody}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={`${offset}-${post.slug}`}
                      onClick={() => setActiveSlide(targetIndex)}
                      className={`group relative shrink-0 rounded-2xl border transition-all duration-500 ${
                        dark
                          ? "border-[#332E25] bg-[#1C1A16]/95 text-[#F3ECE0]"
                          : "border-[#E7DEC8] bg-[#F7EFE1]/95 text-[#1A1714]"
                      } ${frameClasses}`}
                    >
                      {cardBody}
                    </div>
                  );
                })}
              </div>

              {/* Tombol Panah Kiri & Kanan */}
              <div className="mt-7 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Minggu Sebelumnya"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-2xs transition-all ${
                    dark
                      ? "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-white hover:text-white"
                      : "border-zinc-200/90 bg-white/90 text-zinc-700 hover:bg-white hover:text-black"
                  }`}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Minggu Berikutnya"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-2xs transition-all ${
                    dark
                      ? "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-white hover:text-white"
                      : "border-zinc-200/90 bg-white/90 text-zinc-700 hover:bg-white hover:text-black"
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* 3. ARSIP LENGKAP LAPORAN MINGGUAN */}
          <section
            ref={archiveSectionRef}
            id="arsip-laporan"
            className="mt-14 scroll-mt-24"
          >
            {/* Baris Header & 2 Kontrol Kanan (Search + List/Grid) */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Arsip Laporan ({posts.length} Minggu)
              </h2>

              <div className="flex items-center gap-2.5">
                {/* 1. Kolom Pencarian */}
                <div className="relative w-48 sm:w-56">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Cari minggu / tanggal..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full rounded-full border py-1.5 pr-3 pl-8 text-xs font-medium outline-none transition-colors ${
                      dark
                        ? "border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                        : "border-white/90 bg-white/80 text-zinc-900 placeholder:text-zinc-400 backdrop-blur-xs focus:bg-white"
                    }`}
                  />
                </div>

                {/* 2. Tombol Toggle List / Grid */}
                <div
                  className={`flex shrink-0 rounded-xl border p-0.5 ${
                    dark
                      ? "border-zinc-800 bg-zinc-900"
                      : "border-white/90 bg-white/80 backdrop-blur-xs"
                  }`}
                >
                  <button
                    onClick={() => setViewMode("list")}
                    aria-label="Tampilan Daftar Panjang"
                    className={`rounded-lg p-1.5 transition-colors ${
                      viewMode === "list"
                        ? dark
                          ? "bg-zinc-700 text-white"
                          : "bg-[#1E1B18] text-white"
                        : "text-zinc-500 hover:text-zinc-800"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode("grid")}
                    aria-label="Tampilan Grid"
                    className={`rounded-lg p-1.5 transition-colors ${
                      viewMode === "grid"
                        ? dark
                          ? "bg-zinc-700 text-white"
                          : "bg-[#1E1B18] text-white"
                        : "text-zinc-500 hover:text-zinc-800"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {viewMode === "list" ? (
              /* TAMPILAN DAFTAR PANJANG HORIZONTAL */
              <div
                className={`mt-7 divide-y rounded-[28px] border px-5 py-2 sm:px-9 sm:py-4 ${
                  dark
                    ? "divide-zinc-800/90 border-[#332E25] bg-[#1C1A16]/90"
                    : "divide-[#E5DAC7] border-[#EDE3D2] bg-white/85 shadow-[0_20px_50px_-12px_rgba(63,57,49,0.12)] backdrop-blur-md"
                }`}
              >
                {filteredPosts.map((post) => {
                  const badge = parseDateBadge(post.date);

                  return (
                    <div
                      key={post.slug}
                      className="group flex flex-col justify-between gap-6 py-7 sm:flex-row sm:items-center"
                    >
                      {/* KIRI + TENGAH */}
                      <div className="flex items-start gap-5 sm:gap-7">
                        {/* KOTAK TANGGAL PERSEGI SIKU TAJAM (rounded-none) */}
                        <div className="w-[78px] shrink-0 overflow-hidden rounded-none border border-black/15 text-center shadow-2xs dark:border-zinc-700">
                          <div
                            className={`px-2 py-3 ${
                              dark ? "bg-[#26221C]" : "bg-[#F5EFE6]"
                            }`}
                          >
                            <p
                              className={`text-2xl font-extrabold leading-none ${
                                dark ? "text-white" : "text-[#2A211B]"
                              }`}
                            >
                              {badge.centerBig}
                            </p>
                            <p
                              className={`mt-1.5 text-[10px] font-bold uppercase tracking-wider ${
                                dark ? "text-zinc-300" : "text-[#6E6459]"
                              }`}
                            >
                              {badge.monthLabel}
                            </p>
                          </div>

                          <div
                            className={`py-1.5 text-[11px] font-extrabold tracking-wider text-white ${
                              dark ? "bg-[#E60000]" : "bg-[#2C211B]"
                            }`}
                          >
                            {badge.yearBar}
                          </div>
                        </div>

                        {/* Kolom Tengah */}
                        <div className="min-w-0 flex-1">
                          <div
                            className={`flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] ${
                              dark ? "text-zinc-400" : "text-[#7A7065]"
                            }`}
                          >
                            <span>
                              {post.tags.length > 0
                                ? post.tags.join(" • ")
                                : "LAPORAN MAGANG"}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 text-[#8C583A] dark:text-[#FF8A65]">
                              <Calendar className="h-3 w-3" />
                              {post.date}
                            </span>
                          </div>

                          <Link href={`/blog/${post.slug}`}>
                            <h3 className="mt-1.5 text-lg font-extrabold leading-snug tracking-tight transition-colors group-hover:text-[#8C583A] dark:group-hover:text-[#FF453A] sm:text-xl">
                              {post.title}
                            </h3>
                          </Link>

                          <p
                            className={`mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed sm:text-sm ${
                              dark ? "text-zinc-400" : "text-[#5C5349]"
                            }`}
                          >
                            {post.summary}
                          </p>

                          {/* Tautan Baca Laporan Bergaris Bawah */}
                          <div className="mt-3.5">
                            <Link
                              href={`/blog/${post.slug}`}
                              className={`text-xs font-semibold underline underline-offset-4 transition-colors ${
                                dark
                                  ? "text-zinc-300 hover:text-white"
                                  : "text-[#4A433B] hover:text-black"
                              }`}
                            >
                              Baca Laporan
                            </Link>
                          </div>
                        </div>
                      </div>

                      {/* KANAN: Foto Dokumentasi Bergaya Potongan Tiket */}
                      <Link
                        href={`/blog/${post.slug}`}
                        className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg border border-black/10 bg-white shadow-xs sm:h-36 sm:w-64 md:w-72"
                      >
                        <CoverPhoto
                          src={post.coverImage}
                          alt={post.title}
                          fallbackLabel={post.week}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Lekukan Setengah Lingkaran di Sisi Kanan Seperti Tiket */}
                        <span
                          className={`pointer-events-none absolute top-1/2 -right-3 hidden h-6 w-6 -translate-y-1/2 rounded-full sm:block ${
                            dark ? "bg-[#1C1A16]" : "bg-[#FBF8F3]"
                          }`}
                        />

                        {/* Badge Minggu di Pojok Kiri Atas Foto */}
                        <span className="absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                          {post.week}
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* TAMPILAN GRID */
              <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className={`group flex flex-col rounded-2xl border p-3.5 transition-all duration-300 hover:-translate-y-1 ${
                      dark
                        ? "border-[#332E25] bg-[#1C1A16]/90 hover:border-[#524A3C]"
                        : "border-[#EDE3D2] bg-[#F7EFE1]/95 shadow-[0_10px_28px_-10px_rgba(63,57,49,0.12)] backdrop-blur-xs hover:shadow-md"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-black/5 bg-white dark:bg-zinc-900">
                      <CoverPhoto
                        src={post.coverImage}
                        alt={post.title}
                        fallbackLabel={post.week}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-zinc-900 shadow-xs">
                        {post.week}
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-1 flex-col justify-between px-1">
                      <div>
                        <h3 className="line-clamp-2 text-base font-bold leading-snug transition-colors group-hover:text-[#E60000]">
                          {post.title}
                        </h3>

                        <p
                          className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                            dark ? "text-zinc-400" : "text-[#5C5349]"
                          }`}
                        >
                          {post.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 text-xs font-medium dark:border-white/5">
                        <div className="flex items-center gap-2">
                          <AuthorAvatar size="xs" />
                          <span
                            className={
                              dark ? "text-zinc-300" : "text-[#3E3832]"
                            }
                          >
                            Diah Ayu • {post.date}
                          </span>
                        </div>
                        <span className="font-bold text-[#E60000]">
                          Baca →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ========================================================= */}
      {/* VIEW 2: TENTANG SAYA (GAYA KARTU MEMO KREM SENADA)        */}
      {/* ========================================================= */}
      {activeNav === "about" && (
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div
            className={`rounded-[28px] border p-7 sm:p-10 ${
              dark
                ? "border-[#332E25] bg-[#1C1A16]/95 text-[#F3ECE0]"
                : "border-[#EDE3D2] bg-[#F7EFE1]/95 text-[#1E1B18] shadow-[0_20px_50px_-12px_rgba(63,57,49,0.16)] backdrop-blur-xs"
            }`}
          >
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <AuthorAvatar size="lg" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E60000]">
                  Profil Mahasiswa Magang
                </span>
                <h1 className="mt-0.5 text-2xl font-extrabold">
                  Ni Ketut Diah Ayu Pitaloka
                </h1>
                <p
                  className={`mt-1 text-sm ${
                    dark ? "text-zinc-400" : "text-[#5C5349]"
                  }`}
                >
                  Mahasiswa S1 Ilmu Komputer • Universitas Pendidikan Ganesha
                  (Undiksha)
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className={`rounded-2xl border p-5 ${
                  dark
                    ? "border-[#332E25] bg-[#25221C]"
                    : "border-[#E6DBC7] bg-white/80"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  <GraduationCap className="h-4 w-4" />
                  Identitas Akademik
                </div>
                <p className="mt-2 font-bold">NIM: 2315101059</p>
                <p
                  className={`mt-1 text-sm ${
                    dark ? "text-zinc-400" : "text-[#5C5349]"
                  }`}
                >
                  Fakultas Teknik dan Kejuruan, Jurusan Teknik Informatika, Prodi S1 Ilmu Komputer, Undiksha Singaraja
                </p>
              </div>

              <div
                className={`rounded-2xl border p-5 ${
                  dark
                    ? "border-[#332E25] bg-[#25221C]"
                    : "border-[#E6DBC7] bg-white/80"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E60000]">
                  <Briefcase className="h-4 w-4" />
                  Instansi Magang
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex h-6 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-black/10 bg-white px-1">
                    <img
                      src="/images/logo-dimata.png"
                      alt="Logo PT Dimata Sora Jayate"
                      className="h-4 w-auto object-contain"
                    />
                  </span>
                  <p className="font-bold">PT Dimata Sora Jayate</p>
                </div>
                <p
                  className={`mt-1.5 flex items-center gap-1 text-sm ${
                    dark ? "text-zinc-400" : "text-[#5C5349]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 text-[#E60000]" />
                  UI/UX & Frontend Developer Intern • Denpasar
                </p>
              </div>

              <div
                className={`rounded-2xl border p-5 sm:col-span-2 ${
                  dark
                    ? "border-[#332E25] bg-[#25221C]"
                    : "border-[#E6DBC7] bg-white/80"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Layers className="h-4 w-4" />
                  Fokus Proyek Magang
                </div>
                <p className="mt-2 font-bold">
                  Perancangan UI/UX dan Slicing Web Dashboard Interaktif
                  (Aplikasi GETO Forecast)
                </p>
                <p
                  className={`mt-1.5 text-sm leading-relaxed ${
                    dark ? "text-zinc-400" : "text-[#5C5349]"
                  }`}
                >
                  Bertanggung jawab dalam merancang wireframe dan prototype di
                  Figma serta melakukan slicing antarmuka web berbasis Next.js
                  dan TypeScript.
                </p>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* DARK CTA & FOOTER                                         */}
      {/* ========================================================= */}
      <footer className="bg-[#101828] text-white">
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-10">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ikuti terus progres magangku!
            </h2>
            <p className="mt-3 text-sm text-zinc-400">
              Catatan mingguan diperbarui setiap akhir pekan hingga program
              magang selesai.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://magangdimatadiah.blogspot.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-zinc-900 transition-colors hover:bg-zinc-200"
              >
                Arsip Blogspot Lama
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={() => {
                  setActiveNav("about");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-900/60 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:border-zinc-500"
              >
                Tentang Mahasiswa
              </button>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-zinc-800/80 pt-6 text-xs text-zinc-400 sm:flex-row">
            <p>© 2026 diah.magang. All rights reserved.</p>
            <p className="font-medium text-zinc-300">
              Ni Ketut Diah Ayu Pitaloka
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}