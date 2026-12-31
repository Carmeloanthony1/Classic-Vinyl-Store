import { useEffect, useRef, useState } from "react";

const HISTORY_DATA = [
  {
    era: "1998 • ORIGIN STORY",
    title: "Two Wooden Crates & A Corner Turntable",
    text: "It began in a sunlit corner room with two wooden crates of rare jazz and soul LPs, a vintage belt-drive turntable, and neighbors stopping by just to listen.",
    footnote: "ARCHIVE NOTE: 180G FIRST PRESSINGS",
    image: "/images/history_1998.jpg",
    alt: "Wooden crates of vintage vinyl records from 1998",
    slideTitle: "1998 — The First Crate",
    chapter: "CHAPTER 01",
    tabLabel: "1998",
  },
  {
    era: "2016 • RESTORATION LAB",
    title: "Ultrasonic Care & Precision Calibration",
    text: "In 2016, we built our dedicated analog restoration bench, pairing ultrasonic groove cleaning with archival inner sleeves so decades-old pressings sing like day one.",
    footnote: "ARCHIVE NOTE: ULTRASONIC VINYL CARE",
    image: "/images/history_2008.jpg",
    alt: "Walnut and brass turntable needle on vinyl record",
    slideTitle: "2016 — Analog Restoration",
    chapter: "CHAPTER 02",
    tabLabel: "2016",
  },
  {
    era: "2024 • ONLINE LAUNCH",
    title: "Bringing Classic Vinyl to the Web",
    text: "In 2024, we launched the official Classic Vinyl Store website—making our curated catalog, pressing notes, and listening picks accessible to collectors everywhere online.",
    footnote: "ARCHIVE NOTE: OFFICIAL WEB STORE",
    image: "/images/history_2018.jpg",
    alt: "Classic Vinyl Store sunlit listening room and digital storefront",
    slideTitle: "2024 — Digital Storefront",
    chapter: "CHAPTER 03",
    tabLabel: "2024",
  },
];

const FOUNDER_SLIDES = [
  {
    image: "/images/founder_1.jpg",
    alt: "Julian Mercer in the Classic Vinyl Store studio",
    caption: "01 / STUDIO PORTRAIT",
  },
  {
    image: "/images/founder_2.jpg",
    alt: "Julian Mercer inspecting a vintage vinyl record",
    caption: "02 / INSPECTING PRESSINGS",
  },
  {
    image: "/images/founder_3.jpg",
    alt: "Julian Mercer behind the walnut turntable counter",
    caption: "03 / AT THE TURNTABLE",
  },
];

