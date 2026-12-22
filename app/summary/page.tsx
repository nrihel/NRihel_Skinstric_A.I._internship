"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import Navbar from "../components/navbar";
import { useRouter } from "next/navigation";
import Loading from "../components/loading";

interface ConcernOption {
  id: string;
  label: string;
  row: number;
  col: number;
  detectedItems: string[];
  skinTraits: string[];
}

const DEFAULT_SUGGESTIONS: ConcernOption[] = [
  {
    id: "clogged_pores",
    label: "CLOGGED PORES",
    row: 1,
    col: 1,
    detectedItems: ["ENLARGED PORES", "EXCESS SEBUM"],
    skinTraits: ["OILY", "SENSITIVE"],
  },
  {
    id: "wrinkling",
    label: "WRINKLING",
    row: 2,
    col: 1,
    detectedItems: ["CROW'S FEET WRINKLES", "FINE LINES"],
    skinTraits: ["DRY", "DEHYDRATED"],
  },
  {
    id: "oily_skin",
    label: "OILY SKIN",
    row: 2,
    col: 2,
    detectedItems: ["T-ZONE SHINE", "SURFACE LIPIDS"],
    skinTraits: ["OILY", "RESISTANT"],
  },
];

const BAUMAN_TRAITS: Record<string, string[]> = {
  ds: ["DRY", "SENSITIVE"],
  os: ["OILY", "SENSITIVE"],
  dr: ["DRY", "RESISTANT"],
  or: ["OILY", "RESISTANT"],
};

const TOP_ROW_CONCERNS = [
  { id: "dark_circles", label: "DARK CIRCLES" },
  { id: "signs_of_aging", label: "SIGNS OF AGING" },
  { id: "dullness", label: "DULLNESS/\nLACKLUSTER TONE" },
];

const MIDDLE_ROW_CONCERNS = [
  { id: "sun_damage_1", label: "SUN DAMAGE" },
  { id: "uneven_skin_tone", label: "UNEVEN SKIN TONE" },
];

const BOTTOM_ROW_CONCERNS = [
  { id: "dryness_dehydration", label: "DRYNESS/\nDEHYDRATION" },
  { id: "textural_irregularities", label: "TEXTURAL\nIRREGULARITIES" },
  { id: "sun_damage_2", label: "SUN DAMAGE" },
];

