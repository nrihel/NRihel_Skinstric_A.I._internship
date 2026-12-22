"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import Navbar from "../components/navbar";

type ViewLevel = "products" | "cleanser" | "key_ingredients";

interface StageDiamond {
  id: string;
  label: string;
  offsetClass: string;
  count?: number;
  sublabel?: string;
}

interface DrawerConfig {
  id: string;
  categoryLabel: string;
  productLabel: string;
  options: string[];
  multiSelect?: boolean;
}

const CONCERN_LABELS: Record<string, string> = {
  clogged_pores: "CLOGGED PORES",
  wrinkling: "WRINKLING",
  oily_skin: "OILY SKIN",
  dark_circles: "DARK CIRCLES",
  signs_of_aging: "SIGNS OF AGING",
  dullness: "DULLNESS",
  sun_damage_1: "SUN DAMAGE",
  sun_damage_2: "SUN DAMAGE",
  uneven_skin_tone: "UNEVEN SKIN TONE",
  dryness_dehydration: "DRYNESS & DEHYDRATION",
  textural_irregularities: "TEXTURAL IRREGULARITIES",
};

const CONCERN_ACTIVES: Record<string, string[]> = {
  clogged_pores: ["Salicylic Acid 2%", "Niacinamide 5%", "Zinc PCA"],
  wrinkling: ["Retinol 0.3%", "Matrixyl Peptides", "Hyaluronic Acid"],
  oily_skin: ["Niacinamide 10%", "Green Tea Extract", "Zinc PCA"],
  dark_circles: ["Caffeine 3%", "Vitamin K", "Peptide Complex"],
  signs_of_aging: ["Bakuchiol 1%", "CoQ10", "Vitamin C 10%"],
  dullness: ["Vitamin C 15%", "Alpha Arbutin", "Licorice Root"],
  sun_damage_1: ["Tranexamic Acid", "Ferulic Acid", "Vitamin E"],
  sun_damage_2: ["Tranexamic Acid", "Azelaic Acid", "Niacinamide"],
  uneven_skin_tone: ["Azelaic Acid 10%", "Kojic Acid", "Vitamin C"],
  dryness_dehydration: ["Multi-Weight HA", "Ceramide NP", "Panthenol B5"],
  textural_irregularities: ["Lactic Acid 5%", "PHA Gluconolactone", "Squalane"],
};

// Level 1: Choose Product (5 surrounding diamonds around CHOOSE PRODUCT)
const PRODUCT_STAGE: StageDiamond[] = [
  {
    id: "cleanser",
    label: "CLEANSER",
    count: 4,
    offsetClass:
      "-translate-x-[96px] -translate-y-[96px] md:-translate-x-[134px] md:-translate-y-[134px]",
  },
  {
    id: "dark_circles_serum",
    label: "DARK CIRCLES\nSERUM",
    offsetClass:
      "-translate-x-[96px] translate-y-[96px] md:-translate-x-[134px] md:translate-y-[134px]",
  },
  {
    id: "moisturiser",
    label: "MOISTURISER",
    offsetClass:
      "translate-x-[96px] -translate-y-[96px] md:translate-x-[134px] md:-translate-y-[134px]",
  },
  {
    id: "anti_wrinkle_serum",
    label: "ANTI WRINKLE\nSERUM",
    offsetClass:
      "translate-x-[96px] translate-y-[96px] md:translate-x-[134px] md:translate-y-[134px]",
  },
  {
    id: "serum",
    label: "SERUM",
    offsetClass: "translate-x-[192px] md:translate-x-[268px]",
  },
];

// Level 3: Key Ingredients (3 surrounding diamonds around KEY INGREDIENTS)
const INGREDIENTS_STAGE: StageDiamond[] = [
  {
    id: "niacinamide",
    label: "NIACINAMIDE",
    offsetClass:
      "-translate-x-[96px] -translate-y-[96px] md:-translate-x-[134px] md:-translate-y-[134px]",
  },
  {
    id: "citric_acid",
    label: "CITRIC ACID",
    offsetClass:
      "-translate-x-[96px] translate-y-[96px] md:-translate-x-[134px] md:translate-y-[134px]",
  },
  {
    id: "ascorbic_acid",
    label: "ASCORBIC ACID",
    offsetClass:
      "translate-x-[96px] -translate-y-[96px] md:translate-x-[134px] md:-translate-y-[134px]",
  },
];

