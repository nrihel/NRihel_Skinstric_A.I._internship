"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/navbar";
import { FaPlay } from "react-icons/fa";

interface ConcernItem {
  id: string;
  label: string;
  confidence: number;
  description: string;
}

const DEFAULT_CONCERNS: ConcernItem[] = [
  {
    id: "crows_feet_wrinkle",
    label: "CROW'S FEET WRINKLE",
    confidence: 96,
    description:
      "Orbital wrinkles are closely seen near the outer corners of the eye and are most visible during smiling. Hydrating ingredients are most effective for improving wrinkle depth.",
  },
  {
    id: "eye_bags",
    label: "EYE BAGS",
    confidence: 45,
    description:
      "Mild swelling or puffiness under the eyes caused by fluid retention or weakened periorbital tissue. Cooling peptides and caffeine help visibly firm the under-eye contour.",
  },
  {
    id: "frown_lines",
    label: "FROWN LINES",
    confidence: 32,
    description:
      "Vertical expression lines between the eyebrows formed by repeated muscle contraction. Barrier-supporting hydrators and retinoids help soften surface creasing.",
  },
  {
    id: "tear_trough_depression",
    label: "TEAR TROUGH DEPRESSION",
    confidence: 21,
    description:
      "A natural hollow running from the inner corner of the eye toward the cheek that can cast shadows. Plumping humectants like hyaluronic acid help smooth the transition.",
  },
  {
    id: "forehead_lines",
    label: "FOREHEAD LINES",
    confidence: 2,
    description:
      "Horizontal lines across the forehead associated with facial expressions and sun exposure. Daily broad-spectrum SPF and moisture retention keep skin resilient.",
  },
  {
    id: "undereye_dark_circles",
    label: "UNDEREYE DARK CIRCLES",
    confidence: 1,
    description:
      "Darkened tone beneath the lower eyelid driven by thin skin, vascular visibility, or pigmentation. Vitamin C and niacinamide help brighten the under-eye area.",
  },
  {
    id: "smile_lines",
    label: "SMILE LINES",
    confidence: 0,
    description:
      "Nasolabial folds extending from the sides of the nose to the corners of the mouth. Collagen-supporting actives and deep hydration maintain skin elasticity.",
  },
  {
    id: "undereye_fat_pad",
    label: "UNDEREYE FAT PAD",
    confidence: 0,
    description:
      "Prominence of the lower orbital fat pad beneath the eye. Gentle lymphatic care and firming eye treatments help maintain a smooth, rested appearance.",
  },
];