export default function SummaryPage() {
  const [suggestions, setSuggestions] =
    useState<ConcernOption[]>(DEFAULT_SUGGESTIONS);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([
    "clogged_pores",
  ]);
  const [activeDrawerConcern, setActiveDrawerConcern] =
    useState<ConcernOption | null>(null);
  const [ageGroup, setAgeGroup] = useState<string>("20-29");

  useEffect(() => {
    const syncFromLocalStorage = () => {
    try {
      let resolvedTraits: string[] | null = null;
      let topDetectedLabels: string[] = [];

      const rawAnalysis = localStorage.getItem("skinstricAnalysis");
      const parsedAnalysis = rawAnalysis ? JSON.parse(rawAnalysis) : null;
      const payload = parsedAnalysis?.data ?? parsedAnalysis ?? {};
      
      if (payload?.age && typeof payload.age === "object") {
        const topAge = Object.entries(
          payload.age as Record<string, number>,
        ).sort(([, a], [, b]) => b - a)[0];
        if (topAge) setAgeGroup(topAge[0].replace("-", "-"));

        const rawConcerns = 
            payload?.concerns ??
            payload?.cosmetic_concerns ??
            payload?.cosmeticConcerns;

        if (rawConcerns && typeof rawConcerns === "object") {
          topDetectedLabels = Object.entries(
            rawConcerns as Record<string, number>,
          )
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([key]) => key.replace(/_/g, " ").toUpperCase());
        }

        const rawConfirmedSkin = localStorage.getItem(
          "skinstricConfirmedSkinType",
        );
        const confirmedSkin = rawConfirmedSkin
          ? JSON.parse(rawConfirmedSkin)
          : null;
        if (confirmedSkin?.bauman && BAUMAN_TRAITS[confirmedSkin.bauman])
        resolvedTraits = BAUMAN_TRAITS[confirmedSkin.bauman];
      }

      setSuggestions((prev) =>
        prev.map((item) => ({
          ...item,
          detectedItems:
            topDetectedLabels.length > 0
              ? topDetectedLabels
              : item.detectedItems,
          skinTraits: resolvedTraits ?? item.skinTraits,
        }))
      );
    } catch (err) {
      console.error("failed to read analysis details", err);
    }
  }

    queueMicrotask(syncFromLocalStorage);
  }, []);

  const handleConcernClick = (item: ConcernOption) => {
    setActiveDrawerConcern((prev) => (prev?.id === item.id ? null : item));
  };

  const [isExpandedConcerns, setIsExpandedConcerns] = useState<boolean>(false);

  const toggleExtraConcern = (id: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    localStorage.setItem(
      "skinstricSelectedConcerns",
      JSON.stringify(selectedConcerns)
    );

    setLoading(true);
    setTimeout(() => {
        router.push("/formula");
    }, 2000);
  };

  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false)

  if (loading) {
    return (
        <Loading
            text="preparing your formula"
            className="text-gray-400 text-xl md:text-2xl font-semibold mt-4"
            />
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8 overflow-x-hidden">
      <div>
        <Navbar />

        {/* Top-Left Header */}
        <div
          className="px-6 pt-2 transition-opacity duration-300"
        >
          <div className="text-[12px] md:text-[14px] font-bold uppercase tracking-wider">
            a.i. summary
          </div>
          <h1 className="text-4xl md:text-6xl font-normal uppercase tracking-tight mt-1">
            summary
          </h1>
          <p className="text-xs text-gray-600 mt-2 max-w-65 leading-relaxed">
            Based on the conditional logic A.I. recommends to focus on the
            following concerns
          </p>
        </div>

        {/* Left Slide-Out Concern Explanation Drawer */}
        <div
          aria-hidden={!activeDrawerConcern}
          className={`fixed left-6 top-44 bottom-24 z-40 w-[320px] md:w-90 bg-[#f3f3f4] border-t border-[#1a1b1c] shadow-sm transition-transform duration-300 ease-out flex flex-col justify-between ${
            activeDrawerConcern
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-120%] opacity-0 pointer-events-none"
          }`}
        >
          {/* Right-edge dark track bar */}
          <div className="absolute top-0 right-0 w-1 h-4/5 bg-[#1a1b1c]" />

          <div className="p-5 overflow-y-auto h-full flex flex-col justify-between">
            {/* Top Concern Title + Close Button */}
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1b1c]">
                {activeDrawerConcern?.label}
              </h2>
              <button
                type="button"
                onClick={() => setActiveDrawerConcern(null)}
                aria-label="Close details"
                className="text-xs text-gray-500 hover:text-[#1a1b1c] uppercase tracking-wider cursor-pointer pr-2"
              >
                ✕
              </button>
            </div>

            {/* Conditional Logic Breakdown + Bottom-Right ADD/REMOVE Button */}
            <div className="space-y-4 text-xs text-[#1a1b1c] mt-12">
              <p className="text-gray-700">
                You are getting this concern because
              </p>

              <div>
                <p className="text-gray-700">Your age group is</p>
                <p className="font-normal mt-2">{ageGroup}</p>
              </div>

              <div>
                <p className="text-gray-700">A.I. has detected</p>
                <div className="mt-2 font-bold uppercase tracking-wide leading-snug">
                  {activeDrawerConcern?.detectedItems.map((item, index) => (
                    <div key={`${item}-${index}`}>{item}</div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-gray-700">Your skin is</p>
                <div className="mt-2 font-bold uppercase tracking-wide leading-snug">
                  {activeDrawerConcern?.skinTraits.map((trait) => (
                    <div key={trait}>{trait}</div>
                  ))}
                </div>
              </div>

              {activeDrawerConcern && (
                <div className="flex justify-end pt-4 pr-3">
                  <button
                    type="button"
                    onClick={() => {
                      const isAlreadyAdded = selectedConcerns.includes(
                        activeDrawerConcern.id
                      );
                      setSelectedConcerns((prev) =>
                        isAlreadyAdded
                          ? prev.filter((id) => id !== activeDrawerConcern.id)
                          : [...prev, activeDrawerConcern.id]
                      );
                    }}
                    className="text-xs font-bold uppercase tracking-wider text-[#1a1b1c] hover:opacity-60 transition-opacity cursor-pointer"
                  >
                    {selectedConcerns.includes(activeDrawerConcern.id)
                      ? "remove"
                      : "add"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Main Stage: shifts right when left drawer opens, or shifts left when "Haven't Found Yours?" expands */}
        <div
          className={`flex flex-col lg:flex-row items-center justify-center mt-1 gap-16 lg:gap-20 px-6 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            activeDrawerConcern
              ? "lg:translate-x-80"
              : isExpandedConcerns
              ? "lg:-translate-x-80"
              : "translate-x-0 translate-y-0"
          }`}
        >
          {/* Left Column: 3-Diamond A.I. Suggestions Cluster */}
          <div className={`flex items-center justify-center shrink-0 transition-all duration-500 ease-out 
            ${isExpandedConcerns
                ? "opacity-0 -translate-x-16 pointer-events-none"
                : "opacity-100 translate-x-0"
            }`}>
            <div className="grid grid-cols-2 grid-rows-2 gap-1.5 rotate-45">
              {suggestions.map((item) => {
                const isAdded = selectedConcerns.includes(item.id);
                const isInspecting = activeDrawerConcern?.id === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleConcernClick(item)}
                    style={{ gridRowStart: item.row, gridColumnStart: item.col }}
                    className={`w-32 h-32 md:w-36 md:h-36 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isAdded
                        ? "bg-[#1a1b1c] text-[#fcfcfc] border border-[#1a1b1c]"
                        : isInspecting
                        ? "bg-[#f3f3f4] text-[#1a1b1c] border border-[#1a1b1c]"
                        : "bg-[#f3f3f4] text-[#1a1b1c] border border-transparent hover:border-gray-400"
                    }`}
                  >
                    <span className="-rotate-45 text-[11px] font-bold uppercase tracking-wider text-center px-2">
                      {item.label}
                    </span>
                  </button>
                );
              })}

              {/* Right Quadrant Upright Label (Row 1, Col 2) */}
              <div
                style={{ gridRowStart: 1, gridColumnStart: 2 }}
                className="w-32 h-32 md:w-36 md:h-36 flex items-center justify-center pointer-events-none"
              >
                <span className="-rotate-45 text-[10px] font-semibold uppercase tracking-widest text-gray-500 whitespace-nowrap">
                  a.i. suggestions
                </span>
              </div>
            </div>
          </div>

          {/* Center Prompt Text */}
          <div className="text-center lg:text-left shrink-0 px-4">
            <h2 className="text-xs md:text-sm font-bold uppercase tracking-wider">
              i want to focus on
            </h2>
            <p className="text-[11px] text-gray-500 mt-1.5">
              Select or deselect concerns
            </p>
          </div>

          {/* Right Column: Single "Haven't Found Yours?" Diamond OR Expanded 3x3 Grid */}
          <div className="flex items-center justify-center shrink-0">
            {!isExpandedConcerns ? (
              <button
                type="button"
                onClick={() => {
                  setActiveDrawerConcern(null);
                  setIsExpandedConcerns(true);
                }}
                className="group w-32 h-32 md:w-36 md:h-36 border border-gray-200 hover:border-[#1a1b1c] bg-[#fcfcfc] rotate-45 flex items-center justify-center transition-all duration-200 cursor-pointer"
              >
                <div className="-rotate-45 flex flex-col items-center justify-center text-center px-3">
                  <span className="text-xs text-gray-500 mb-1.5">?</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider leading-snug">
                    haven&apos;t found yours?
                  </span>
                </div>
              </button>
            ) : (
              /* Expanded View matching image_QiBoLO.png */
              <div className="flex items-center gap-20">
                {/* Small "<" Back Diamond */}
                <button
                  type="button"
                  onClick={() => setIsExpandedConcerns(false)}
                  aria-label="Return to A.I. suggestions"
                  className="relative z-30 w-8 h-8 border border-[#1a1b1c] bg-[#fcfcfc] rotate-45 flex items-center justify-center hover:scale-110 transition-transform cursor-pointer shrink-0"
                >
                  <span className="absolute inset-0.5 border border-dashed border-[#1a1b1c] pointer-events-none" />
                  <FaPlay className="rotate-135 text-[8px] text-[#1a1b1c]" />
                </button>

                {/* 3 Interlocking Horizontal Rows of Rotated Diamonds */}
                <div className="flex flex-col items-center">
                  {/* Top Row (3 diamonds, shifted right half a diamond) */}
                  <div className="flex items-center gap-14.5 translate-x-23.25">
                    {TOP_ROW_CONCERNS.map((concern) => {
                      const isSelected = selectedConcerns.includes(concern.id);
                      return (
                        <button
                          key={concern.id}
                          type="button"
                          onClick={() => toggleExtraConcern(concern.id)}
                          className={`w-32 h-32 rotate-45 flex items-center justify-center transition-colors duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-[#1a1b1c] text-[#fcfcfc]"
                              : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                          }`}
                        >
                          <span className="-rotate-45 text-[10px] font-bold uppercase tracking-wider text-center px-2 whitespace-pre-line leading-tight">
                            {concern.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Middle Row ("8 / HAVEN'T FOUND YOURS?" + 2 diamonds) */}
                  <div className="flex items-center gap-14.5 -my-8.5">
                    <div className="w-32 h-32 border border-gray-200 bg-[#fcfcfc] rotate-45 flex items-center justify-center pointer-events-none">
                      <div className="-rotate-45 flex flex-col items-center justify-center text-center px-2">
                        <span className="text-xs text-gray-500 mb-1">8</span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-gray-700 leading-snug">
                          haven&apos;t found yours?
                        </span>
                      </div>
                    </div>

                    {MIDDLE_ROW_CONCERNS.map((concern) => {
                      const isSelected = selectedConcerns.includes(concern.id);
                      return (
                        <button
                          key={concern.id}
                          type="button"
                          onClick={() => toggleExtraConcern(concern.id)}
                          className={`w-32 h-32 rotate-45 flex items-center justify-center transition-colors duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-[#1a1b1c] text-[#fcfcfc]"
                              : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                          }`}
                        >
                          <span className="-rotate-45 text-[10px] font-bold uppercase tracking-wider text-center px-2 whitespace-pre-line leading-tight">
                            {concern.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Row (3 diamonds, shifted right half a diamond to match Top Row) */}
                  <div className="flex items-center gap-14.5 translate-x-23.25">
                    {BOTTOM_ROW_CONCERNS.map((concern) => {
                      const isSelected = selectedConcerns.includes(concern.id);
                      return (
                        <button
                          key={concern.id}
                          type="button"
                          onClick={() => toggleExtraConcern(concern.id)}
                          className={`w-32 h-32 rotate-45 flex items-center justify-center transition-colors duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-[#1a1b1c] text-[#fcfcfc]"
                              : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                          }`}
                        >
                          <span className="-rotate-45 text-[10px] font-bold uppercase tracking-wider text-center px-2 whitespace-pre-line leading-tight">
                            {concern.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      {/* Bottom Section: Small "+" Diamond + Footer Navigation */}
      <div className="px-6">
        {/* Bottom-Center "+" Add Concern Trigger (hidden when expanded grid is open) */}
        <div
          className={`flex flex-col items-center justify-center mb-6 transition-opacity duration-300 ${
            isExpandedConcerns ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setActiveDrawerConcern(null);
              setIsExpandedConcerns(true);
            }}
            aria-label="Add custom concern"
            className="w-9 h-9 border border-gray-400 hover:border-[#1a1b1c] rotate-45 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="-rotate-45 text-xs text-gray-500">+</span>
          </button>
          <span className="text-[9px] uppercase tracking-widest text-gray-400 text-center mt-4 leading-tight max-w-27.5">
            or concern to find out more
          </span>
        </div>

                {/*footer row */}
      <div className="group fixed flex justify-center items-center bottom-15 left-8 md:bottom-15 md:left-15 cursor-pointer">
        <Link 
            href="/"
            className="flex justify-center items-center w-10 h-10 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
        >
            <div className="uppercase text-sm -rotate-45">
                <FaPlay className="rotate-180 text-[12px] text-[#fcfcfc]" />
            </div>
        </Link>
        <div className="fixed bottom-15 left-8 md:bottom-15 md:left-15 w-10 h-10 rotate-45 border border-dashed transition-transform duration-300 group-hover:scale-150 pointer-events-none"></div>
        <div className="transition-transform duration-300 group-hover:translate-x-4 ml-4 text-[14px] font-semibold uppercase">back</div>
    </div>
    <div className="fixed bottom-15 right-8 md:bottom-15 md:right-15 z-50 pointer-events-auto">
        <Link
            href="/summary"
            type="button"
            onClick={handleConfirm}
            className="group flex items-center cursor-pointer focus:outline-none disabled:opacity-50"
        >
            <span className="mr-4 text-[#1a1b1c] text-[14px] uppercase tracking-wider font-semibold transition-transform duration-300 group-hover:-translate-x-4">
            get formula
            </span>
            <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <span className="fixed w-10 h-10 flex items-center justify-center border-2 border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-125 pointer-events-none">                  
                <FaPlay className="text-[12px] text-[#fcfcfc] -rotate-45"/>                  
            </span>
            </span>
        </Link>
    </div>
      </div>
    </div>
  </div>
  );
}
