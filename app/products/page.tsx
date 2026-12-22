"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import Navbar from "../components/navbar";
import Loading from "../components/loading";

interface FormulaProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  category: "formula" | "best_sellers";
  tags: string[];
  description: string;
  ingredientGroups: {
    concern: string;
    items: string[];
  }[];
}

interface IngredientModalSpec {
  id: string;
  name: string;
  formulaType: "niacinamide" | "ascorbic_acid" | "citric_acid" | "bakuchiol";
  benefits: string[];
  learnMoreUrl: string;
}

const INGREDIENT_DETAILS: Record<string, IngredientModalSpec> = {
  niacinamide: {
    id: "niacinamide",
    name: "NIACINAMIDE",
    formulaType: "niacinamide",
    benefits: [
      "A multi-functional skincare superstar with several proven benefits for the skin",
      "Great anti-aging, wrinkle smoothing ingredient used at 4–5% concentration",
      "Fades brown spots alone or in combination with amino sugar, acetyl glucosamine",
      "Increases ceramide synthesis that results in a stronger, healthier skin barrier and better skin hydration",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  ascorbic_acid: {
    id: "ascorbic_acid",
    name: "ASCORBIC ACID",
    formulaType: "ascorbic_acid",
    benefits: [
      "Pure bio-active Vitamin C that neutralizes free radicals caused by UV exposure and pollution",
      "Stimulates natural collagen production to visibly firm skin and soften fine lines",
      "Inhibits excess melanin production to fade dark spots and brighten uneven tone",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  citric_acid: {
    id: "citric_acid",
    name: "CITRIC ACID",
    formulaType: "citric_acid",
    benefits: [
      "Alpha-hydroxy acid (AHA) derived from citrus fruits that gently exfoliates dull surface cells",
      "Calibrates formula pH to support optimal skin barrier acid-mantle function",
      "Helps decongest clogged pores and refine uneven skin texture",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  bakuchiol_extract: {
    id: "bakuchiol_extract",
    name: "BAKUCHIOL EXTRACT",
    formulaType: "bakuchiol",
    benefits: [
      "Plant-derived retinol alternative extracted from Psoralea corylifolia seeds",
      "Supports natural collagen renewal and softens fine lines without irritation",
    ],
    learnMoreUrl: "https://nih.gov",
  },
};

function ProductBottleIllustration({
  size = "lg",
  muted = false,
}: {
  size?: "sm" | "lg";
  muted?: boolean;
}) {
  const dimensions = size === "sm" ? "w-7 h-16" : "w-28 h-64 md:w-36 md:h-80";

  return (
    <svg
      viewBox="0 0 120 280"
      className={`${dimensions} mx-auto select-none transition-opacity duration-300 ${
        muted ? "opacity-35" : "opacity-100"
      }`}
      fill="none"
    >
      <defs>
        <linearGradient id="bottleBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ededee" />
          <stop offset="35%" stopColor="#ffffff" />
          <stop offset="80%" stopColor="#f4f4f5" />
          <stop offset="100%" stopColor="#e2e2e4" />
        </linearGradient>
        <linearGradient id="pumpNeck" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e5e5e7" />
          <stop offset="50%" stopColor="#fafafa" />
          <stop offset="100%" stopColor="#dcdce0" />
        </linearGradient>
      </defs>

      {/* Pump Nozzle */}
      <path
        d="M52 14 H76 L80 22 H52 Z"
        fill="url(#pumpNeck)"
        stroke="#d4d4d8"
        strokeWidth="0.8"
      />
      <rect
        x="48"
        y="22"
        width="24"
        height="16"
        rx="2"
        fill="url(#pumpNeck)"
        stroke="#d4d4d8"
        strokeWidth="0.8"
      />
      {/* Collar */}
      <rect
        x="43"
        y="38"
        width="34"
        height="34"
        rx="2"
        fill="url(#pumpNeck)"
        stroke="#d4d4d8"
        strokeWidth="0.8"
      />
      {/* Main Minimalist Square Cosmetic Bottle */}
      <rect
        x="30"
        y="72"
        width="60"
        height="194"
        rx="4"
        fill="url(#bottleBody)"
        stroke="#d4d4d8"
        strokeWidth="1"
      />
      {/* Subtle Side Highlight */}
      <line
        x1="40"
        y1="78"
        x2="40"
        y2="260"
        stroke="#ffffff"
        strokeWidth="2"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

function ChemicalStructureSvg({
  type,
}: {
  type: IngredientModalSpec["formulaType"];
}) {
  if (type === "niacinamide") {
    return (
      <svg
        viewBox="0 0 180 120"
        className="w-40 h-28 mx-auto my-3 text-[#fcfcfc]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <polyline points="68,48 45,61 45,87 62,97" />
        <polyline points="74,97 91,87 91,61 68,48" />
        <line x1="50" y1="64" x2="50" y2="84" />
        <line x1="68" y1="54" x2="86" y2="64" />
        <line x1="73" y1="92" x2="86" y2="84" />
        <text
          x="68"
          y="104"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="11"
          fontWeight="600"
        >
          N
        </text>
        <line x1="91" y1="61" x2="114" y2="48" />
        <line x1="112" y1="49" x2="112" y2="27" />
        <line x1="116" y1="49" x2="116" y2="27" />
        <text
          x="114"
          y="22"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="11"
          fontWeight="600"
        >
          O
        </text>
        <line x1="114" y1="48" x2="135" y2="60" />
        <text
          x="138"
          y="66"
          textAnchor="start"
          fill="currentColor"
          stroke="none"
          fontSize="11"
          fontWeight="600"
        >
          NH
          <tspan dy="3" fontSize="8">
            2
          </tspan>
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 120"
      className="w-40 h-28 mx-auto my-3 text-[#fcfcfc]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <polygon points="75,40 105,60 95,95 55,95 45,60" />
      <line x1="75" y1="40" x2="75" y2="20" />
      <line x1="105" y1="60" x2="128" y2="52" />
      <line x1="45" y1="60" x2="24" y2="52" />
      <text
        x="75"
        y="16"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="10"
        fontWeight="600"
      >
        OH
      </text>
      <text
        x="132"
        y="55"
        textAnchor="start"
        fill="currentColor"
        stroke="none"
        fontSize="10"
        fontWeight="600"
      >
        O
      </text>
      <text
        x="20"
        y="55"
        textAnchor="end"
        fill="currentColor"
        stroke="none"
        fontSize="10"
        fontWeight="600"
      >
        HO
      </text>
    </svg>
  );
}

export default function ProductsPage() {
  const [isMounting, setIsMounting] = useState<boolean>(true);
  const [userName, setUserName] = useState<string>("EUGENIA");
  const [formulaCode, setFormulaCode] = useState<string>("0010345");
  const [showCodeTooltip, setShowCodeTooltip] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<"formula" | "best_sellers">(
    "formula"
  );
  const [products, setProducts] = useState<FormulaProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    "wrinkle_correcting_serum_mask"
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({
    wrinkle_correcting_serum_mask: 1,
    wrinkle_correcting_concentrate: 0,
    pore_refining_concentrate: 0,
    wrinkle_correcting_cleanser: 0,
    best_seller_barrier_serum: 1,
    best_seller_peptide_cream: 0,
  });

  // Right-panel views: "summary" (Image 1), "ingredients" (Image 2), "detail" (Image 4)
  const [rightPanelMode, setRightPanelMode] = useState<
    "summary" | "ingredients" | "detail"
  >("summary");
  const [selectedIngredientKey, setSelectedIngredientKey] =
    useState<string>("niacinamide");
  const [detailTab, setDetailTab] = useState<"formula" | "benefits">("formula");

  // Hydrate dynamic formula, concerns, and user name from localStorage on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        // 1. User Name
        const rawUser = localStorage.getItem("skinstricUser");
        if (rawUser) {
          const parsedUser = JSON.parse(rawUser);
          if (parsedUser?.name) {
            setUserName(parsedUser.name.trim().split(" ")[0].toUpperCase());
          }
        }

        // 2. Formula Data from /formula
        const rawFormula = localStorage.getItem("skinstricConfirmedFormula");
        const parsedFormula = rawFormula ? JSON.parse(rawFormula) : null;

        const chosenIngredients: string[] =
          parsedFormula?.ingredients?.length > 0
            ? parsedFormula.ingredients
            : ["niacinamide", "ascorbic_acid", "citric_acid"];

        const formattedActives = chosenIngredients
          .map((id: string) => id.replace(/_/g, " ").toUpperCase())
          .join(", ");

        const fragranceTag = parsedFormula?.fragrance || "Fragrance-Free";
        const consistencyTag = parsedFormula?.consistency || "THIC";
        const baseTag = parsedFormula?.base || "WATERY";
        const preservativeTag = parsedFormula?.preservative || "Triclosan";

        const dynamicTags = [
          fragranceTag,
          baseTag,
          consistencyTag,
          preservativeTag,
        ];

        // Generate a deterministic formula code from user selections
        const codeHash = Math.abs(
          (formattedActives + fragranceTag + baseTag)
            .split("")
            .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
        )
          .toString()
          .slice(0, 5)
          .padStart(5, "0");
        setFormulaCode(`00${codeHash}`);

        const primaryTitle = parsedFormula?.serumName
          ? `${parsedFormula.serumName} MASK`
          : "WRINKLE CORRECTING SERUM MASK";

        const builtProducts: FormulaProduct[] = [
          {
            id: "wrinkle_correcting_serum_mask",
            name: primaryTitle,
            subtitle: `WITH ${formattedActives || "NIACINAMIDE & PEPTIDES"}`,
            price: 249.0,
            category: "formula",
            tags: dynamicTags,
            description:
              "A multi-tasking daily recovery serum formulated with your custom active ratios to strengthen the skin barrier, visibly refine texture, and restore balanced hydration.",
            ingredientGroups: [
              {
                concern: "dark circles:",
                items: ["Niacinamide"],
              },
              {
                concern: "wrinkling:",
                items: ["Ascorbic Acid"],
              },
              {
                concern: "anti-inflammatory:",
                items: ["Citric Acid", "Bakuchiol Extract"],
              },
              {
                concern: "moisturizing:",
                items: [baseTag, consistencyTag],
              },
            ],
          },
          {
            id: "wrinkle_correcting_concentrate",
            name: "WRINKLE CORRECTING CONCENTRATE",
            subtitle: "WITH ASCORBIC ACID & PEPTIDES",
            price: 149.67,
            category: "formula",
            tags: dynamicTags,
            description:
              "High-potency targeted concentrate engineered to smooth fine lines, boost natural collagen synthesis, and improve overall skin elasticity.",
            ingredientGroups: [
              {
                concern: "wrinkling:",
                items: ["Ascorbic Acid", "Niacinamide"],
              },
              {
                concern: "moisturizing:",
                items: ["Citric Acid"],
              },
            ],
          },
          {
            id: "pore_refining_concentrate",
            name: "PORE-REFINING & SKIN TONE CONCENTRATE",
            subtitle: "WITH NIACINAMIDE & CITRIC ACID",
            price: 149.67,
            category: "formula",
            tags: dynamicTags,
            description:
              "Clarifying resurfacing treatment tailored to decongest pores, balance excess surface sebum, and unify uneven skin tone.",
            ingredientGroups: [
              {
                concern: "pores & tone:",
                items: ["Niacinamide", "Citric Acid"],
              },
            ],
          },
          {
            id: "wrinkle_correcting_cleanser",
            name: "CUSTOM BALANCING CLEANSER",
            subtitle: `WITH ${baseTag} BASE`,
            price: 195.0,
            category: "formula",
            tags: dynamicTags,
            description:
              "pH-calibrated daily cleanser customized to your preferred texture and base to purify without stripping essential barrier lipids.",
            ingredientGroups: [
              {
                concern: "barrier care:",
                items: ["Niacinamide", "Citric Acid"],
              },
            ],
          },
          {
            id: "best_seller_barrier_serum",
            name: "CELLULAR BARRIER RECOVERY SERUM",
            subtitle: "CLINICAL SIGNATURE FORMULA",
            price: 320.0,
            category: "best_sellers",
            tags: ["Fragrance-Free", "WATERY", "LIGHT"],
            description:
              "Our most-requested universal barrier serum combining 5% Niacinamide with multi-weight hydration factors.",
            ingredientGroups: [
              {
                concern: "barrier repair:",
                items: ["Niacinamide", "Ascorbic Acid"],
              },
            ],
          },
          {
            id: "best_seller_peptide_cream",
            name: "BIO-PEPTIDE DENSITY EMULSION",
            subtitle: "CLINICAL SIGNATURE FORMULA",
            price: 410.0,
            category: "best_sellers",
            tags: ["Fragrance-Free", "EMULSION", "THIC"],
            description:
              "Rich restorative emulsion designed to lock in moisture and visibly firm fatigued skin overnight.",
            ingredientGroups: [
              {
                concern: "firmness:",
                items: ["Ascorbic Acid", "Citric Acid"],
              },
            ],
          },
        ];

        setProducts(builtProducts);
      } catch (err) {
        console.error("Failed to hydrate products page:", err);
      } finally {
        setIsMounting(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (isMounting) {
    return (
      <Loading
        text="generating your custom products"
        className="text-gray-400 text-xl md:text-2xl font-semibold mt-4"
      />
    );
  }

  const visibleProducts = products.filter((p) => p.category === activeTab);
  const activeProduct =
    visibleProducts.find((p) => p.id === selectedProductId) ??
    visibleProducts[0] ??
    products[0];

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const handleRemoveAllFromPacking = () => {
    setQuantities((prev) => {
      const cleared: Record<string, number> = {};
      Object.keys(prev).forEach((key) => {
        cleared[key] = 0;
      });
      return cleared;
    });
  };

  const totalBagCount = products.reduce(
    (sum, product) => sum + product.price * (quantities[product.id] ?? 0),
    0
  );


  const activeIngredientDetail: IngredientModalSpec =
    INGREDIENT_DETAILS[selectedIngredientKey] ?? INGREDIENT_DETAILS.niacinamide;

  const formatPrice = (amount: number) =>
    `${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} USD`;

  const handleRemoveIngredientFromProduct = () => {
    if (!activeProduct) return;

    const targetName = activeIngredientDetail.name.toLowerCase();

    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id !== activeProduct.id) return prod;
        return {
          ...prod,
          ingredientGroups: prod.ingredientGroups
            .map((group) => ({
              ...group,
              items: group.items.filter(
                (item) => item.toLowerCase() !== targetName
              ),
            }))
            .filter((group) => group.items.length > 0),
        };
      })
    );

    setRightPanelMode("ingredients");
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-10 overflow-x-hidden">
      <div>
        <Navbar />

        {/* Top Header Row: Left User Title + Right Formula Code & Remove Action */}
        <div className="px-6 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-normal uppercase tracking-tight leading-[1.05]">
              {userName}&apos;S CUSTOM
              <br />
              SKINCARE
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mt-2">
              your formula
            </p>
          </div>

          {/* Top-Right Formula Code + "Remove all from packing" */}
          <div className="flex flex-wrap items-center gap-4 md:pt-1">
            <div className="relative">
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-gray-500">
                <span>your formula code</span>
                <button
                  type="button"
                  onClick={() => setShowCodeTooltip((prev) => !prev)}
                  aria-label="Formula code info"
                  className="w-3.5 h-3.5 rotate-45 border border-gray-400 flex items-center justify-center text-[8px] text-gray-600 cursor-pointer"
                >
                  <span className="-rotate-45">?</span>
                </button>
              </div>
              <div className="text-sm font-bold tracking-wider mt-1">
                {formulaCode}
              </div>

              {showCodeTooltip && (
                <div className="absolute right-0 top-12 z-40 w-56 bg-[#1a1b1c] text-[#fcfcfc] p-3 text-[10px] leading-relaxed shadow-lg">
                  Save this unique code to reorder or adjust your exact custom
                  formulation anytime.
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleRemoveAllFromPacking}
              className="px-4 py-2.5 bg-[#dcdcdc] hover:bg-gray-300 text-[10px] font-semibold tracking-wide text-gray-700 transition-colors cursor-pointer"
            >
              Remove all from packing
            </button>
          </div>
        </div>

        {/* Main 3-Column Responsive Product Stage */}
        <div className="px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT COLUMN (4 cols): FORMULA / BEST SELLERS Tabs + Product Cards */}
          <div className="lg:col-span-4 flex flex-col">
            {/* Folder-Style Tabs */}
            <div className="flex items-center py-2 border-b border-[#1a1b1c]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("formula");
                  setRightPanelMode("summary");
                }}
                className={`px-4 py-1.5 border border-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === "formula"
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-transparent text-gray-500 hover:text-[#1a1b1c]"
                }`}
              >
                primary
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("best_sellers");
                  setRightPanelMode("summary");
                }}
                className={`px-4 py-1.5 border border-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === "best_sellers"
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-transparent text-gray-500 hover:text-[#1a1b1c]"
                }`}
              >
                secondary
              </button>
            </div>

            {/* Stacked Product Cards */}
            <div className="border-x border-b border-gray-200 divide-y divide-gray-200 max-h-95 overflow-y-auto">
              {visibleProducts.map((product) => {
                const isSelected = activeProduct?.id === product.id;
                const qty = quantities[product.id] ?? 0;

                return (
                  <div
                    key={product.id}
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setRightPanelMode("summary");
                    }}
                    className={`p-4 transition-colors cursor-pointer flex items-center gap-4 ${
                      isSelected
                        ? "bg-[#1a1b1c] text-[#fcfcfc]"
                        : "bg-[#fcfcfc] text-[#1a1b1c] hover:bg-[#f3f3f4]"
                    }`}
                  >
                    {/* Thumbnail Bottle */}
                    <div className="w-12 shrink-0 flex items-center justify-center">
                      <ProductBottleIllustration size="sm" muted={!isSelected} />
                    </div>

                    {/* Product Info + Stepper + Price */}
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold uppercase tracking-wider leading-snug">
                        {product.name}
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        {/* Quantity Stepper with Rotated Diamond Counter */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className={`text-xs font-bold px-1 cursor-pointer ${
                              isSelected
                                ? "text-gray-300 hover:text-[#fcfcfc]"
                                : "text-gray-400 hover:text-[#1a1b1c]"
                            }`}
                          >
                            -
                          </button>

                          <span
                            className={`w-5 h-5 rotate-45 flex items-center justify-center text-[9px] font-bold ${
                              isSelected
                                ? "bg-[#fcfcfc] text-[#1a1b1c]"
                                : "bg-[#1a1b1c] text-[#fcfcfc]"
                            }`}
                          >
                            <span className="-rotate-45">{qty}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className={`text-xs font-bold px-1 cursor-pointer ${
                              isSelected
                                ? "text-gray-300 hover:text-[#fcfcfc]"
                                : "text-gray-400 hover:text-[#1a1b1c]"
                            }`}
                          >
                            +
                          </button>
                        </div>

                        {/* Price */}
                        <div
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isSelected ? "text-[#fcfcfc]" : "text-gray-700"
                          }`}
                        >
                          {formatPrice(qty > 0 ? product.price * qty : product.price)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CENTER COLUMN (4 cols): Hero Product Bottle */}
          <div className="lg:col-span-4 flex items-center justify-center py-4">
            <ProductBottleIllustration size="lg" />
          </div>

          {/* RIGHT COLUMN (4 cols): Summary View / Ingredients Breakdown / Dark Chemical Modal */}
          <div className="lg:col-span-4">
            {/* VIEW 1: Default Product Summary */}
            {activeProduct && rightPanelMode === "summary" && (
              <div className="max-w-md mx-auto lg:mx-0">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  {activeProduct.name}
                </h2>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                  {activeProduct.subtitle}
                </p>

                {/* Formula Attribute Tags */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {activeProduct.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="px-2.5 py-1 border border-gray-300 text-[9px] font-medium tracking-wide text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Description */}
                <p className="text-[11px] text-gray-600 leading-relaxed mt-5">
                  {activeProduct.description}
                </p>

                {/* Bottom Action Buttons: VIEW INGREDIENTS + & SEE OTHER OPTIONS */}
                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <button
                    type="button"
                    onClick={() => setRightPanelMode("ingredients")}
                    className="px-4 py-2.5 border border-[#1a1b1c] bg-[#fcfcfc] hover:bg-gray-100 text-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span>view ingredients</span>
                    <span>+</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab((prev) =>
                        prev === "formula" ? "best_sellers" : "formula"
                      )
                    }
                    className="px-4 py-2.5 bg-[#1a1b1c] hover:bg-[#1a1b1c]/85 text-[#fcfcfc] text-[10px] font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span>see other options</span>
                    <span>&gt;</span>
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 2: Light-Gray Concern-Grouped Ingredients Card */}
            {activeProduct && rightPanelMode === "ingredients" && (
              <div className="bg-[#f3f3f4] border-t-2 border-[#1a1b1c] p-5 max-w-md mx-auto lg:mx-0">
                <div className="flex items-center justify-between pb-3 border-b border-gray-300">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      view ingredients
                    </span>
                    <span className="w-3.5 h-3.5 rotate-45 border border-gray-400 flex items-center justify-center text-[8px] text-gray-600">
                      <span className="-rotate-45">?</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRightPanelMode("summary")}
                    aria-label="Collapse ingredients"
                    className="text-xs text-gray-600 hover:text-[#1a1b1c] cursor-pointer"
                  >
                    ⌃
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {activeProduct.ingredientGroups.map((group) => (
                    <div key={group.concern}>
                      <div className="text-[10px] font-medium text-gray-500 mb-2">
                        {group.concern}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const lookupKey = item
                            .toLowerCase()
                            .replace(/\s+/g, "_");
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => {
                                setSelectedIngredientKey(lookupKey);
                                setDetailTab("formula");
                                setRightPanelMode("detail");
                              }}
                              className="group flex items-center gap-2 bg-[#e4e4e6] hover:bg-[#d8d8dc] pl-2.5 pr-1.5 py-1 text-[10px] font-medium text-[#1a1b1c] transition-colors cursor-pointer"
                            >
                              <span>{item}</span>
                              <span className="w-3.5 h-3.5 bg-[#1a1b1c] text-[#fcfcfc] flex items-center justify-center text-[10px] font-bold leading-none">
                                +
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 3: Dark Chemical Formula & Clinical Benefits Panel */}
            {rightPanelMode === "detail" && (
              <div className="bg-[#1a1b1c] text-[#fcfcfc] max-w-md mx-auto lg:mx-0 shadow-xl">
                {/* Header */}
                <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rotate-45 border border-[#fcfcfc]" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {activeIngredientDetail.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRightPanelMode("ingredients")}
                    aria-label="Back to ingredients list"
                    className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Chemical Diagram & Clinical Description */}
                <div className="px-5 py-4">
                  {detailTab === "formula" && (
                    <ChemicalStructureSvg
                      type={activeIngredientDetail.formulaType}
                    />
                  )}

                  <div className="space-y-3 text-[11px] leading-relaxed text-gray-200 mt-2">
                    {activeIngredientDetail.benefits.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>

                {/* Bottom Tabs: REMOVE | REPLACE | LEARN MORE */}
                <div className="px-5 py-3 border-t border-[#fcfcfc]/80 flex items-center justify-end text-[9px] font-bold uppercase tracking-wider">
                  <div className="flex items-center justify-end gap-4">
                    <button
                      type="button"
                      onClick={handleRemoveIngredientFromProduct}
                      className={`uppercase hover:underline hover:underline-offset-4"
                          : "text-gray-400 hover:text-[#fcfcfc]"
                      }`}
                    >
                      remove
                    </button>
                    <Link
                      href="/formula"
                      className="text-[#fcfcfc] mr-4 hover:opacity-75 transition-opacity cursor-pointer"
                    >
                      replace
                    </Link>
                  </div>

                  <a
                    href={activeIngredientDetail.learnMoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#fcfcfc] hover:opacity-75 transition-opacity"
                  >
                    learn more
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation: BACK & PROCEED TO CHECKOUT */}
      <div className="px-6 pt-10 flex items-center justify-between">
        <Link
          href="/formula"
          className="group flex items-center cursor-pointer"
        >
          <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <span className="absolute inset-0.5 border border-dashed border-[#1a1b1c] transition-tranform duration-300 group-hover:scale-135 pointer-events-none" />
            <FaPlay className="rotate-135 text-[9px] text-[#fcfcfc]" />
          </span>
          <span className="ml-4 text-xs font-bold uppercase tracking-wider transition-transform duration-300 group-hover:translate-x-4">
            back
          </span>
        </Link>

        <Link
          href="/checkout"
          onClick={() =>
            localStorage.setItem(
              "skinstricCart",
              JSON.stringify({
                formulaCode,
                items: products.map((p) => ({
                  id: p.id,
                  name: p.name,
                  price: p.price,
                  quantity: quantities[p.id] ?? 0,
                })),
              })
            )
          }
          className="group flex items-center cursor-pointer"
        >
          <span className="mr-4 text-right text-[10px] font-bold uppercase tracking-wider leading-tight transition-transform duration-300 group-hover:-translate-x-4">
            proceed to
            <br />
            checkout ${totalBagCount}
          </span>
          <div className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <div className="absolute inset-0.5 border border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-135 pointer-events-none" />
            <FaPlay className="-rotate-45 text-[9px] text-[#fcfcfc]" />
          </div>
        </Link>
      </div>
    </div>
  );
}