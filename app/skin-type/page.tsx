"use client"

import { useEffect, useState } from "react"
import { FaPlay } from "react-icons/fa"
import Navbar from "../components/navbar"
import Link from "next/link"

type ScaleKey = 
    | "fitzpatrick"
    | "bauman"
    | "goldman"
    | "lancer"
    | "vanLuschan";

interface SkinToneOption {
    id: string;
    apiKeys?: string[];
    label: string;
    swatchColor: string;
    confidence: number;
    subtitle: string;
    detail: string;
}

interface ScaleCategory {
    key: ScaleKey;
    title: string;
    options: SkinToneOption[];
}

const DEFAULT_SCALES: Record<ScaleKey, ScaleCategory> = {
    fitzpatrick: {
        key: "fitzpatrick",
        title: "FITZPATRICK SKIN TYPE",
        options: [
            {
                id: "1_type",
                label: "1 TYPE",
                swatchColor: "#F9E4D4",
                confidence: 8,
                subtitle: "very fair skin",
                detail: "Always burns, never tans",
            },
            {
                id: "2_type",
                label: "2 TYPE",
                swatchColor: "#f3d2b8",
                confidence: 24,
                subtitle: "Darker white skin",
                detail: "Tans after initial burn",
            },
            {
                id: "3_type",
                label: "3 TYPE",
                swatchColor: "#e0ac83",
                confidence: 33,
                subtitle: "Darker white skin",
                detail: "tans after initial burn",
            },
            {
                id: "4_type",
                label: "4 TYPE",
                swatchColor: "#ba8052",
                confidence: 21,
                subtitle: "Light brown / olive skin",
                detail: "Burns minimally, tans easily",
            },
            {
                id: "5_type",
                label: "5 TYPE",
                swatchColor: "#8c5229",
                confidence: 10,
                subtitle: "Brown skin",
                detail: "Rarely burns, tans darkly",
            },
            {
                id: "6_type",
                label: "6 TYPE",
                swatchColor: "#3d1e10",
                confidence: 4,
                subtitle: "Dark brown / black skin",
                detail: "Never burns, deeply pigmented",
            },
        ],
    },
    bauman: {
        key: "bauman",
        title: "BAUMAN SKIN TYPE",
        options: [
            {
                id: "ds",
                label: "DS",
                swatchColor: "#f3f3f4",
                confidence: 5,
                subtitle: "Dry, Sensitive",
                detail: "Requires gentle barrier repair and calming hydration",
            },
            {
                id: "os",
                label: "OS",
                swatchColor: "#f3f3f4",
                confidence: 38,
                subtitle: "Oily, Sensitive",
                detail: "Needs lightweight, non-comedogenic soothing care",
            },
            {
                id: "dr",
                label: "DR",
                swatchColor: "#f3f3f4",
                confidence: 34,
                subtitle: "Dry, Resistant",
                detail: "Benefits from rich emollients and humectants",
            },
            {
                id: "or",
                label: "OR",
                swatchColor: "#f3f3f4",
                confidence: 23,
                subtitle: "Oily, Resistant",
                detail: "Balanced oil control with daily broad-spectrum SPF",
            },
        ],
    },
    goldman: {
        key: "goldman",
        title: "GOLDMAN",
        options: [
            {
                id: "1a_type",
                label: "1A TYPE",
                swatchColor: "#F9E4D4",
                confidence: 18,
                subtitle: "Very light, high UV sensitivity",
                detail: "Minimal natural melanin protection",
            },
            {
                id: "2a_type",
                label: "2A TYPE",
                swatchColor: "#E0AC83",
                confidence: 49,
                subtitle: "Light to medium, mild sun reactivity",
                detail: "Gradual tanning with sun exposure",
            },
            {
                id: "2b_type",
                label: "2B TYPE",
                swatchColor: "#F3D2B8",
                confidence: 19,
                subtitle: "Medium fair, moderate reactivity",
                detail: "Occasional hyperpigmentation response",
            },
            {
                id: "3a_type",
                label: "3A TYPE",
                swatchColor: "#BA8052",
                confidence: 8,
                subtitle: "Medium olive, low burn risk",
                detail: "Tans readily with minimal redness",
            },
            {
                id: "3b_type",
                label: "3B TYPE",
                swatchColor: "#8C5229",
                confidence: 4,
                subtitle: "Medium dark, resilient tone",
                detail: "Strong baseline UV tolerance",
            },
            {
                id: "4_type_g",
                label: "4 TYPE",
                swatchColor: "#3D1E10",
                confidence: 2,
                subtitle: "Deeply pigmented, very low burn risk",
                detail: "High melanin density",
            },
        ],
    },
    lancer: {
        key: "lancer",
        title: "LANCER ETHNICITY SCALE",
        options: [
            {
                id: "lancer_1",
                label: "1 TYPE",
                swatchColor: "#F9E4D4",
                confidence: 12,
                subtitle: "Northern European heritage",
                detail: "Low post-inflammatory pigment risk",
            },
            {
                id: "lancer_2",
                label: "2 TYPE",
                swatchColor: "#F3D2B8",
                confidence: 25,
                subtitle: "Central European heritage",
                detail: "Mild sensitivity to resurfacing",
            },
            {
                id: "lancer_3",
                label: "3 TYPE",
                swatchColor: "#E0AC83",
                confidence: 38,
                subtitle: "Southern European / Mediterranean",
                detail: "Moderate pigment reactivity",
            },
            {
                id: "lancer_4",
                label: "4 TYPE",
                swatchColor: "#BA8052",
                confidence: 15,
                subtitle: "Middle Eastern / Latin / Asian",
                detail: "Elevated melanin activity",
            },
            {
                id: "lancer_5",
                label: "5 TYPE",
                swatchColor: "#8C5229",
                confidence: 7,
                subtitle: "South Asian / Afro-Caribbean",
                detail: "Gentle pigment-safe actives advised",
            },
            {
                id: "lancer_6",
                label: "6 TYPE",
                swatchColor: "#3D1E10",
                confidence: 3,
                subtitle: "Sub-Saharan African heritage",
                detail: "Rich epidermal melanin protection",
            },
        ],
    },
    vanLuschan: {
        key: "vanLuschan",
        title: "VAN LUSCHAN CHART",
        options: [
            {
                id: "vl_8",
                apiKeys: ["8", "8.0", "8.0 shade", "vl_8"],
                label: "8.0 SHADE",
                swatchColor: "#F9E4D4",
                confidence: 11,
                subtitle: "Light ivory undertone",
                detail: "Scale range 1–10",
            },
            {
                id: "vl_12",
                apiKeys: ["12", "12.0", "12.0 shade", "vl_12"],
                label: "12.0 SHADE",
                swatchColor: "#F3D2B8",
                confidence: 22,
                subtitle: "Warm fair undertone",
                detail: "Scale range 11–14",
            },
            {
                id: "vl_15",
                apiKeys: ["15", "15.0", "15.0 shade", "vl_15"],
                label: "15.0 SHADE",
                swatchColor: "#E0AC83",
                confidence: 41,
                subtitle: "Light-medium neutral undertone",
                detail: "Scale range 15–18",
            },
            {
                id: "vl_21",
                apiKeys: ["21", "21.0", "21.0 shade", "vl-21"],
                label: "21.0 SHADE",
                swatchColor: "#BA8052",
                confidence: 16,
                subtitle: "Medium golden-olive undertone",
                detail: "Scale range 19–23",
            },
            {
                id: "vl_27",
                apiKeys: ["27", "27.0", "27.0 shade", "vl_27"],
                label: "27.0 SHADE",
                swatchColor: "#8C5229",
                confidence: 7,
                subtitle: "Deep warm brown undertone",
                detail: "Scale range 24–29",
            },
            {
                id: "vl_34",
                apiKeys: ["34", "34.0", "34.0 shade", "vl_34"],
                label: "34.0 SHADE",
                swatchColor: "#3D1E10",
                confidence: 3,
                subtitle: "Rich espresso undertone",
                detail: "Scale range 30–36",
            },
        ],
    },
};