function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default function Concerns() {
  const [concerns, setConcerns] = useState<ConcernItem[]>(DEFAULT_CONCERNS);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_CONCERNS[0].id);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const applyApiConcerns = (rawJson: unknown) => {
      const root = rawJson as {
        data?: Record<string, unknown>;
        [key: string]: unknown;
      };
      const payload = root?.data ?? root;
      if (!payload || typeof payload !== "object") return;

      // Look for any nested concerns/skin/aging object or top-level numeric scores
      const candidateSource =
        (payload.concerns as Record<string, number>) ??
        (payload.cosmetic_concerns as Record<string, number>) ??
        (payload.aging as Record<string, number>) ??
        (payload as Record<string, number>);

      const normalizedApiMap = new Map<string, number>();
      Object.entries(candidateSource).forEach(([key, val]) => {
        if (typeof val === "number") {
          const pct = val <= 1 ? Math.round(val * 100) : Math.round(val);
          normalizedApiMap.set(normalizeKey(key), pct);
        }
      });

      if (normalizedApiMap.size > 0) {
        const updated = DEFAULT_CONCERNS.map((item) => {
          const matchedScore =
            normalizedApiMap.get(normalizeKey(item.id)) ??
            normalizedApiMap.get(normalizeKey(item.label));
          return matchedScore !== undefined
            ? { ...item, confidence: matchedScore }
            : item;
        });

        setConcerns(updated);
        const topItem = [...updated].sort(
          (a, b) => b.confidence - a.confidence
        )[0];
        if (topItem) setSelectedId(topItem.id);
      }
    };

    const loadConcerns = async () => {
      try {
        // 1. Read saved Phase Two response from localStorage
        const cachedAnalysis = localStorage.getItem("skinstricAnalysis");
        if (cachedAnalysis) {
          applyApiConcerns(JSON.parse(cachedAnalysis));
          setLoading(false);
          return;
        }

        // 2. Fallback: fetch directly from skinstricPhaseTwo if photo exists
        const savedImage = localStorage.getItem("skinstricPhoto");
        if (savedImage) {
          const response = await fetch(
            "https://us-central1-frontend-simplified.cloudfunctions.net/skinstricPhaseTwo",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                image: savedImage,
              }),
            }
          );

          if (response.ok) {
            const data = await response.json();
            localStorage.setItem("skinstricAnalysis", JSON.stringify(data));
            applyApiConcerns(data);
          }
        }
      } catch (error) {
        console.error("Failed to load cosmetic concerns:", error);
      } finally {
        setLoading(false);
      }
    };

    loadConcerns();
  }, []);

  const currentConcern =
    concerns.find((item) => item.id === selectedId) || concerns[0];

  // SVG circle progress math (radius = 140)
  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (currentConcern.confidence / 100) * circumference;

    return (
        <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8">
            <div>
                <Navbar />

                <div className="px-6 pt-2">
                    <div className="text-[18px] font-bold uppercase tracking-wider">
                        a.i. analysis
                    </div>
                    <div className="flex items-center justify-between gap-6 mt-1">
                        <h1 className=" text-4xl md:text-6xl font-normal uppercase tracking-tight">
                            cosmetic concerns
                        </h1>
                        <div className="flex items-center gap-8 mr-8">
                            <Link 
                                href="/weather"
                                aria-label="Previous section"
                                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform"
                            >                
                                <FaPlay className="-rotate-225 text-[10px]" />
                            </Link>
                            <Link 
                                href="/demographics"
                                aria-label="Next section"
                                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform"
                            >                
                                <FaPlay className="-rotate-45 text-[10px]" />
                            </Link>
                        </div>
                    </div>      
                <p className="text-xs uppercase tracking-wider text-gray-600 mt-2">
                    skin health &amp; aging {loading ? "-loading..." : ""}
                </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_320px] gap-4 px-6 mt-8">
                    <div className="grid grid-cols-2 gap-2.5">
                        {concerns.map((item) => {
                            const isSelected = item.id === currentConcern.id;
                            return (
                                <button 
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedId(item.id)}
                                    className={`flex flex-col justify-between h-26 p-3 border-t border-[#1a1b1c] text-left uppercase transition-colors cursor-pointer
                                        ${isSelected
                                            ? "bg-[#1a1b1c] text-[#fcfcfc]"
                                            : "bg-[#fcfcfc] text-[#1a1b1c] hover:bg-gray-200"
                                        }`}
                                >
                                    <span className="text-[12px] font-bold leading-snug tracking-wide">
                                        {item.label}
                                    </span>
                                    <span className="text-xs font-semibold">
                                        {item.confidence} %
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative bg-[#f3f3f3] border-t border-[#1a1b1c] min-h-110 p-6 flex flex-col justify-between">
                        <div className="text-xs font-semibold uppercase tracking-wider">
                            a.i. confidence
                        </div>

                        <div className="self-end mt-8 relative w-72 h-72 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 300 300">
                                <circle
                                    cx="150"
                                    cy="150"
                                    r={radius}
                                    fill="none"
                                    stroke="#d1d5db"
                                    strokeWidth="3"
                                />
                                <circle
                                    cx="150"
                                    cy="150"
                                    r={radius}
                                    fill="none"
                                    stroke="#1a1b1c"
                                    strokeWidth="3"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    className="transition-all duration-500 ease-out"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center text-3xl font-normal">
                                {currentConcern.confidence}
                                <span className="text-sm ml-0.5 mb-3">%</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#f3f3f3] border-t border-[#1a1b1c] min-h-110 p-6 flex flex-col justify-end">
                        <h2 className="text-sm font-bold uppercase tracking-wider mb-3">
                            {currentConcern.label}
                        </h2>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            {currentConcern.description}
                        </p>
                    </div>
                </div>
            </div>

            {/*footer bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-8">
                <div className="group flex justify-center items-center cursor-pointer z-50">
                    <Link 
                        href="/analysis"
                        className="relative flex justify-center items-center w-8 h-8 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
                    >
                        <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                            <FaPlay className="rotate-180 text-[#fcfcfc] text-[12px]" />
                        </div>
                    </Link>
                    <div className="absolute left-6 w-8 h-8 rotate-45 border border-dashed transition-transform duration 300 group-hover:scale-150 pointer-events-none"></div>
                    <div className="transition-transform duration-300 group-hover:translate-x-4 ml-3 text-[14px] font-semibold uppercase">
                        back
                    </div>
                </div>

                <p className="text-xs text-gray-400 text-center">
                    if a.i. estimate is wrong, select the correct one.
                </p>

                <div className="group flex justify-center items-center cursor-pointer z-50">
                    <div className="absolute right-6 w-8 h-8 rotate-45 border border-dashed transition-transform duration 300 group-hover:scale-150 pointer-events-none"></div>
                        <div className="transition-transform duration-300 group-hover:-translate-x-4 mr-3 text-[14px] font-semibold uppercase">
                            summary
                        </div>
                    <Link 
                        href="/summary"
                        className="relative flex justify-center items-center w-8 h-8 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
                    >
                        <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                            <FaPlay className="text-[#fcfcfc] text-[12px]" />
                        </div>
                    </Link>
                    
                </div>
            </div>
        </div>
    )
}