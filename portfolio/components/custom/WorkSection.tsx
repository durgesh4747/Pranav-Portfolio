"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ArrowLeft, Maximize2, Minimize2, Play, X } from "lucide-react";
import { Project } from "@/app/page";

type ExtendedProject = Project & {
  isCategoryCover?: boolean;
};

type CategoryKey = "cinematic" | "real-estate" | "ugc" | "car-delivery";

interface CategoryConfig {
  key: CategoryKey;
  index: string;
  label: string;
  aliases: string[];
  /** Controls grid thumbnail ratio and modal video player ratio */
  aspect: "portrait" | "landscape";
  /** Optional: pin a custom cover image (/public/... or Sanity CDN URL) */
  coverOverride?: string;
}

const CATEGORIES: CategoryConfig[] = [
  {
    key: "cinematic",
    index: "01",
    label: "Cinematic",
    aliases: ["cinematic", "cinema", "cinematics"],
    aspect: "landscape",
  },
  {
    key: "real-estate",
    index: "02",
    label: "Real Estate",
    aliases: ["real estate", "realestate", "property", "property tour"],
    aspect: "landscape",
  },
  {
    key: "ugc",
    index: "03",
    label: "UGC",
    aliases: ["ugc", "ugc ads", "ugc content", "user generated"],
    aspect: "portrait",
  },
  {
    key: "car-delivery",
    index: "04",
    label: "Car Delivery",
    aliases: ["car delivery", "cardelivery", "cars", "car", "automotive"],
    aspect: "portrait",
  },
];

// Drive link if provided by client again
// const DRIVE_ARCHIVE_URL =
//   "https://drive.google.com/drive/folders/1v5YH-cxbTfwen5dqEWZ6c-aDIeDjyWG7?usp=sharing";

const normalize = (value?: string) =>
  (value || "")
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, " ");

const getYoutubeId = (url?: string) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    const vParam = parsed.searchParams.get("v");
    if (vParam) return vParam;

    const parts = parsed.pathname.split("/").filter(Boolean);
    const markerIndex = parts.findIndex((part) =>
      ["shorts", "embed", "live"].includes(part),
    );
    if (markerIndex !== -1 && parts[markerIndex + 1]) {
      return parts[markerIndex + 1];
    }
    return null;
  } catch {
    return null;
  }
};

const getVimeoId = (url?: string) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("vimeo.com")) return null;
    return (
      parsed.pathname
        .split("/")
        .filter(Boolean)
        .find((part) => /^\d+$/.test(part)) || null
    );
  } catch {
    return null;
  }
};

const getEmbedUrl = (url?: string) => {
  if (!url) return "";
  const ytId = getYoutubeId(url);
  if (ytId) {
    // Explicit fs=1, omit playsinline=1 so mobile browsers allow native fullscreen
    return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&fs=1`;
  }

  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("vimeo.com")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const id = parts.find((part) => /^\d+$/.test(part));
      if (id) {
        const idIndex = parts.indexOf(id);
        const hash = parsed.searchParams.get("h") || parts[idIndex + 1];
        const base = `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`;
        return hash ? `${base}&h=${hash}` : base;
      }
    }
  } catch {
    // Fall through to raw URL
  }

  return url;
};

const getProjectThumb = (
  project: ExtendedProject,
): { src: string | null; fallback: string | null } => {
  if (project.manualThumb) {
    return { src: project.manualThumb, fallback: null };
  }
  const ytId = getYoutubeId(project.videoUrl);
  if (ytId) {
    return {
      src: `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
      fallback: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
    };
  }
  const vimeoId = getVimeoId(project.videoUrl);
  if (vimeoId) {
    return { src: `https://vumbnail.com/${vimeoId}.jpg`, fallback: null };
  }
  return { src: null, fallback: null };
};

interface ThumbImageProps {
  src: string | null;
  fallbackSrc: string | null;
  alt: string;
  sizes: string;
  className: string;
}

function ThumbImage({
  src,
  fallbackSrc,
  alt,
  sizes,
  className,
}: ThumbImageProps) {
  const [imgSrc, setImgSrc] = useState<string | null>(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  if (!imgSrc) {
    return (
      <div className="absolute inset-0 bg-[#121622] flex items-center justify-center">
        <Play size={20} className="text-white/25" />
      </div>
    );
  }

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={() => {
        if (fallbackSrc && imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setImgSrc(null);
        }
      }}
    />
  );
}

interface WorkProps {
  projects: ExtendedProject[];
}