// Configurations for the left dark slide-out drawer
const DRAWER_CONFIGS: Record<string, DrawerConfig> = {
  serum: {
    id: "serum",
    categoryLabel: "FRAGRANCE",
    productLabel: "SERUM",
    options: ["Fragrance-Free", "Botanical Citrus", "Calming Neroli", "Soft Rose"],
  },
  moisturiser: {
    id: "moisturiser",
    categoryLabel: "FRAGRANCE",
    productLabel: "MOISTURISER",
    options: ["Fragrance-Free", "Ceramide Barrier", "Squalane Rich", "Gel Cream"],
  },
  dark_circles_serum: {
    id: "dark_circles_serum",
    categoryLabel: "FRAGRANCE",
    productLabel: "DARK CIRCLES SERUM",
    options: ["Fragrance-Free", "Caffeine 3%", "Vitamin K", "Peptide Complex"],
  },
  anti_wrinkle_serum: {
    id: "anti_wrinkle_serum",
    categoryLabel: "FRAGRANCE",
    productLabel: "ANTI WRINKLE SERUM",
    options: [
      "Fragrance-Free",
      "Retinol 0.3%",
      "Bakuchiol 1%",
      "Matrixyl Peptides",
    ],
  },
  cleanser_consistency: {
    id: "cleanser_consistency",
    categoryLabel: "CONSISTENCY",
    productLabel: "CLEANSER",
    options: ["THIC", "LIGHT", "GEL-FOAM", "MILKY"],
  },
  cleanser_fragrance: {
    id: "cleanser_fragrance",
    categoryLabel: "FRAGRANCE",
    productLabel: "CLEANSER",
    options: ["Fragrance-Free", "Fresh Cucumber", "Green Tea", "Chamomile"],
    multiSelect: true,
  },
  cleanser_base: {
    id: "cleanser_base",
    categoryLabel: "BASE",
    productLabel: "CLEANSER",
    options: ["WATERY", "AMINO ACID", "CREAM", "MICELLAR"],
  },
};

