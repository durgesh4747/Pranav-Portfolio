import { Scissors, Layers, Monitor, Cpu } from "lucide-react";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#050810] text-slate-100 selection:bg-[#F5C16C] selection:text-black"
    >
      {/* BG */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,#1e1b4b_0%,#050810_100%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        {/* Static blurs — dropped animate-pulse on the 600px blur layer to save mobile GPU paint */}
        <div className="absolute top-[-10%] left-[-5%] w-75 h-75 md:w-150 md:h-150 bg-purple-600/20 rounded-full blur-[80px] md:blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-62.5 h-62.5 md:w-125 md:h-125 bg-[#F5C16C]/10 rounded-full blur-[80px] md:blur-[120px]" />
      </div>

      {/* FLOATING ICONS */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {/* After Effects — mobile only (desktop Ae is anchored to the image card below) */}
        <div className="md:hidden absolute top-[11%] left-[6%] animate-bounce animation-duration-[4s] motion-reduce:animate-none">
          <div className="w-10 h-10 bg-[#00002e] border-2 border-[#cf96fd] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(207,150,253,0.4)] -rotate-12">
            <span className="text-[#cf96fd] font-bold text-lg">Ae</span>
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-6 pt-24 pb-20 md:py-16">
        <div className="w-full max-w-4xl flex flex-col items-center text-center">
          {/* TITLE (flow layout prevents absolute overlap across viewports) */}
          <div className="relative flex flex-col items-center w-full mb-10 md:mb-14">
            <h1 className="text-5xl sm:text-7xl md:text-9xl lg:text-[11rem] font-serif italic font-light leading-none tracking-tighter text-white">
              Pranav
              <span className="text-[#F5C16C] not-italic drop-shadow-[0_0_15px_#F5C16C]">
                .
              </span>
            </h1>
            <h2 className="-mt-1 sm:-mt-2 md:-mt-4 text-xl sm:text-2xl md:text-5xl font-sans font-black uppercase tracking-widest md:tracking-[0.2em] bg-linear-to-b from-white to-slate-500 bg-clip-text text-transparent">
              Video Editor
            </h2>

            {/* Premiere Pro — anchored to title block so it stays clear of the mobile hamburger and desktop text */}
            <div className="absolute top-0 right-0 sm:top-2 sm:right-2 md:top-4 md:right-0 lg:top-6 lg:-right-4 xl:-right-12 z-20 pointer-events-none">
              <div className="animate-bounce animation-duration-[3s] motion-reduce:animate-none">
                <div className="w-10 h-10 md:w-16 md:h-16 bg-[#00005b] border-2 border-[#31a8ff] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(49,168,255,0.4)] rotate-12">
                  <span className="text-[#31a8ff] font-bold text-lg md:text-2xl">
                    Pr
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* THE WORKSPACE CARD (7 + 5 = 12 full centered columns) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 w-full items-stretch">
            {/* Left Side */}
            <div className="md:col-span-7 relative group">
              <div className="absolute -inset-0.5 bg-linear-to-r from-purple-500 to-[#F5C16C] rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500" />
              <div className="relative h-56 sm:h-64 md:h-full md:min-h-65 w-full bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <Image
                  src="/Comp_hero_section_img.webp"
                  alt="Pranav, video editor"
                  fill
                  sizes="(max-width: 768px) calc(100vw - 48px), 516px"
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover object-center"
                />
              </div>

              {/* After Effects — desktop, anchored to image card above glow & border */}
              <div className="hidden md:block absolute -top-7 -left-3 lg:-left-10 xl:top-16 xl:-left-24 z-20 pointer-events-none">
                <div className="animate-bounce animation-duration-[4s] motion-reduce:animate-none">
                  <div className="w-16 h-16 bg-[#00002e] border-2 border-[#cf96fd] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(207,150,253,0.4)] -rotate-12">
                    <span className="text-[#cf96fd] font-bold text-2xl">
                      Ae
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="md:col-span-5 flex flex-col gap-4">
              <div className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 p-5 md:p-6 rounded-2xl text-left flex flex-col justify-center">
                <p className="text-[#F5C16C] font-mono text-xs uppercase mb-3 tracking-widest flex items-center gap-2">
                  <Cpu size={14} /> Profile
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Transforming raw footage into{" "}
                  <span className="text-white font-bold">Masterpieces</span>. I
                  create high-energy cinematic and eye-catching visuals.
                </p>
              </div>
              <a
                href="#work"
                className="bg-[#F5C16C] p-4 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
              >
                <span className="text-black font-bold uppercase text-xs tracking-widest">
                  View My Works
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* --- FOOTER UI (in normal flex flow so it never overlaps the card) --- */}
      <div className="relative z-10 w-full bg-black/40 backdrop-blur-xl border-t border-white/5 py-3 px-4 md:px-6 flex items-center justify-between text-slate-200 cursor-default">
        <div className="flex items-center gap-4 md:gap-6">
          <div className="flex items-center gap-2 opacity-40">
            <Layers size={14} className="md:w-4 md:h-4" />
            <span className="text-[8px] md:text-[10px] font-mono uppercase">
              Active Layers
            </span>
          </div>
          <div className="flex items-center gap-2 opacity-40">
            <Monitor size={14} className="md:w-4 md:h-4" />
            <span className="text-[8px] md:text-[10px] font-mono uppercase">
              4K Render Ready
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="group w-7 h-7 md:w-8 md:h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#F5C16C] transition-colors cursor-pointer">
            <Scissors
              size={12}
              className="text-slate-200 group-hover:text-black transition-colors md:w-3.5 md:h-3.5"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