export default function WorkSection({ projects }: WorkProps) {
  const [activeCategoryKey, setActiveCategoryKey] =
    useState<CategoryKey | null>(null);
  const [activeVideo, setActiveVideo] = useState<{
    project: ExtendedProject;
    url: string;
    isFile: boolean;
  } | null>(null);

  const playerWrapRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const fullActive = isFullscreen || isExpandedFallback;

  const grouped = useMemo(() => {
    const safeProjects = projects || [];
    return CATEGORIES.map((cat) => {
      const normalizedAliases = cat.aliases.map(normalize);
      const items = safeProjects.filter((project) =>
        normalizedAliases.includes(normalize(project.category)),
      );

      // Skip thumbnail-less direct uploads when picking the automatic cover
      const coverProject =
        items.find((p) => p.isCategoryCover && getProjectThumb(p).src) ||
        items.find((p) => getProjectThumb(p).src) ||
        items[0];

      const coverThumb = cat.coverOverride
        ? { src: cat.coverOverride, fallback: null }
        : coverProject
          ? getProjectThumb(coverProject)
          : { src: null, fallback: null };

      return {
        ...cat,
        items,
        coverThumb,
      };
    });
  }, [projects]);

  const activeCategory = grouped.find((c) => c.key === activeCategoryKey);

  const exitAnyFullscreen = () => {
    setIsExpandedFallback(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const toggleFullscreen = async () => {
    const el = playerWrapRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (isExpandedFallback) {
        setIsExpandedFallback(false);
        return;
      }
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else {
        setIsExpandedFallback(true);
      }
    } catch {
      setIsExpandedFallback((prev) => !prev);
    }
  };

  const closeModal = () => {
    exitAnyFullscreen();
    setActiveVideo(null);
    setActiveCategoryKey(null);
  };

  const openProject = (project: ExtendedProject) => {
    const url = project.directVideo || project.videoUrl || "";
    if (!url) return;
    setActiveVideo({
      project,
      url: project.directVideo ? url : getEmbedUrl(url),
      isFile: Boolean(project.directVideo),
    });
  };

  // Sync React state with browser fullscreen changes (Esc key, OS swipe, etc.)
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Lock background scroll independently so fullscreen toggles don't reset prevOverflow
  useEffect(() => {
    if (!activeCategoryKey) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeCategoryKey]);

  // Layered Escape key handling
  useEffect(() => {
    if (!activeCategoryKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (document.fullscreenElement) return;
      if (isExpandedFallback) {
        setIsExpandedFallback(false);
        return;
      }
      setActiveVideo((current) => {
        if (current) return null;
        setActiveCategoryKey(null);
        return null;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCategoryKey, isExpandedFallback]);

  if (!projects?.length) return null;

  return (
    <section
      id="work"
      className="relative w-full overflow-hidden bg-[#1D1937] text-slate-100 py-24 md:py-32"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,#151238_0%,#0B1220_100%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-size-[40px_40px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14 md:mb-20">
          <h2 className="text-4xl md:text-6xl font-serif italic text-white tracking-tighter">
            Featured{" "}
            <span className="text-[#F5C16C] not-italic font-sans font-black uppercase tracking-tight">
              Work
            </span>
          </h2>
        </div>

        {/* 4 Category Reel Cards — balanced 2:3 ratio + pure CSS 3D slab */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-10 lg:gap-8">
          {grouped.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => {
                exitAnyFullscreen();
                setActiveVideo(null);
                setActiveCategoryKey(category.key);
              }}
              className="group relative pt-2.5 pr-2.5 lg:pt-3 lg:pr-3 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C16C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B1220] rounded-2xl perspective-[1000px]"
            >
              {/* 3D stage — DO NOT add overflow-hidden, opacity, or filter here or preserve-3d flattens */}
              <div className="relative w-full transform-3d transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform-[rotateY(-10deg)_rotateX(4deg)] group-hover:transform-[rotateY(-1deg)_rotateX(1deg)_translateY(-8px)] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:group-hover:transform-none">
                {/* Layer 0: Grounded directional cast shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-black/75 blur-xl transition-transform duration-500 ease-out transform-[translate3d(12px,20px,-44px)_scale(0.96)] group-hover:transform-[translate3d(18px,28px,-50px)_scale(0.97)]"
                />

                {/* Layer 1: Rear reel card #2 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#0E1320] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform-[translate3d(8px,-6px,-30px)_rotateZ(2deg)] sm:transform-[translate3d(12px,-9px,-36px)_rotateZ(2.5deg)] group-hover:transform-[translate3d(18px,-16px,-42px)_rotateZ(4deg)] motion-reduce:transform-[translate3d(8px,-8px,0)_rotateZ(2deg)]"
                />

                {/* Layer 2: Rear reel card #1 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#161C2E] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform-[translate3d(4px,-3px,-20px)_rotateZ(1deg)] sm:transform-[translate3d(7px,-5px,-24px)_rotateZ(1.5deg)] group-hover:transform-[translate3d(11px,-9px,-28px)_rotateZ(2.5deg)] motion-reduce:transform-[translate3d(4px,-4px,0)_rotateZ(1deg)]"
                />

                {/* Layer 3: Extruded slab thickness (stepped rounded plates = no corner seam gaps) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#090D16] border border-white/5 transform-[translate3d(6px,4.5px,-18px)] motion-reduce:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#131929] border border-white/10 transform-[translate3d(4px,3px,-12px)] motion-reduce:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#22293F] border border-white/15 transform-[translate3d(2px,1.5px,-6px)] motion-reduce:hidden"
                />

                {/* Layer 4: Primary cover plate (beveled border + matte diagonal sheen) */}
                <div className="relative aspect-2/3 w-full rounded-2xl overflow-hidden bg-[#0D111A] border border-t-white/30 border-l-white/25 border-r-white/10 border-b-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-1px_0_rgba(0,0,0,0.5)] transition-colors duration-300 group-hover:border-t-[#F5C16C]/70 group-hover:border-l-[#F5C16C]/50 backface-hidden">
                  <ThumbImage
                    src={category.coverThumb.src}
                    fallbackSrc={category.coverThumb.fallback}
                    alt={category.label}
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-center brightness-85 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:brightness-95"
                  />

                  {/* Top + bottom scrims */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-black/35" />

                  {/* Static top-left overhead light sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.03)_24%,transparent_48%)]"
                  />
                </div>

                {/* Layer 5: Floating typography (outside overflow-hidden for real 3D parallax) */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-5 transform-[translateZ(20px)] backface-hidden motion-reduce:transform-none">
                  <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-white/80 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                    <span>{category.index}</span>
                    <span>
                      {String(category.items.length).padStart(2, "0")}{" "}
                      {category.items.length === 1 ? "edit" : "edits"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg xl:text-xl font-sans font-bold tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
                      {category.label}
                    </h3>
                    <span className="mt-1.5 inline-block text-[11px] font-mono uppercase tracking-widest text-white/75 border-b border-white/30 pb-0.5 transition-colors duration-200 group-hover:text-[#F5C16C] group-hover:border-[#F5C16C]">
                      View reels
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Category Modal & Inline Video Player */}
      <AnimatePresence>
        {activeCategory && (
          <motion.div
            className={`fixed inset-0 z-100 backdrop-blur-md flex items-center justify-center ${
              isExpandedFallback ? "p-0 bg-black" : "p-3 sm:p-6 bg-[#070B14]/92"
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeCategory.label}
              className={`relative flex flex-col overflow-hidden ${
                isExpandedFallback
                  ? "w-full h-dvh max-w-none max-h-none rounded-none border-0 bg-black"
                  : "w-full max-w-6xl max-h-[90vh] rounded-2xl bg-[#0C111E] border border-white/10 shadow-2xl"
              }`}
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header (hidden during iOS/fallback fullscreen) */}
              {!isExpandedFallback && (
                <div className="shrink-0 flex items-center justify-between gap-4 px-5 md:px-7 py-4 border-b border-white/10 bg-[#0C111E]">
                  {activeVideo ? (
                    <div className="flex items-center gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          exitAnyFullscreen();
                          setActiveVideo(null);
                        }}
                        className="shrink-0 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-[#F5C16C] transition-colors cursor-pointer"
                      >
                        <ArrowLeft size={15} />
                        <span>{activeCategory.label}</span>
                      </button>
                      <span className="text-white/20 hidden sm:inline">/</span>
                      <p className="text-sm font-medium text-white truncate hidden sm:block">
                        {activeVideo.project.title}
                      </p>
                    </div>
                  ) : (
                    <nav
                      aria-label="Work categories"
                      className="flex items-center gap-5 md:gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-w-0"
                    >
                      {grouped.map((cat) => {
                        const isActive = cat.key === activeCategory.key;
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => {
                              exitAnyFullscreen();
                              setActiveVideo(null);
                              setActiveCategoryKey(cat.key);
                            }}
                            className={`shrink-0 whitespace-nowrap pb-1 text-xs md:text-sm tracking-tight border-b-2 transition-colors cursor-pointer ${
                              isActive
                                ? "border-[#F5C16C] text-white font-semibold"
                                : "border-transparent text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <span className="font-mono text-[10px] mr-1.5 opacity-60">
                              {cat.index}
                            </span>
                            {cat.label}
                          </button>
                        );
                      })}
                    </nav>
                  )}

                  <div className="shrink-0 flex items-center gap-2">
                    {activeVideo && (
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label="Fullscreen"
                        title="Fullscreen"
                        className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Maximize2 size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={closeModal}
                      aria-label="Close"
                      className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Modal body */}
              <div
                className={`flex-1 overflow-y-auto ${
                  isExpandedFallback
                    ? "p-0 flex items-center justify-center"
                    : "p-5 md:p-8"
                }`}
              >
                {activeVideo ? (
                  <div
                    ref={playerWrapRef}
                    className={
                      fullActive
                        ? "relative w-full h-dvh bg-black flex items-center justify-center"
                        : "relative w-full flex flex-col items-center justify-center min-h-65"
                    }
                  >
                    {fullActive && (
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label="Exit fullscreen"
                        title="Exit fullscreen"
                        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        <Minimize2 size={18} />
                      </button>
                    )}

                    <div
                      className={`relative overflow-hidden bg-black mx-auto ${
                        fullActive
                          ? activeCategory.aspect === "portrait"
                            ? "w-full max-w-[min(100vw,calc(100dvh*9/16))] max-h-dvh aspect-9/16 rounded-none border-0"
                            : "w-full max-w-[min(100vw,calc(100dvh*16/9))] max-h-dvh aspect-video rounded-none border-0"
                          : activeCategory.aspect === "portrait"
                            ? "w-full max-w-[min(88vw,380px,calc(74vh*9/16))] aspect-9/16 rounded-xl border border-white/10"
                            : "w-full max-w-[min(92vw,960px,calc(74vh*16/9))] aspect-video rounded-xl border border-white/10"
                      }`}
                    >
                      {activeVideo.isFile ? (
                        <video
                          key={activeVideo.url}
                          src={activeVideo.url}
                          controls
                          autoPlay
                          playsInline
                          className="w-full h-full object-contain bg-black"
                        />
                      ) : (
                        <iframe
                          key={activeVideo.url}
                          src={activeVideo.url}
                          title={activeVideo.project.title}
                          className="w-full h-full"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                        />
                      )}
                    </div>

                    {!fullActive && (
                      <p className="mt-4 text-sm font-medium text-white text-center sm:hidden">
                        {activeVideo.project.title}
                      </p>
                    )}
                  </div>
                ) : activeCategory.items.length > 0 ? (
                  <div
                    className={`grid gap-4 md:gap-6 ${
                      activeCategory.aspect === "portrait"
                        ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                    }`}
                  >
                    {activeCategory.items.map((project) => {
                      const thumb = getProjectThumb(project);
                      return (
                        <button
                          key={project._id}
                          type="button"
                          onClick={() => openProject(project)}
                          className={`group relative rounded-xl overflow-hidden bg-[#121622] border border-white/10 text-left cursor-pointer transition-colors duration-200 hover:border-[#F5C16C]/60 ${
                            activeCategory.aspect === "portrait"
                              ? "aspect-9/16"
                              : "aspect-video"
                          }`}
                        >
                          <ThumbImage
                            src={thumb.src}
                            fallbackSrc={thumb.fallback}
                            alt={project.title}
                            sizes={
                              activeCategory.aspect === "portrait"
                                ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            }
                            className="object-cover object-center brightness-85 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:brightness-95"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />

                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-11 h-11 rounded-full bg-black/55 border border-white/25 flex items-center justify-center transition-all duration-200 group-hover:bg-[#F5C16C] group-hover:border-[#F5C16C]">
                              <Play
                                size={18}
                                className="text-white ml-0.5 fill-white transition-colors group-hover:text-black group-hover:fill-black"
                              />
                            </div>
                          </div>

                          <div className="absolute bottom-0 left-0 right-0 p-3.5">
                            <p className="text-white font-medium text-xs md:text-sm truncate">
                              {project.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <p className="text-sm font-mono text-slate-400">
                      No edits added under {activeCategory.label} yet.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/*  Drive Archive Button */}
      {/*
      <div className="relative z-30 flex justify-center mt-16 md:mt-24 pb-8">
        <a
          href={DRIVE_ARCHIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 px-8 py-4 rounded-full border border-[#F5C16C]/40 bg-[#F5C16C]/10 hover:bg-[#F5C16C] transition-all duration-300 shadow-[0_0_20px_rgba(245,193,108,0.1)]"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#F5C16C] group-hover:text-black transition-colors"
            fill="currentColor"
          >
            <path d="M7.71 3.502L1.15 15l3.446 6.002L11.157 9.502h-3.447zm12.58 11.498h-6.894l3.446 6.002L23.4 15h-3.11zm-1.56-1.5l-6.59-11.498h-3.445L15.28 13.5h3.445z" />
          </svg>
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white group-hover:text-black">
            View Full Archive
          </span>
        </a>
      </div> */}
    </section>
  );
}