const ABOUT_STYLES = `
  .material-symbols-outlined {
    display: inline-block;
    width: 1em;
    height: 1em;
    line-height: 1 !important;
    box-sizing: content-box;
    overflow: hidden;
    white-space: nowrap;
    direction: ltr;
    vertical-align: middle;
  }

  @keyframes introPopZoom {
    0% {
      transform: translate3d(0, -50px, 0) scale(0.55);
      opacity: 0;
    }
    12% {
      opacity: 1;
    }
    100% {
      transform: translate3d(0, -50px, 0) scale(8.5);
      opacity: 0;
    }
  }
  .animate-intro-zoom {
    transform-origin: center center;
    backface-visibility: hidden;
    will-change: transform, opacity;
    animation: introPopZoom 1100ms cubic-bezier(0.55, 0.05, 0.85, 0.25) forwards;
  }

  @keyframes vinylSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .vinyl-spinning {
    will-change: transform;
    animation: vinylSpin 5.5s linear infinite;
  }
  .vinyl-paused {
    animation-play-state: paused;
  }

  .earphone-arm {
    transform-origin: center center;
    backface-visibility: hidden;
    will-change: transform, opacity;
    transition: transform 900ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease-out;
  }
  .earphone-lifted {
    opacity: 0;
    transform: translate3d(-20px, -32px, 0) rotate(-12deg);
  }
  .earphone-dropped {
    opacity: 1;
    transform: translate3d(0, 0, 0) rotate(0deg);
  }

  .wood-table-surface {
    background-image: repeating-linear-gradient(
      8deg,
      rgba(181, 148, 115, 0.08) 0px,
      rgba(181, 148, 115, 0.08) 6px,
      rgba(250, 246, 240, 0.12) 6px,
      rgba(250, 246, 240, 0.12) 18px
    );
  }

  .turntable-plinth {
    background-color: #b59473;
    background-image:
      linear-gradient(135deg, rgba(255, 251, 255, 0.16) 0%, rgba(59, 47, 37, 0.18) 100%),
      repeating-linear-gradient(
        92deg,
        rgba(91, 66, 39, 0.14) 0px,
        rgba(91, 66, 39, 0.14) 3px,
        rgba(181, 148, 115, 0.08) 3px,
        rgba(181, 148, 115, 0.08) 11px
      );
  }

  @keyframes cursorBlink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0; }
  }
  .typewriter-cursor {
    display: inline-block;
    width: 2px;
    height: 1em;
    vertical-align: text-bottom;
    margin-left: 2px;
    animation: cursorBlink 700ms infinite;
  }

  @keyframes marqueeLTR {
    0% { transform: translateX(-50%); }
    100% { transform: translateX(0%); }
  }
  @keyframes marqueeRTL {
    0% { transform: translateX(0%); }
    100% { transform: translateX(-50%); }
  }
  .animate-marquee-ltr {
    display: flex;
    width: max-content;
    animation: marqueeLTR 22s linear infinite;
  }
  .animate-marquee-rtl {
    display: flex;
    width: max-content;
    animation: marqueeRTL 22s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-intro-zoom,
    .vinyl-spinning,
    .animate-marquee-ltr,
    .animate-marquee-rtl {
      animation: none !important;
    }
    .earphone-arm {
      transition: none !important;
    }
  }
`;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function About() {
  // Part 1 & 2: Intro sequence state
  const [introStage, setIntroStage] = useState(() =>
    prefersReducedMotion() ? "done" : "title"
  ); // "title" | "part1" | "part2" | "done"
  const [overlayFading, setOverlayFading] = useState(false);
  const [part2Visible, setPart2Visible] = useState(false);
  const [vinylPlaying, setVinylPlaying] = useState(() => prefersReducedMotion());

  const part1VideoRef = useRef(null);
  const part2VideoRef = useRef(null);
  const introTimersRef = useRef([]);
  const activeVideoCleanupRef = useRef(null);
  const introFinishedRef = useRef(false);
  const skipIntroRef = useRef(() => {});

  // Part 3: History slider + typewriter
  const [historyIndex, setHistoryIndex] = useState(0);
  const [typedText, setTypedText] = useState(HISTORY_DATA[0].text);

  // Part 4: Founder slider
  const [founderIndex, setFounderIndex] = useState(0);

  // Part 5: CTA feedback
  const [ctaOpen, setCtaOpen] = useState(false);

  // Prevent scrollbars while fullscreen intro is active
  useEffect(() => {
    if (introStage === "done") return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [introStage]);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVinylPlaying(true);
      setIntroStage("done");
      return;
    }

    let cancelled = false;
    introFinishedRef.current = false;

    const clearIntroTimers = () => {
      while (introTimersRef.current.length) {
        clearTimeout(introTimersRef.current.pop());
      }
    };

    const clearActiveVideo = () => {
      if (activeVideoCleanupRef.current) {
        activeVideoCleanupRef.current();
        activeVideoCleanupRef.current = null;
      }
    };

    const pauseVideo = (video) => {
      if (!video) return;
      try {
        video.pause();
      } catch {
        // Ignore pause errors on uninitialized media elements
      }
    };

    const revealPageOne = (fadeMs = 550) => {
      if (cancelled || introFinishedRef.current) return;
      introFinishedRef.current = true;
      clearIntroTimers();
      clearActiveVideo();
      setOverlayFading(true);
      setVinylPlaying(true);
      introTimersRef.current.push(
        setTimeout(() => {
          if (cancelled) return;
          pauseVideo(part1VideoRef.current);
          pauseVideo(part2VideoRef.current);
          setIntroStage("done");
        }, fadeMs)
      );
    };

    const playVideoStage = (video, { onComplete, onReady }) => {
      if (!video) {
        onComplete();
        return;
      }

      let finished = false;
      let readyFired = false;
      let safetyTimer = null;

      const clearSafety = () => {
        if (safetyTimer) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
      };

      const scheduleSafety = (ms) => {
        clearSafety();
        safetyTimer = setTimeout(finish, ms);
      };

      const fireReady = () => {
        if (readyFired || cancelled || !onReady) return;
        readyFired = true;
        onReady();
      };

      const finish = () => {
        if (finished || cancelled || introFinishedRef.current) return;
        finished = true;
        clearActiveVideo();
        onComplete();
      };

      const updateSafetyFromDuration = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          const remainingMs = Math.max(
            2000,
            (video.duration - video.currentTime) * 1000 + 2000
          );
          scheduleSafety(remainingMs);
        }
      };

      const onEnded = () => finish();
      const onError = () => finish();
      const onPlaying = () => {
        fireReady();
        updateSafetyFromDuration();
      };
      const onCanPlay = () => {
        if (video.readyState >= 2) fireReady();
      };

      const lastSource = video.querySelector("source:last-of-type");

      video.addEventListener("ended", onEnded);
      video.addEventListener("error", onError);
      video.addEventListener("playing", onPlaying);
      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("loadedmetadata", updateSafetyFromDuration);
      video.addEventListener("timeupdate", updateSafetyFromDuration);
      if (lastSource) lastSource.addEventListener("error", onError);

      activeVideoCleanupRef.current = () => {
        clearSafety();
        video.removeEventListener("ended", onEnded);
        video.removeEventListener("error", onError);
        video.removeEventListener("playing", onPlaying);
        video.removeEventListener("canplay", onCanPlay);
        video.removeEventListener("loadedmetadata", updateSafetyFromDuration);
        video.removeEventListener("timeupdate", updateSafetyFromDuration);
        if (lastSource) lastSource.removeEventListener("error", onError);
      };

      if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        finish();
        return;
      }

      if (video.readyState >= 1) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }

      scheduleSafety(12000);

      if (onReady) {
        if (video.readyState >= 2) {
          requestAnimationFrame(fireReady);
        } else {
          introTimersRef.current.push(setTimeout(fireReady, 150));
        }
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          finish();
        });
      }
    };

    const playStagePart2 = () => {
      if (cancelled || introFinishedRef.current) return;
      clearIntroTimers();
      setIntroStage("part2");

      playVideoStage(part2VideoRef.current, {
        onReady: () => {
          if (!cancelled) setPart2Visible(true);
        },
        onComplete: () => revealPageOne(550),
      });
    };

    const playStagePart1 = () => {
      if (cancelled || introFinishedRef.current) return;
      clearIntroTimers();
      setIntroStage("part1");

      playVideoStage(part1VideoRef.current, {
        onComplete: playStagePart2,
      });
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        revealPageOne(300);
      }
    };

    skipIntroRef.current = () => revealPageOne(300);
    window.addEventListener("keydown", handleKeyDown);

    pauseVideo(part1VideoRef.current);
    pauseVideo(part2VideoRef.current);

    // Stage 1: run existing title intro zoom animation, then transition into Video Part 1
    introTimersRef.current.push(setTimeout(playStagePart1, 1150));

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", handleKeyDown);
      clearIntroTimers();
      clearActiveVideo();
      pauseVideo(part1VideoRef.current);
      pauseVideo(part2VideoRef.current);
    };
  }, []);

  // History auto-advance
  useEffect(() => {
    const timer = setInterval(() => {
      setHistoryIndex((prev) => (prev + 1) % HISTORY_DATA.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [historyIndex]);

  // 1.5s fast typewriter effect on history change
  useEffect(() => {
    const fullText = HISTORY_DATA[historyIndex].text;
    const totalChars = fullText.length;
    if (totalChars === 0) {
      setTypedText("");
      return;
    }

    setTypedText("");
    const intervalMs = Math.max(10, Math.floor(1500 / totalChars));
    let idx = 0;
    const typeTimer = setInterval(() => {
      idx += 1;
      setTypedText(fullText.slice(0, idx));
      if (idx >= totalChars) {
        clearInterval(typeTimer);
      }
    }, intervalMs);

    return () => clearInterval(typeTimer);
  }, [historyIndex]);

  // Founder auto-advance
  useEffect(() => {
    const timer = setInterval(() => {
      setFounderIndex((prev) => (prev + 1) % FOUNDER_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [founderIndex]);

  const currentHistory = HISTORY_DATA[historyIndex];

  return (
    <div className="bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      <style>{ABOUT_STYLES}</style>

      {/* PART 1: INTRO SEQUENCE OVERLAY */}
      {introStage !== "done" && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-surface overflow-hidden transition-opacity duration-[550ms] ease-out ${
            overlayFading
              ? "opacity-0 pointer-events-none"
              : "opacity-100 pointer-events-auto"
          }`}
          aria-live="polite"
        >
          {/* Video Part 1 (preloaded underneath, stays visible behind Part 2 crossfade) */}
          <div
            className={`absolute inset-0 z-10 overflow-hidden bg-surface transition-opacity duration-500 ease-out pointer-events-none ${
              introStage === "part1" || introStage === "part2"
                ? "opacity-100"
                : "opacity-0"
            }`}
          >
            <video
              ref={part1VideoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-full object-cover"
            >
              <source src="/video/part1.webm" type="video/webm" />
              <source src="/video/part1.mp4" type="video/mp4" />
            </video>
          </div>

          {/* Video Part 2 (preloaded on top of Part 1, crossfades in smoothly when ready) */}
          <div
            className={`absolute inset-0 z-20 overflow-hidden transition-opacity duration-500 ease-out pointer-events-none ${
              introStage === "part2" && part2Visible
                ? "opacity-100"
                : "opacity-0"
            }`}
          >
            <video
              ref={part2VideoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-full object-cover"
            >
              <source src="/video/part2.webm" type="video/webm" />
              <source src="/video/part2.mp4" type="video/mp4" />
            </video>
          </div>

          {/* Stage 1: Existing title zoom intro */}
          <div
            className={`absolute inset-0 z-30 flex items-center justify-center bg-surface transition-opacity duration-500 ease-out pointer-events-none ${
              introStage === "title" ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="animate-intro-zoom text-center px-gutter-lg will-change-transform">
              <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface lowercase tracking-tight whitespace-nowrap">
                classic vinyl store
              </h1>
            </div>
          </div>

          {/* Skip Intro button — editorial Classic Vinyl Store styling */}
          <button
            type="button"
            onClick={() => skipIntroRef.current()}
            aria-label="Skip intro"
            className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-40 inline-flex items-center gap-2 rounded-full border border-[#c89d54]/80 bg-[#fffdf9]/90 px-4 py-2 font-cinzel text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2b1a10] shadow-sm backdrop-blur-sm transition-colors duration-200 hover:border-[#9e742d] hover:bg-[#f9ebd2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89d54]"
          >
            <span>Skip Intro</span>
            <span aria-hidden="true" className="text-[#9e742d] leading-none">
              &rarr;
            </span>
          </button>
        </div>
      )}

      {/* MAIN PAGE SHELL */}
      <div
        className={`min-h-screen flex flex-col bg-surface text-on-surface transition-all duration-700 ease-out ${
          introStage !== "done" && !overlayFading
            ? "opacity-0 translate-y-2"
            : "opacity-100 translate-y-0"
        }`}
      >
        <main className="flex-1">
          {/* PART 2: ABOUT US HERO + EARPHONE DROPPING ONTO SPINNING VINYL */}
          <section
            id="about"
            className="max-w-6xl mx-auto px-gutter-lg md:px-page-margin py-gutter-xl md:py-section min-h-[600px] lg:min-h-[720px] flex items-center"
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              {/* LEFT: ABOUT US + TAGLINE */}
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                <div className="flex items-center">
                  <span className="font-label text-label-mono text-on-surface-variant uppercase tracking-widest">
                    01 / ABOUT US
                  </span>
                </div>

                <h2 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface tracking-tight text-balance uppercase">
                  ABOUT{" "}
                  <span className="font-title italic font-normal text-primary-deep">
                    US
                  </span>
                </h2>

                <div className="border-l-2 border-primary pl-gutter-lg py-gutter-xs">
                  <p className="font-title italic text-title-lg text-on-surface text-pretty">
                    “Where every groove holds a memory — curated analog pressings
                    for unhurried listening.”
                  </p>
                </div>

                <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                  Born from a lifelong devotion to warm tube amplifiers and
                  first-pressing jazz, Classic Vinyl Store is a sanctuary for
                  listeners who believe music should be held, inspected, and
                  felt in full fidelity.
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <a
                    href="#history"
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface underline underline-offset-4 hover:text-primary-deep transition-colors duration-state-change"
                  >
                    <span>Read Our History</span>
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      south
                    </span>
                  </a>
                </div>
              </div>

              {/* RIGHT: WARM WOOD-GRAIN TABLE + TURNTABLE PLAYER + SPINNING VINYL + FALLEN EARBUD */}
              <div className="lg:col-span-6">
                <div className="relative wood-table-surface bg-surface-container-low border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg min-h-[420px] md:min-h-[540px] overflow-hidden flex items-center justify-center">
                  {/* Single White Earbud resting on the table */}
                  <div
                    className={`earphone-arm ${
                      vinylPlaying ? "earphone-dropped" : "earphone-lifted"
                    } absolute left-2 sm:left-4 md:left-6 top-3 sm:top-5 z-30 w-16 h-24 sm:w-20 sm:h-28 flex items-center justify-center pointer-events-none`}
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 80 110"
                      className="w-14 h-20 sm:w-16 sm:h-24 overflow-visible"
                    >
                      <ellipse
                        cx="42"
                        cy="96"
                        rx="20"
                        ry="5"
                        fill="#3b2f25"
                        opacity="0.18"
                      />
                      <g transform="translate(14, 20) rotate(24 26 36)">
                        <rect
                          x="24"
                          y="34"
                          width="12"
                          height="44"
                          rx="6"
                          fill="#faf6f0"
                          stroke="#3b2f25"
                          strokeWidth="2"
                        />
                        <path
                          d="M12 24 C12 8, 42 6, 44 26 C45 38, 36 44, 24 44 C14 44, 12 34, 12 24 Z"
                          fill="#ffffff"
                          stroke="#3b2f25"
                          strokeWidth="2"
                        />
                        <ellipse
                          cx="22"
                          cy="24"
                          rx="5.5"
                          ry="7.5"
                          fill="#3b2f25"
                        />
                        <circle cx="34" cy="18" r="3" fill="#3b2f25" />
                      </g>
                    </svg>
                  </div>

                  {/* Turntable Player Chassis */}
                  <div className="relative w-[320px] h-[310px] sm:w-[420px] sm:h-[372px] md:w-[490px] md:h-[420px] turntable-plinth rounded-md border-2 border-espresso-20 shadow-lg flex items-center pl-2.5 sm:pl-4 md:pl-5 pr-10 sm:pr-14">
                    {/* Clear Acrylic Dust Cover Hinge & Rim */}
                    <div className="pointer-events-none absolute -top-4 left-4 right-4 h-5 rounded-t-sm border-t-2 border-x-2 border-surface/80 bg-surface/20 flex items-center justify-between px-6">
                      <div className="w-4 h-1.5 rounded-sm bg-espresso-20" />
                      <div className="w-4 h-1.5 rounded-sm bg-espresso-20" />
                    </div>

                    {/* Recessed Dark Platter Mat */}
                    <div className="relative w-[286px] h-[286px] sm:w-[348px] sm:h-[348px] md:w-[396px] md:h-[396px] rounded-full bg-on-surface/90 border-2 border-espresso-20 shadow-inner flex items-center justify-center shrink-0">
                      {/* Centered Spinning Vinyl Disc */}
                      <div
                        className={`vinyl-spinning ${
                          vinylPlaying ? "" : "vinyl-paused"
                        } w-[276px] h-[276px] sm:w-[336px] sm:h-[336px] md:w-[382px] md:h-[382px] rounded-full flex items-center justify-center relative shrink-0 overflow-hidden drop-shadow-sm`}
                      >
                        <img
                          src="/Vinylgacor.png"
                          alt="Classic Vinyl Store Est. Indonesia 2026 spinning vinyl record"
                          className="w-[140%] h-[140%] max-w-none object-contain pointer-events-none select-none"
                        />
                      </div>
                    </div>

                    {/* Tonearm Assembly */}
                    <div
                      className="pointer-events-none absolute right-1.5 sm:right-3 md:right-4 top-4 bottom-4 w-14 sm:w-20 z-20"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 90 280"
                        className="w-full h-full overflow-visible"
                      >
                        <rect
                          x="26"
                          y="4"
                          width="52"
                          height="94"
                          rx="10"
                          fill="#241911"
                          stroke="#3b2f25"
                          strokeWidth="2"
                        />
                        <circle
                          cx="52"
                          cy="36"
                          r="18"
                          fill="#3b2f25"
                          stroke="#b59473"
                          strokeWidth="2"
                        />
                        <circle
                          cx="52"
                          cy="36"
                          r="9"
                          fill="#1a120c"
                          stroke="#d6c3b5"
                          strokeWidth="1.5"
                        />
                        <rect
                          x="64"
                          y="64"
                          width="8"
                          height="18"
                          rx="3"
                          fill="#b59473"
                        />
                        <circle cx="42" cy="74" r="4" fill="#d6c3b5" />
                        <path
                          d="M52 36 L34 156 L16 196"
                          fill="none"
                          stroke="#d6c3b5"
                          strokeWidth="5.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M52 36 L34 156 L16 196"
                          fill="none"
                          stroke="#faf6f0"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.7"
                        />
                        <g transform="translate(16, 196) rotate(24)">
                          <rect
                            x="-7"
                            y="-6"
                            width="14"
                            height="28"
                            rx="3"
                            fill="#241911"
                            stroke="#b59473"
                            strokeWidth="1.5"
                          />
                          <rect
                            x="-4"
                            y="16"
                            width="8"
                            height="8"
                            rx="1.5"
                            fill="#b59473"
                          />
                        </g>
                        <circle
                          cx="58"
                          cy="242"
                          r="12"
                          fill="#241911"
                          stroke="#d6c3b5"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="58"
                          y1="242"
                          x2="64"
                          y2="234"
                          stroke="#faf6f0"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    {/* Side Volume/Power Knob Accent */}
                    <div className="pointer-events-none absolute -right-2 bottom-10 w-2.5 h-6 rounded-r-sm bg-on-surface border border-outline" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PART 3: HISTORY */}
          <section
            id="history"
            className="border-t border-outline-variant bg-surface-container-low"
          >
            <div className="max-w-6xl mx-auto px-gutter-lg md:px-page-margin py-gutter-xl md:py-section">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-mono text-on-surface-variant uppercase tracking-widest">
                    02 / OUR HISTORY
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                    Chronicles of{" "}
                    <span className="font-title italic text-primary-deep">
                      Analog
                    </span>{" "}
                    Craft
                  </h2>
                </div>

                {/* Slide Controls */}
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    aria-label="Previous history slide"
                    onClick={() =>
                      setHistoryIndex(
                        (prev) =>
                          (prev - 1 + HISTORY_DATA.length) % HISTORY_DATA.length
                      )
                    }
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface transition-colors duration-state-change hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_back
                    </span>
                  </button>
                  <span className="font-label text-label-mono text-on-surface tabular-nums px-gutter-sm">
                    0{historyIndex + 1} / 0{HISTORY_DATA.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next history slide"
                    onClick={() =>
                      setHistoryIndex(
                        (prev) => (prev + 1) % HISTORY_DATA.length
                      )
                    }
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface transition-colors duration-state-change hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                {/* LEFT: RESPONSIVE AUTO-ADVANCING SLIDE */}
                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded-md border border-outline-variant bg-surface">
                    <div
                      className="flex transition-transform duration-slide-in ease-slide-in"
                      style={{
                        transform: `translateX(-${historyIndex * 100}%)`,
                      }}
                    >
                      {HISTORY_DATA.map((item) => (
                        <article key={item.tabLabel} className="w-full shrink-0">
                          <div className="aspect-[4/3] w-full overflow-hidden">
                            <img
                              src={item.image}
                              alt={item.alt}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-gutter-lg flex items-center justify-between border-t border-outline-variant">
                            <span className="font-title text-title-lg text-on-surface">
                              {item.slideTitle}
                            </span>
                            <span className="font-label text-label-mono text-primary-deep">
                              {item.chapter}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Chapter Tabs */}
                  <div className="grid grid-cols-3 gap-gutter-sm mt-gutter-md">
                    {HISTORY_DATA.map((item, idx) => (
                      <button
                        key={item.tabLabel}
                        type="button"
                        onClick={() => setHistoryIndex(idx)}
                        className={`py-gutter-sm px-gutter-md rounded-sm border font-label text-label-mono text-center ${
                          idx === historyIndex
                            ? "border-primary bg-primary text-on-primary"
                            : "border-outline-variant bg-surface text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        {item.tabLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* RIGHT: DOM-SYNCED CONTENT WITH 1.5S FAST TYPEWRITER EFFECT */}
                <div className="lg:col-span-6 flex flex-col gap-gutter-lg bg-surface border border-outline-variant rounded-md p-gutter-xl min-h-[300px] justify-center">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
                    <span className="font-label text-label-mono text-primary-deep uppercase">
                      {currentHistory.era}
                    </span>
                    <span className="font-label text-label-mono text-on-surface-variant">
                      AUTO-SYNC • 1.5S TYPE
                    </span>
                  </div>

                  <h3 className="font-title text-headline-md text-on-surface transition-opacity duration-state-change">
                    {currentHistory.title}
                  </h3>

                  <p className="font-body text-body-lg text-on-surface-variant max-w-prose min-h-[112px]">
                    <span>{typedText}</span>
                    <span
                      className="typewriter-cursor bg-on-surface"
                      aria-hidden="true"
                    />
                  </p>

                  <div className="flex items-center gap-gutter-sm pt-gutter-sm">
                    <span
                      className="material-symbols-outlined text-[18px] text-primary-deep"
                      aria-hidden="true"
                    >
                      graphic_eq
                    </span>
                    <span className="font-label text-label-mono text-on-surface-variant">
                      {currentHistory.footnote}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PART 4: OUR FOUNDER */}
          <section
            id="founder"
            className="border-t border-outline-variant bg-surface"
          >
            <div className="max-w-6xl mx-auto px-gutter-lg md:px-page-margin py-gutter-xl md:py-section">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                {/* LEFT: FOUNDER EXPLANATION */}
                <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-block w-8 h-px bg-primary" />
                    <span className="font-label text-label-mono text-on-surface-variant uppercase tracking-widest">
                      03 / OUR FOUNDER
                    </span>
                  </div>

                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                    Meet{" "}
                    <span className="font-title italic text-primary-deep">
                      Julian Mercer
                    </span>
                  </h2>

                  <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                    Audio archivist and lifelong collector Julian Mercer founded
                    Classic Vinyl Store to preserve the tactile ritual of
                    physical music. Every record that enters our shelves is
                    personally graded, ultrasonically cleaned, and paired with
                    liner notes.
                  </p>

                  <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
                    Whether you are hunting for a rare 1960s Blue Note mono
                    pressing or setting up your very first turntable,
                    Julian&apos;s guiding rule remains simple: slow down and
                    listen closely.
                  </p>

                  <div className="grid grid-cols-2 gap-gutter-lg pt-gutter-md border-t border-outline-variant">
                    <div>
                      <div className="font-display text-headline-lg text-on-surface tabular-nums">
                        <span className="text-primary-deep">+</span>27
                      </div>
                      <p className="font-label text-label-mono text-on-surface-variant uppercase mt-gutter-xs">
                        Years Curating Vinyl
                      </p>
                    </div>
                    <div>
                      <div className="font-display text-headline-lg text-on-surface tabular-nums">
                        <span className="text-primary-deep">+</span>4,200
                      </div>
                      <p className="font-label text-label-mono text-on-surface-variant uppercase mt-gutter-xs">
                        Archive Pressings
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT: 3-PHOTO SLIDE-IN GALLERY */}
                <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                  <div className="relative overflow-hidden rounded-md border border-outline-variant bg-surface-container-low aspect-[4/5] max-w-md w-full mx-auto lg:ml-auto lg:mr-0">
                    <div
                      className="flex h-full transition-transform duration-slide-in ease-slide-in"
                      style={{
                        transform: `translateX(-${founderIndex * 100}%)`,
                      }}
                    >
                      {FOUNDER_SLIDES.map((slide) => (
                        <div
                          key={slide.caption}
                          className="w-full h-full shrink-0"
                        >
                          <img
                            src={slide.image}
                            alt={slide.alt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="max-w-md w-full mx-auto lg:ml-auto lg:mr-0 flex items-center justify-between">
                    <span className="font-label text-label-mono text-on-surface-variant uppercase">
                      {FOUNDER_SLIDES[founderIndex].caption}
                    </span>
                    <div className="flex items-center gap-gutter-xs">
                      {FOUNDER_SLIDES.map((slide, idx) => (
                        <button
                          key={slide.caption}
                          type="button"
                          aria-label={`Founder photo ${idx + 1}`}
                          onClick={() => setFounderIndex(idx)}
                          className={`w-6 h-1.5 rounded-full transition-colors duration-state-change ${
                            idx === founderIndex
                              ? "bg-primary"
                              : "bg-outline-variant"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PART 5: 3-ROW SLIDING MARQUEE + CENTER BUY OUR PRODUCT CTA */}
          <section
            id="shop-cta"
            className="relative border-t border-outline-variant bg-surface-container-low overflow-hidden py-section"
          >
            <div className="flex flex-col gap-gutter-md select-none" aria-hidden="true">
              {/* Row 1: Left to Right — CLASSIC */}
              <div className="overflow-hidden whitespace-nowrap">
                <div className="animate-marquee-ltr flex items-center gap-gutter-xl">
                  <span className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight">
                    CLASSIC —{" "}
                    <span className="font-title italic text-primary-deep">
                      CLASSIC
                    </span>{" "}
                    — CLASSIC —{" "}
                    <span className="font-title italic text-primary-deep">
                      CLASSIC
                    </span>{" "}
                    —{" "}
                  </span>
                  <span className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight">
                    CLASSIC —{" "}
                    <span className="font-title italic text-primary-deep">
                      CLASSIC
                    </span>{" "}
                    — CLASSIC —{" "}
                    <span className="font-title italic text-primary-deep">
                      CLASSIC
                    </span>{" "}
                    —{" "}
                  </span>
                </div>
              </div>

              {/* Row 2: Right to Left — VINYL */}
              <div className="overflow-hidden whitespace-nowrap">
                <div className="animate-marquee-rtl flex items-center gap-gutter-xl">
                  <span className="font-title italic text-display-serif-mobile md:text-display-serif text-primary-deep uppercase tracking-tight">
                    VINYL —{" "}
                    <span className="font-display not-italic text-on-surface">
                      VINYL
                    </span>{" "}
                    — VINYL —{" "}
                    <span className="font-display not-italic text-on-surface">
                      VINYL
                    </span>{" "}
                    —{" "}
                  </span>
                  <span className="font-title italic text-display-serif-mobile md:text-display-serif text-primary-deep uppercase tracking-tight">
                    VINYL —{" "}
                    <span className="font-display not-italic text-on-surface">
                      VINYL
                    </span>{" "}
                    — VINYL —{" "}
                    <span className="font-display not-italic text-on-surface">
                      VINYL
                    </span>{" "}
                    —{" "}
                  </span>
                </div>
              </div>

              {/* Row 3: Left to Right — STORE */}
              <div className="overflow-hidden whitespace-nowrap">
                <div className="animate-marquee-ltr flex items-center gap-gutter-xl">
                  <span className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight">
                    STORE —{" "}
                    <span className="font-title italic text-primary-deep">
                      STORE
                    </span>{" "}
                    — STORE —{" "}
                    <span className="font-title italic text-primary-deep">
                      STORE
                    </span>{" "}
                    —{" "}
                  </span>
                  <span className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight">
                    STORE —{" "}
                    <span className="font-title italic text-primary-deep">
                      STORE
                    </span>{" "}
                    — STORE —{" "}
                    <span className="font-title italic text-primary-deep">
                      STORE
                    </span>{" "}
                    —{" "}
                  </span>
                </div>
              </div>
            </div>

            {/* Centered Call-To-Action Overlay */}
            <div className="absolute inset-0 flex items-center justify-center px-gutter-lg pointer-events-none">
              <div className="pointer-events-auto bg-surface border border-outline-variant rounded-full p-gutter-sm shadow-sm flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setCtaOpen(true)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider transition-transform duration-state-change ease-state-change hover:scale-[1.03] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    shopping_bag
                  </span>
                  <span>Buy Our Product</span>
                </button>
              </div>
            </div>

            {ctaOpen && (
              <div className="mt-gutter-lg max-w-md mx-auto bg-surface border border-primary rounded-md px-gutter-lg py-gutter-md text-center">
                <p className="font-body text-body-md text-on-surface">
                  Opening our curated vinyl catalog —{" "}
                  <span className="font-title italic text-primary-deep">
                    4,200+ pressings ready to spin.
                  </span>
                </p>
              </div>
            )}
          </section>
        </main>

        {/* MINIMAL EDITORIAL FOOTER */}
        <footer className="border-t border-outline-variant bg-surface">
          <div className="max-w-6xl mx-auto px-gutter-lg md:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <span className="font-label text-label-mono text-on-surface-variant uppercase">
              © 2026 CLASSIC VINYL STORE. ALL RIGHTS RESERVED.
            </span>
            <div className="flex items-center gap-gutter-lg">
              <a
                href="#about"
                className="font-label text-label-mono text-on-surface-variant hover:text-on-surface uppercase"
              >
                About
              </a>
              <a
                href="#history"
                className="font-label text-label-mono text-on-surface-variant hover:text-on-surface uppercase"
              >
                History
              </a>
              <a
                href="#founder"
                className="font-label text-label-mono text-on-surface-variant hover:text-on-surface uppercase"
              >
                Founder
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