const SCALE_ORDER: ScaleKey[] = [
    "fitzpatrick",
    "bauman",
    "goldman",
    "lancer",
    "vanLuschan",
];

const API_SCALE_ALIASES: Record<ScaleKey, string[]> = {
    fitzpatrick: ["fitzpatrick"],
    bauman: ["bauman", "baumann"],
    goldman: ["goldman"],
    lancer: ["lancer"],
    vanLuschan: ["vanLuschan", "van_luschan", "vanluschan"],
};

// grid coordinates for color swatches
const DIAMOND_SLOTS = [
  { row: 1, col: 1, optionIndex: 0 }, // Top-left light
  { row: 1, col: 2, optionIndex: 1 }, // Top-center peach (hover tooltip target)
  { row: 2, col: 3, optionIndex: 3 }, // Top-right tan
  { row: 2, col: 1, optionIndex: 2 }, // Mid-left warm sand
  { row: 3, col: 2, optionIndex: 4 }, // Mid-right chestnut
  { row: 3, col: 3, optionIndex: 5 }, // Bottom deep espresso
];

export default function SkinType() {
    const [scales, setScales] = 
        useState<Record<ScaleKey, ScaleCategory>>(DEFAULT_SCALES);
    const [activeScale, setActiveScale] = useState<ScaleKey>("fitzpatrick");
    const [selectedByScale, setSelectedByScale] = useState<
        Record<ScaleKey, string>
    >({
        fitzpatrick: "3_type",
        bauman: "dr",
        goldman: "2a_type",
        lancer: "lancer_3",
        vanLuschan: "vl_15",
    });

    const [aiDefaultSelections, setAiDefaultSelections] = useState<
        Record<ScaleKey, string>
    >({
        fitzpatrick: "3type",
        bauman: "dr",
        goldman: "2a_type",
        lancer: "lancer_3",
        vanLuschan: "vl_15",
    });
    const [hoveredOption, setHoveredOption] = useState<SkinToneOption | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const applyApiPayload = (rawJson: unknown) => {
            const root = rawJson as {
                data?: Record<string, unknown>;
                [key: string]: unknown;
            };
            const payload = root?.data ?? root;
            if (!payload || typeof payload !== "object") return;

            const skinData = (payload.skin_type ??
                payload.skinType ??
                payload) as Record<string, unknown>;

            if (skinData && typeof skinData === "object") {
                const topSelections: Partial<Record<ScaleKey, string>> = {};
                setScales((prev) => {
                    const updated = { ...prev };
                    (Object.keys(updated) as ScaleKey[]).forEach((scaleKey) => {
                        const aliasKey = API_SCALE_ALIASES[scaleKey].find(
                            (k) => skinData[k] !== undefined
                        );
                        const rawScaleValue = aliasKey ? skinData[aliasKey] : undefined;

                        if (rawScaleValue && typeof rawScaleValue === "object") {
                            const apiScores = rawScaleValue as Record<string, number>;
                            const normalizedScores: Record<string, number> = {};
                            Object.entries(apiScores).forEach(([k, v]) => {
                                normalizedScores[k.toLowerCase().trim()] = v;
                            });

                            const mappedOptions = updated[scaleKey].options.map((opt) => {
                                const candidateKeys = [
                                    opt.id.toLowerCase(),
                                    opt.label.toLowerCase(),
                                    ...(opt.apiKeys ?? []).map((k) => k.toLowerCase()),
                                ];
                                const matchedKey = candidateKeys.find(
                                    (k) => typeof normalizedScores[k] === "number"
                                );
                                if (matchedKey !== undefined) {
                                    const val = normalizedScores[matchedKey];
                                    return {
                                        ...opt,
                                        confidence:
                                            val <= 1 ? Math.round(val * 100) : Math.round(val),
                                    };
                                }
                                return opt;
                            });
                            
                            updated[scaleKey] = {
                                ...updated[scaleKey],
                                options: mappedOptions,
                            };

                            const bestOption = [...mappedOptions].sort(
                                (a, b) => b.confidence - a.confidence
                            )[0];
                            if (bestOption) {
                                topSelections[scaleKey] = bestOption.id;
                            }
                        }
                        
                        if (
                            typeof rawScaleValue === "string" ||
                            typeof rawScaleValue === "number"
                        ) {
                            const target = String(rawScaleValue).toLowerCase().trim();
                            const matchedOpt = updated[scaleKey].options.find((opt) =>
                                [
                                    opt.id.toLowerCase(),
                                    opt.label.toLowerCase(),
                                    ...(opt.apiKeys ?? []).map((k) => k.toLowerCase()),
                                ].includes(target)
                            );
                            if (matchedOpt) {
                                topSelections[scaleKey] = matchedOpt.id;
                            }
                        }
                    });

                    return updated;
                });

                if (Object.keys(topSelections).length > 0) {
                    setSelectedByScale((prev) => ({ ...prev, ...topSelections }));
                    setAiDefaultSelections((prev) => ({ ...prev, ...topSelections}));
                }
            }
        };

        const loadSkinType = async () => {
            try {
                const cachedAnalysis = localStorage.getItem("skinstricAnalysis");
                if (cachedAnalysis) {
                    applyApiPayload(JSON.parse(cachedAnalysis));
                    setLoading(false);
                    return;
                }

                const savedImage = localStorage.getItem("skinstricPhoto");
                if (savedImage) {
                    const response = await fetch(
                        "https://us-central-frontend-simplified.cloudfunctions.net/skinstricPhaseTwo",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type" : "application/json",
                            },
                            body: JSON.stringify({
                                image: savedImage,
                            }),
                        }
                    );

                    if (response.ok) {
                        const data = await response.json();
                        localStorage.setItem("skinstricAnalysis", JSON.stringify(data));
                        applyApiPayload(data);
                    }
                }
            } catch (error) {
                console.error("Failed to load skin type data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadSkinType();
    }, []);

    const currentScale = scales[activeScale];
    const currentSelectedId = selectedByScale[activeScale];
    const currentOption =
        currentScale.options.find((opt) => opt.id === currentSelectedId) ||
        currentScale.options[0];
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    const strokeDashOffset = 
        circumference - (currentOption.confidence / 100) * circumference;
    
    const handleReset = () => {
        setSelectedByScale(aiDefaultSelections);        
    };

    const handleConfirm = () => {
        localStorage.setItem(
            "skinstricConfirmedSkinType",
            JSON.stringify(selectedByScale)
        );
    };
    
     return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8">
      <div>
        <Navbar />

        {/* Header */}
        <div className="px-6 pt-2">
          <div className="text-[18px] font-bold uppercase tracking-wider">
            a.i. analysis
          </div>
          <div className="flex items-center justify-between gap-6 mt-1">
            <h1 className="text-4xl md:text-6xl font-normal uppercase tracking-tight">
              skin type
            </h1>
            <div className="flex items-center gap-8 mr-8">
              <Link
                href="/demographics"
                aria-label="Previous section"
                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform"
              >
                <FaPlay className="-rotate-225 text-[10px]" />
              </Link>
              <Link
                href="/weather"
                aria-label="Next section"
                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform"
              >
                <FaPlay className="-rotate-45 text-[10px]" />
              </Link>
            </div>
          </div>
          <p className="text-xs uppercase tracking-wider text-gray-600 mt-2">
            skin-related characteristics
          </p>
        </div>

        {/* 3-Column Grid (wraps Left, Center, AND Right columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_320px] gap-4 px-6 mt-6 items-start">
          {/* Left Column */}
          <div className="flex flex-col border-t border-[#1a1b1c]">
            {SCALE_ORDER.map((key, idx) => {
              const scale = scales[key];
              const isActive = activeScale === key;
              const selectedOpt =
                scale.options.find((o) => o.id === selectedByScale[key]) ||
                scale.options[0];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveScale(key)}
                  className={`flex flex-col justify-between h-22 px-4 py-3 text-left uppercase transition-colors cursor-pointer ${
                    idx !== 0 ? "border-t border-gray-300" : ""
                  } ${
                    isActive
                      ? "bg-[#1a1b1c] text-[#fcfcfc]"
                      : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                  }`}
                >
                  <span className="text-xs font-bold tracking-wider">
                    {scale.title}
                  </span>
                  <span className="text-xs font-semibold tracking-wide opacity-90">
                    {selectedOpt.label}
                  </span>
                </button>
              );
            })}
          </div>

          
          {/* Center Column */}
          <div className="relative flex flex-col items-center justify-start pt-2 min-h-95">
            {activeScale !== "vanLuschan" && hoveredOption && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#1a1b1c] text-[#fcfcfc] px-5 py-3 shadow-lg text-left min-w-52.5 pointer-events-none z-30">
                <div className="text-xs font-bold uppercase tracking-wider mb-1">
                  {hoveredOption.label}
                </div>
                <div className="text-[11px] text-gray-200">
                  {hoveredOption.subtitle}
                </div>
                <div className="text-[11px] text-gray-400">
                  {hoveredOption.detail}
                </div>
              </div>
            )}

            {activeScale === "bauman" ? (
              <div className="relative flex items-center justify-center mt-8">
                <div className="grid grid-cols-2 gap-20">
                  {currentScale.options.slice(0, 4).map((option) => {
                    const isSelected = option.id === currentOption.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onMouseEnter={() => setHoveredOption(option)}
                        onMouseLeave={() => setHoveredOption(null)}
                        onClick={() =>
                          setSelectedByScale((prev) => ({
                            ...prev,
                            bauman: option.id,
                          }))
                        }
                        aria-label={option.label}
                        className={`w-28 h-28 md:w-32 md:h-32 flex rotate-45 items-center justify-center transition-all duration-200 hover:scale-125 cursor-pointer ${
                          isSelected
                            ? "bg-[#1a1b1c] text-[#fcfcfc]"
                            : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                        }`}
                      >
                        <span className="-rotate-45 text-xs font-bold uppercase tracking-wider">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="absolute w-24 h-24 md:w-28 md:h-28 bg-[#fcfcfc] border border-gray-100 rotate-45 pointer-events-none" />
              </div>
            ) : activeScale === "vanLuschan" ? (
              (() => {
                const displayOption = hoveredOption ?? currentOption;
                const displayIndex = Math.max(
                  0,
                  currentScale.options.findIndex(
                    (opt) => opt.id === displayOption.id
                  )
                );

                const getSquareBorderPercent = (index: number, total: number) => {
                  const ratio = total <= 1 ? 0 : index / (total - 1);
                  const dist = ratio * 1.5;

                  if (dist <= 0.5) {
                    // Along the left edge: x = 0%, y goes from 50% (bottom-left midpoint) to 0% (left vertex)
                    return { left: "0%", top: `${(0.5 - dist) * 100}%` };
                  }
                  // Along the top edge: y = 0%, x goes from 0% (left vertex) to 100% (right vertex)
                  return { left: `${(dist - 0.5) * 100}%`, top: "0%" };
                };

                const markerPos = getSquareBorderPercent(
                  displayIndex,
                  currentScale.options.length
                );

                // Maps pointer angle around the diamond center to the closest shade
                const getOptionFromPointer = (
                  e: React.MouseEvent<HTMLDivElement>
                ) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const dx = e.clientX - (rect.left + rect.width / 2);
                  const dy = e.clientY - (rect.top + rect.height / 2);

                  let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
                  if (deg < 0) deg += 360;

                  const clamped = Math.min(360, Math.max(135, deg));
                  const ratio = (clamped - 135) / (360 - 135);
                  const idx = Math.round(
                    ratio * (currentScale.options.length - 1)
                  );
                  return currentScale.options[idx];
                };

                return (
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Van Luschan shade selector"
                    aria-valuemin={1}
                    aria-valuemax={currentScale.options.length}
                    aria-valuenow={displayIndex + 1}
                    onMouseMove={(e) => {
                      const opt = getOptionFromPointer(e);
                      if (opt) setHoveredOption(opt);
                    }}
                    onMouseLeave={() => setHoveredOption(null)}
                    onClick={(e) => {
                      const opt = getOptionFromPointer(e);
                      if (opt) {
                        setSelectedByScale((prev) => ({
                          ...prev,
                          vanLuschan: opt.id,
                        }));
                      }
                    }}
                    className="relative w-80 h-80 md:w-90 md:h-90 flex items-center justify-center cursor-pointer select-none"
                  >
                    {/* Rotated square with gradient border */}
                    <div
                      className="relative z-10 w-55 h-55 md:w-62.5 md:h-62.5 rotate-45 p-[2.5px] pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(38deg, #FAF3E8 0%, #E7C88B 45%, #5C3A21 75%, #1A110B 100%)",
                      }}
                    >
                      <div className="w-full h-full bg-[#fcfcfc]" />

                      {/* Small double-diamond sits INSIDE the rotated square at left: 0% / top: 0%,
                          so -translate-x-1/2 -translate-y-1/2 centers it mathematically on the border line! */}
                      <div
                        style={{ top: markerPos.top, left: markerPos.left }}
                        className="-translate-x-1/2 -translate-y-1/2 absolute z-30 w-5 h-5 bg-[#fcfcfc] border border-[#1a1b1c] flex items-center justify-center transition-all duration-150"
                      >
                        <span className="w-2.5 h-2.5 bg-[#1a1b1c] block" />
                      </div>
                    </div>

                    {/* Centered upright shade label and description */}
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-10 pointer-events-none">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1a1b1c]">
                        {displayOption.label.replace(".0", "")}
                      </span>
                      <span className="text-[11px] text-gray-600 mt-1 max-w-44 leading-snug">
                        {displayOption.subtitle}
                      </span>
                    </div>
                  </div>
                );
              })()
            ) : (

              <div className="grid grid-cols-3 grid-rows-3 gap-4 -rotate-45 mt-10">
                {DIAMOND_SLOTS.map((slot) => {
                  const option = currentScale.options[slot.optionIndex];
                  if (!option) return null;
                  const isSelected = option.id === currentOption.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      style={{
                        gridRowStart: slot.row,
                        gridColumnStart: slot.col,
                      }}
                      onMouseEnter={() => setHoveredOption(option)}
                      onMouseLeave={() => setHoveredOption(null)}
                      onClick={() =>
                        setSelectedByScale((prev) => ({
                          ...prev,
                          [activeScale]: option.id,
                        }))
                      }
                      aria-label={option.label}
                      className={`relative w-18 h-18 md:w-20 md:h-20 flex items-center justify-center transition-transform duration-300 hover:scale-115 hover:z-10 cursor-pointer ${
                        isSelected ? "bg-[#1a1b1c] p-2.5 shadow-md z-10" : "p-0"
                      }`}
                    >
                      <span
                        className="w-full h-full block"
                        style={{ backgroundColor: option.swatchColor }}
                      />
                    </button>
                  );
                })}

                <div
                  style={{ gridRowStart: 2, gridColumnStart: 2 }}
                  className="w-18 h-18 md:w-20 md:h-20 bg-[#fcfcfc] border border-gray-200 flex items-center justify-center pointer-events-none"
                >
                  <span className="rotate-45 text-xs font-bold uppercase tracking-wider text-center px-1">
                    {currentOption.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-52.5">
              <div className="text-xs font-semibold uppercase tracking-wider">
                a.i. confidence
              </div>

              <div className="self-end mt-4 relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#d1d5db"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#1a1b1c"
                    strokeWidth="2.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashOffset}
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xl font-normal">
                  {currentOption.confidence}
                  <span className="text-[11px] ml-0.5 mb-2">%</span>
                </div>
              </div>
            </div>

            <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-52.5">
              <div className="text-xs font-semibold uppercase tracking-wider">
                your result
              </div>

              <div className="mt-8">
                <div className="text-sm font-bold uppercase tracking-wider mb-2">
                  {currentOption.label}
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {currentOption.subtitle}
                </p>
                <p className="text-xs text-gray-500 leading-relaxed mt-0.5">
                  {currentOption.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-8">
        <div className="group relative flex justify-center items-center cursor-pointer z-50">
          <Link
            href="/analysis"
            className="relative flex justify-center items-center w-8 h-8 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
          >
            <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
              <FaPlay className="rotate-180 text-[#fcfcfc] text-[12px]" />
            </div>
          </Link>
          <div className="absolute left-0 w-8 h-8 rotate-45 border border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-150 pointer-events-none" />
          <div className="transition-transform duration-300 group-hover:translate-x-4 ml-3 text-[14px] font-semibold uppercase">
            back
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center">
          if a.i. estimate is wrong, select the correct one.
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 border border-[#1a1b1c] bg-[#fcfcfc] text-[#1a1b1c] text-xs font-semibold uppercase tracking-wider hover:bg-gray-200 transition-colors cursor-pointer"
          >
            reset
          </button>
          <Link
            href="/analysis"
            onClick={handleConfirm}
            className="px-4 py-2 bg-[#1a1b1c] text-[#fcfcfc] text-xs font-semibold uppercase tracking-wider hover:bg-[#1a1b1c]/85 transition-colors cursor-pointer"
          >
            confirm
          </Link>
        </div>
      </div>
    </div>
  );
}