export default function FormulaPage() {
  const [viewLevel, setViewLevel] = useState<ViewLevel>("products");
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [showAllPerks, setShowAllPerks] = useState<boolean>(false);

  const [primarySerumName, setPrimarySerumName] =
    useState<string>("DARK CIRCLES SERUM");
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([
    "dark_circles",
  ]);
  const [tailoredActives, setTailoredActives] = useState<string[]>([
    "Caffeine 3%",
    "Vitamin K",
    "Peptide Complex",
  ]);

  // Selected Cleanser Key Ingredients (Level 3)
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "niacinamide",
  ]);

  // Selected options for each product/category drawer
  const [drawerSelections, setDrawerSelections] = useState<
    Record<string, string[]>
  >({
    serum: ["Fragrance-Free"],
    moisturiser: ["Fragrance-Free"],
    dark_circles_serum: ["Fragrance-Free"],
    anti_wrinkle_serum: ["Fragrance-Free"],
    cleanser_consistency: ["THIC"],
    cleanser_fragrance: ["Fragrance-Free"],
    cleanser_base: ["WATERY"],
  });

  // Hydrate user's concerns and confirmed skin type from localStorage
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const rawConcerns = localStorage.getItem("skinstricSelectedConcerns");
        const parsedConcerns: string[] = rawConcerns
          ? JSON.parse(rawConcerns)
          : [];

        if (Array.isArray(parsedConcerns) && parsedConcerns.length > 0) {
          setSelectedConcerns(parsedConcerns);

          const primaryKey = parsedConcerns[0];
          const label =
            CONCERN_LABELS[primaryKey] ??
            primaryKey.replace(/_/g, " ").toUpperCase();
          setPrimarySerumName(`${label} SERUM`);

          const computedActives = Array.from(
            new Set(
              parsedConcerns.flatMap((key) => CONCERN_ACTIVES[key] ?? [])
            )
          ).slice(0, 3);

          if (computedActives.length > 0) {
            setTailoredActives(computedActives);
          }
        }

        const rawSkin = localStorage.getItem("skinstricConfirmedSkinType");
        if (rawSkin) {
          const skin = JSON.parse(rawSkin);
          if (skin?.bauman === "os" || skin?.bauman === "or") {
            setDrawerSelections((prev) => ({
              ...prev,
              cleanser_consistency: ["LIGHT"],
              cleanser_base: ["WATERY"],
            }));
          } else if (skin?.bauman === "ds" || skin?.bauman === "dr") {
            setDrawerSelections((prev) => ({
              ...prev,
              cleanser_consistency: ["THIC"],
              cleanser_base: ["CREAM"],
            }));
          }
        }
      } catch (err) {
        console.error("Failed to load formula data from localStorage:", err);
      }
    });
  }, []);

  // Level 2: Cleanser Categories built dynamically with live counts & selected sublabels
  const cleanserStage: StageDiamond[] = [
    {
      id: "key_ingredients",
      label: "KEY INGREDIENTS",
      count: selectedIngredients.length,
      offsetClass:
        "-translate-x-[96px] -translate-y-[96px] md:-translate-x-[134px] md:-translate-y-[134px]",
    },
    {
      id: "fragrance",
      label: "FRAGRANCE",
      count: drawerSelections.cleanser_fragrance?.length ?? 1,
      offsetClass:
        "-translate-x-[96px] translate-y-[96px] md:-translate-x-[134px] md:translate-y-[134px]",
    },
    {
      id: "consistency",
      label: "CONSISTENCY",
      sublabel: drawerSelections.cleanser_consistency?.[0] ?? "THIC",
      offsetClass:
        "translate-x-[96px] -translate-y-[96px] md:translate-x-[134px] md:-translate-y-[134px]",
    },
    {
      id: "base",
      label: "BASE",
      sublabel: drawerSelections.cleanser_base?.[0] ?? "WATERY",
      offsetClass:
        "translate-x-[96px] translate-y-[96px] md:translate-x-[134px] md:translate-y-[134px]",
    },
  ];

  const activeDiamonds =
    viewLevel === "products"
      ? PRODUCT_STAGE
      : viewLevel === "cleanser"
      ? cleanserStage
      : INGREDIENTS_STAGE;

  const centerTitle =
    viewLevel === "products"
      ? "CHOOSE PRODUCT"
      : viewLevel === "cleanser"
      ? "CLEANSER"
      : "KEY INGREDIENTS";

  const activeDrawer = activeDrawerId
    ? DRAWER_CONFIGS[activeDrawerId] ?? null
    : null;

  const handleDiamondClick = (id: string) => {
    if (viewLevel === "products") {
      if (id === "cleanser") {
        setActiveDrawerId(null);
        setViewLevel("cleanser");
        return;
      }
      setActiveDrawerId((prev) => (prev === id ? null : id));
      return;
    }

    if (viewLevel === "cleanser") {
      if (id === "key_ingredients") {
        setActiveDrawerId(null);
        setViewLevel("key_ingredients");
        return;
      }
      const drawerKey = `cleanser_${id}`;
      setActiveDrawerId((prev) => (prev === drawerKey ? null : drawerKey));
      return;
    }

    if (viewLevel === "key_ingredients") {
        setSelectedIngredients((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }
  };

  const toggleDrawerOption = (drawerId: string, option: string) => {
    const config = DRAWER_CONFIGS[drawerId];
    if (!config) return;

    setDrawerSelections((prev) => {
      const current = prev[drawerId] ?? [];
      if (config.multiSelect) {
        const exists = current.includes(option);
        if (exists && current.length === 1) return prev;
        return {
          ...prev,
          [drawerId]: exists
            ? current.filter((item) => item !== option)
            : [...current, option],
        };
      }
      return {
        ...prev,
        [drawerId]: [option],
      };
    });
  };

  const handleSaveFormula = () => {
    localStorage.setItem(
      "skinstricConfirmedFormula",
      JSON.stringify({
        serumName: primarySerumName,
        concerns: selectedConcerns,
        recommendedActives: tailoredActives,
        cleanserIngredients: selectedIngredients,
        customizations: drawerSelections,
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8 overflow-x-hidden">
      <div>
        <Navbar />

         {/* Top-Left Header */}
        <div className="px-6">
          <div className="text-[11px] md:text-[12px] font-bold uppercase tracking-wider">
            customise your formula
          </div>
          <h1 className="text-4xl md:text-6xl font-normal uppercase tracking-tight mt-1">
            customisation
          </h1>
          <p className="text-[11px] uppercase tracking-wider text-gray-600 mt-2">
            select preferred perks
          </p>
        </div>

        {/* left dark slide-out modal */}
        <div
          aria-hidden={!activeDrawer}
          className={`fixed left-6 top-48 bottom-20 z-40 w-[320px] md:w-97.5 bg-[#1a1b1c] text-[#fcfcfc] shadow-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between ${
            activeDrawer
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-120%] opacity-0 pointer-events-none"
          }`}
        >
          <div className="p-6 overflow-y-auto h-full flex flex-col justify-between">
            <div>
              {/* Top Header Row: [PERK] | [PRODUCT] + Close */}
              <div className="flex items-center justify-between pb-3 border-b border-[#fcfcfc]/80">
                <div className="text-xs font-bold uppercase tracking-wider">
                  <span className="text-gray-300">
                    {activeDrawer?.categoryLabel}
                  </span>
                  <span className="mx-2 text-gray-500">|</span>
                  <span>{activeDrawer?.productLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDrawerId(null)}
                  aria-label="Close modal"
                  className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
                >
                  ✕
                </button>
              </div>

             {/* Selectable Options */}
              {activeDrawer && (
                <div className="mt-6 space-y-2.5">
                  {activeDrawer.options.map((option) => {
                    const isPicked = (
                      drawerSelections[activeDrawer.id] ?? []
                    ).includes(option);

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          toggleDrawerOption(activeDrawer.id, option)
                        }
                        className={`w-full px-3.5 py-2.5 text-left text-xs uppercase tracking-wider border transition-colors flex items-center justify-between cursor-pointer ${
                          isPicked
                            ? "bg-[#fcfcfc] text-[#1a1b1c] border-[#fcfcfc] font-bold"
                            : "bg-transparent text-[#fcfcfc] border-gray-700 hover:border-gray-400"
                        }`}
                      >
                        <span>{option}</span>
                        <span>{isPicked ? "✓" : ""}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setActiveDrawerId(null)}
                className="text-xs font-bold uppercase tracking-wider text-[#fcfcfc] hover:opacity-70 cursor-pointer"
              >
                done
              </button>
            </div>
          </div>
        </div>

        {/* Interlocking Diamond Customizer Stage */}
        <div 
            className={`relative flex flex-col items-center justify-center px-6 mt-16 md:mt-20 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            activeDrawer && viewLevel === "products"
              ? "lg:translate-x-52.5"
              : "translate-x-0"
          }`}
        >
          <div className="relative w-85 h-95 md:w-170 md:h-105 flex items-center justify-center">
            {/* Surrounding Interactive Diamonds */}
            {activeDiamonds.map((item) => {
              const isSelected =
                viewLevel === "key_ingredients"
                  ? selectedIngredients.includes(item.id)
                  : activeDrawerId === item.id ||
                    activeDrawerId === `cleanser_${item.id}`;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleDiamondClick(item.id)}
                  className={`absolute ${item.offsetClass} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    viewLevel === "key_ingredients" && isSelected
                      ? "bg-[#1a1b1c] text-[#fcfcfc] z-20"
                      : isSelected
                      ? "bg-[#f3f3f4] text-[#1a1b1c] border border-[#1a1b1c] z-20"
                      : "bg-[#f3f3f4] text-[#1a1b1c] border border-transparent hover:border-gray-400 z-10"
                  }`}
                >
                  <div className="-rotate-45 flex flex-col items-center justify-center text-center px-2">
                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] mb-1 ${
                          viewLevel === "key_ingredients" && isSelected
                            ? "text-gray-300"
                            : "text-gray-400"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                    <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider leading-tight whitespace-pre-line">
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="text-[9px] uppercase tracking-wider text-gray-400 mt-1">
                        {item.sublabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Large Center White Hero Diamond (steps back one level when clicked on sub-views) */}
            <button
              type="button"
              disabled={viewLevel === "products"}
              onClick={() => {
                setActiveDrawerId(null);
                setViewLevel((prev) =>
                  prev === "key_ingredients" ? "cleanser" : "products"
                );
              }}
              aria-label={
                viewLevel === "products"
                  ? centerTitle
                  : `Go back from ${centerTitle}`
              }
              className={`relative z-20 w-44 h-44 md:w-56 md:h-56 bg-[#fcfcfc] border rotate-45 flex items-center justify-center transition-colors duration-200 ${
                viewLevel !== "products"
                  ? "border-gray-300 hover:border-[#1a1b1c] cursor-pointer"
                  : "border-gray-200/70 cursor-default"
              }`}
            >
              <div className="-rotate-45 flex flex-col items-center justify-center text-center px-5">
                {viewLevel === "products" ? (
                  <>
                    <span className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[#1a1b1c] leading-snug">
                      customise your
                      <br />
                      {primarySerumName}
                    </span>
                    <span className="text-[10px] text-gray-400 mt-1.5">
                      select preferred perks
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[#1a1b1c] leading-snug">
                      {centerTitle}
                    </span>
                    <span className="text-[9px] uppercase tracking-widest text-gray-400 mt-1.5">
                      tap to go back
                    </span>
                  </>
                )}
              </div>
            </button>

            {/* Bottom-Right Double-Bordered "+" Diamond: TAP FOR MORE */}
            <button
              type="button"
              onClick={() => setShowAllPerks(true)}
              className="group absolute translate-x-48 translate-y-33.75 md:translate-x-67 md:translate-y-43.75 flex flex-col items-center cursor-pointer z-20"
            >
              <div className="relative w-9 h-9 bg-[#f3f3f4] rotate-45 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <span className="absolute inset-1 border border-gray-300 pointer-events-none" />
                <span className="-rotate-45 text-xs text-gray-600">+</span>
              </div>
              <span className="text-[8px] uppercase tracking-widest text-gray-400 mt-4 whitespace-nowrap">
                tap for more
              </span>
            </button>
          </div>
        </div>
      </div>
          
      {/* Full Formula Summary Modal ("+ TAP FOR MORE") */}
      {showAllPerks && (
        <div
          onClick={() => setShowAllPerks(false)}
          className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fcfcfc] border-t-2 border-[#1a1b1c] p-6 w-full max-w-md shadow-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider">
                your custom formula summary
              </h3>
              <button
                type="button"
                onClick={() => setShowAllPerks(false)}
                className="text-xs text-gray-500 hover:text-[#1a1b1c] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold uppercase tracking-wider text-gray-500">
                  Target Concerns:
                </span>
                <p className="mt-1 font-semibold uppercase">
                  {selectedConcerns
                    .map((c) => CONCERN_LABELS[c] ?? c.replace(/_/g, " "))
                    .join(", ")}
                </p>
              </div>

              <div className="border-t border-gray-200 pt-2">
                <span className="font-bold uppercase tracking-wider text-gray-500">
                  Recommended Serum Actives:
                </span>
                <p className="mt-1 font-semibold uppercase">
                  {tailoredActives.join(", ")}
                </p>
              </div>

              <div className="border-t border-gray-200 pt-2">
                <span className="font-bold uppercase tracking-wider text-gray-500">
                  Cleanser Key Ingredients:
                </span>
                <p className="mt-1 font-semibold uppercase">
                  {selectedIngredients
                    .map((id) => id.replace(/_/g, " "))
                    .join(", ")}
                </p>
              </div>

              <div className="border-t border-gray-200 pt-2">
                <span className="font-bold uppercase tracking-wider text-gray-500">
                  Product Perks:
                </span>
                <div className="mt-1 space-y-1 font-semibold uppercase">
                  <p>Serum: {drawerSelections.serum?.join(", ")}</p>
                  <p>Moisturiser: {drawerSelections.moisturiser?.join(", ")}</p>
                  <p>
                    Cleanser: {drawerSelections.cleanser_consistency?.[0]} /{" "}
                    {drawerSelections.cleanser_base?.[0]}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={() => setShowAllPerks(false)}
                className="px-5 py-2 bg-[#1a1b1c] text-[#fcfcfc] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                close
              </button>
            </div>
          </div>
        </div>
      )} 

    {/* footer row */}
      <div>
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
                href="/products"
                type="button"
                onClick={handleSaveFormula}
                className="group flex items-center cursor-pointer focus:outline-none disabled:opacity-50"
            >
                <span className="mr-4 text-[#1a1b1c] text-[14px] uppercase tracking-wider font-semibold transition-transform duration-300 group-hover:-translate-x-4">
                see products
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
  );
}  
