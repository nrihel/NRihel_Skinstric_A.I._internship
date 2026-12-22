"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import Navbar from "../components/navbar";
import Loading from "../components/loading";

type ViewLevel = "products" | "cleanser" | "key_ingredients";
type ActivePerkDrawer =
  | "fragrance"
  | "consistency"
  | "base"
  | "preservatives"
  | null;

interface StageDiamond {
  id: string;
  label: string;
  offsetClass: string;
  count?: number;
  sublabel?: string;
}

interface NaturalFragranceNote {
  id: string;
  name: string;
  description: string;
}

interface PreservativeNote {
  id: string;
  name: string;
  category: "natural" | "synthetic";
  description: string;
}

interface IngredientSpec {
  id: string;
  name: string;
  subtitle: string;
  rarity: string;
  tags: string[];
  formulaType: "niacinamide" | "ascorbic_acid" | "citric_acid" | "bakuchiol";
  benefits: string[];
  learnMoreUrl?: string;
}

interface SwapRarityTier {
  id: "common" | "rare" | "ultra_rare";
  title: string;
  subtitle: string;
}

interface SwapReplacementOption {
  id: string;
  name: string;
  subtitle: string;
  botanicalName: string;
  tier: "common" | "rare" | "ultra_rare";
  formulaType: "bakuchiol" | "niacinamide" | "citric_acid" | "ascorbic_acid";
  description: string;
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

const NATURAL_FRAGRANCE_NOTES: NaturalFragranceNote[] = [
  {
    id: "tea_tree_oil",
    name: "Tea Tree Oil",
    description:
      "Comes from the leaves of Melaleuca alternifolia, a small tree native to Queensland and New South Wales, Australia",
  },
  {
    id: "almond",
    name: "Almond",
    description:
      "Cold-pressed from sweet Prunus dulcis kernels, imparting a warm, comforting nutty aroma rich in soothing lipids.",
  },
  {
    id: "lavender",
    name: "Lavender",
    description:
      "Steam-distilled from Lavandula angustifolia blossoms to provide a calming herbal profile that helps soothe stressed skin.",
  },
  {
    id: "vanilla",
    name: "Vanilla",
    description:
      "Extracted from cured Vanilla planifolia pods, offering a soft, antioxidant-rich botanical warmth without synthetic perfumes.",
  },
  {
    id: "cucumber",
    name: "Cucumber",
    description:
      "Derived from fresh Cucumis sativus fruit water for a crisp, cooling, and ultra-light botanical scent.",
  },
  {
    id: "saffron",
    name: "Saffron",
    description:
      "Infused from Crocus sativus stigmas, delivering an earthy, luminous floral note prized for brightening care.",
  },
  {
    id: "melon",
    name: "Melon",
    description:
      "Obtained from Cucumis melo fruit extract for a clean, subtly sweet and refreshing finish.",
  },
];

const PRESERVATIVE_NOTES: PreservativeNote[] = [
  {
    id: "triclosan",
    name: "Triclosan",
    category: "synthetic",
    description:
      "Triclosan is incorporated in cosmetics mainly as a preservative, to stop bacteria from growing on the product and spoiling it. It is also used as a biocide in many other personal care products such as deodorants, soaps and shower gels",
  },
  {
    id: "phenoxyethanol",
    name: "Phenoxyethanol",
    category: "synthetic",
    description:
      "A broad-spectrum synthetic glycol ether used at low concentrations (under 1%) to prevent microbial and fungal contamination in water-based formulas.",
  },
  {
    id: "ethylhexylglycerin",
    name: "Ethylhexylglycerin",
    category: "synthetic",
    description:
      "A multifunctional skin-conditioning agent that boosts preservative efficacy while providing a soft, non-tacky feel.",
  },
  {
    id: "methylisothiazolinone",
    name: "Methylisothiazolinone",
    category: "synthetic",
    description:
      "A synthetic isothiazolinone biocide used primarily in rinse-off cleansers to inhibit bacterial growth.",
  },
  {
    id: "methylchloroisothiazolinone",
    name: "Methylchloroisothiazolinone",
    category: "synthetic",
    description:
      "Often paired with methylisothiazolinone in rinse-off formulations for broad-spectrum antimicrobial protection.",
  },
  {
    id: "radish_root_ferment",
    name: "Radish Root Ferment",
    category: "natural",
    description:
      "Derived from Leuconostoc kimchi fermentation, providing natural antimicrobial peptides that protect water-based serums.",
  },
  {
    id: "potassium_sorbate",
    name: "Potassium Sorbate",
    category: "natural",
    description:
      "A nature-identical salt of sorbic acid that prevents mold and yeast growth in clean skincare formulations.",
  },
  {
    id: "sodium_benzoate",
    name: "Sodium Benzoate",
    category: "natural",
    description:
      "Naturally occurring in berries and apples, used alongside mild acids to maintain formula freshness.",
  },
];

const KEY_INGREDIENT_SPECS: Record<string, IngredientSpec> = {
  niacinamide: {
    id: "niacinamide",
    name: "NIACINAMIDE",
    subtitle: "vitamin B3, nicotinamide",
    rarity: "RARE",
    tags: ["vegan", "anti-acne", "anti-inflammatory", "moisturizer"],
    formulaType: "niacinamide",
    benefits: [
      "A multi-functional skincare superstar with several proven benefits for the skin",
      "Great anti-aging, wrinkle smoothing ingredient used at 4–5% concentration",
      "Fades brown spots alone or in combination with amino sugar, acetyl glucosamine",
      "Increases ceramide synthesis that results in a stronger, healthier skin barrier and better skin hydration",
      "Can help to improve several skin conditions including acne, rosacea, and atopic dermatitis",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  ascorbic_acid: {
    id: "ascorbic_acid",
    name: "ASCORBIC ACID",
    subtitle: "L-ascorbic acid, pure vitamin C",
    rarity: "ULTRA-RARE",
    tags: ["vegan", "anti-acne", "anti-inflammatory", "moisturizer"],
    formulaType: "ascorbic_acid",
    benefits: [
      "Pure bio-active Vitamin C that neutralizes free radicals caused by UV exposure and pollution",
      "Stimulates natural collagen production to visibly firm skin and soften fine lines",
      "Inhibits excess melanin production to fade dark spots and brighten uneven tone",
      "Works synergistically with Vitamin E and Ferulic Acid for enhanced stability",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  citric_acid: {
    id: "citric_acid",
    name: "CITRIC ACID",
    subtitle: "alpha-hydroxy acid, tricarboxylic acid",
    rarity: "RARE",
    tags: ["vegan", "anti-acne", "anti-inflammatory", "moisturizer"],
    formulaType: "citric_acid",
    benefits: [
      "Alpha-hydroxy acid (AHA) derived from citrus fruits that gently exfoliates dull surface cells",
      "Calibrates formula pH to support optimal skin barrier acid-mantle function",
      "Helps decongest clogged pores and refine uneven skin texture",
      "Provides mild antioxidant protection against environmental stressors",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  bakuchiol_extract: {
    id: "bakuchiol_extract",
    name: "BAKUCHIOL EXTRACT",
    subtitle: "Psoralea corylifolia",
    rarity: "COMMON",
    tags: ["vegan", "anti-aging", "soothing", "plant-retinol"],
    formulaType: "bakuchiol",
    benefits: [
      "Babchi Seed Carrier Oil (India) is used in Ayurveda as a Carrier Oil for treating dermatological conditions and uneven skin texture",
      "Delivers retinol-like collagen support without dryness, peeling, or photosensitivity",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  rosehip_seed_oil: {
    id: "rosehip_seed_oil",
    name: "ROSEHIP SEED OIL",
    subtitle: "Rosa canina",
    rarity: "COMMON",
    tags: ["vegan", "omega-rich", "barrier-repair", "moisturizer"],
    formulaType: "citric_acid",
    benefits: [
      "Cold-pressed from wild Andean rose seeds, rich in essential omega-3, -6, and -9 fatty acids",
      "Replenishes the lipid barrier and improves skin elasticity",
    ],
    learnMoreUrl: "https://nih.gov",
  },
  carotenoids: {
    id: "carotenoids",
    name: "CAROTENOIDS",
    subtitle: "Dunaliella salina",
    rarity: "COMMON",
    tags: ["vegan", "antioxidant", "brightening", "blue-light-shield"],
    formulaType: "ascorbic_acid",
    benefits: [
      "Bio-fermented beta-carotene and lutein antioxidants derived from micro-algae",
      "Shields skin lipids from oxidative stress and restores a luminous tone",
    ],
    learnMoreUrl: "https://nih.gov",
  },
};

const SWAP_RARITY_TIERS: SwapRarityTier[] = [
  { id: "common", title: "COMMON", subtitle: "usual ingredients" },
  { id: "rare", title: "RARE", subtitle: "hard to obtain" },
  { id: "ultra_rare", title: "ULTRA RARE", subtitle: "ultra hard to obtain" },
];

const SWAP_REPLACEMENT_OPTIONS: SwapReplacementOption[] = [
  {
    id: "rosehip_seed_oil",
    name: "ROSEHIP SEED OIL",
    subtitle: "usual ingredients",
    botanicalName: "Rosa canina",
    tier: "common",
    formulaType: "citric_acid",
    description:
      "Cold-pressed from wild Andean rose seeds, rich in essential omega-3, -6, and -9 fatty acids plus natural trans-retinoic acid to replenish the lipid barrier and improve skin elasticity.",
  },
  {
    id: "bakuchiol_extract",
    name: "BAKUCHIOL EXTRACT",
    subtitle: "hard to obtain",
    botanicalName: "Psoralea corylifolia",
    tier: "common",
    formulaType: "bakuchiol",
    description:
    "Babchi Seed Carrier Oil (India) is used in Ayurveda as a Carrier Oil for treating dermatological conditions of Leucoderma and other disorders of the skins. Babchi Seed Carrier Oil (India) is used in Ayurveda as a Carrier Oil for treating dermatological conditions of Leucoderma and other disorders of the skin without retinol irritation.",
  },
  {
    id: "carotenoids",
    name: "CAROTENOIDS",
    subtitle: "ultra hard to obtain",
    botanicalName: "Dunaliella salina",
    tier: "common",
    formulaType: "ascorbic_acid",
    description:
      "Bio-fermented beta-carotene and lutein antioxidants derived from micro-algae that shield skin lipids from blue-light oxidative stress and restore a healthy, luminous tone.",
  },
  {
    id: "niacinamide",
    name: "NIACINAMIDE",
    subtitle: "hard to obtain",
    botanicalName: "Vitamin B3 / Nicotinamide",
    tier: "rare",
    formulaType: "niacinamide",
    description:
      "A multi-functional water-soluble vitamin that reinforces ceramide synthesis, visibly minimizes enlarged pores, and balances excess surface sebum.",
  },
  {
    id: "ascorbic_acid",
    name: "ASCORBIC ACID",
    subtitle: "ultra hard to obtain",
    botanicalName: "L-Ascorbic Acid",
    tier: "ultra_rare",
    formulaType: "ascorbic_acid",
    description:
      "Pure bio-active Vitamin C that neutralizes environmental free radicals and supports natural collagen synthesis.",
  },
];

const SLOTS = {
  topLeft:
    "-translate-x-[96px] -translate-y-[96px] md:-translate-x-[134px] md:-translate-y-[134px]",
  bottomLeft:
    "-translate-x-[96px] translate-y-[96px] md:-translate-x-[134px] md:translate-y-[134px]",
  topRight:
    "translate-x-[96px] -translate-y-[96px] md:translate-x-[134px] md:-translate-y-[134px]",
  bottomRight:
    "translate-x-[96px] translate-y-[96px] md:translate-x-[134px] md:translate-y-[134px]",
  farRight: "translate-x-[192px] md:translate-x-[268px]",
  topVertex: "-translate-y-[192px] md:-translate-y-[268px]",
  naturalBranch:
    "-translate-x-[192px] translate-y-[0px] md:-translate-x-[268px] md:translate-y-[0px]",
  fragranceFreeBranch:
    "-translate-x-[288px] translate-y-[96px] md:-translate-x-[402px] md:translate-y-[134px]",
  syntheticBranch:
    "-translate-x-[192px] translate-y-[192px] md:-translate-x-[268px] md:translate-y-[268px]",
  preservativesNaturalBranch:
    "translate-x-[288px] -translate-y-[96px] md:translate-x-[402px] md:-translate-y-[134px]",
  preservativesSyntheticBranch:
    "translate-x-[288px] translate-y-[96px] md:translate-x-[402px] md:translate-y-[134px]",
};

function ChemicalFormulaDiagram({
  type,
}: {
  type: IngredientSpec["formulaType"];
}) {
  if (type === "niacinamide") {
    return (
      <svg
        viewBox="0 0 180 120"
        className="w-40 h-28 mx-auto my-3"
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

  if (type === "bakuchiol") {
    return (
      <svg
        viewBox="0 0 260 110"
        className="w-56 h-24 mx-auto my-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <text x="18" y="78" textAnchor="end" fill="currentColor" stroke="none" fontSize="10">
          HO
        </text>
        <line x1="21" y1="74" x2="36" y2="66" />
        <polygon points="54,56 72,66 72,86 54,96 36,86 36,66" />
        <line x1="54" y1="61" x2="67" y2="68" />
        <line x1="67" y1="84" x2="54" y2="91" />
        <line x1="41" y1="84" x2="41" y2="68" />
        <polyline points="72,66 90,56 108,66 126,56" />
        <line x1="90" y1="60" x2="106" y2="69" />
        <line x1="126" y1="56" x2="126" y2="34" />
        <text x="126" y="28" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10">
          CH
          <tspan dy="3" fontSize="7">
            3
          </tspan>
        </text>
        <polyline points="126,56 134,74 120,86" />
        <line x1="130" y1="72" x2="117" y2="83" />
        <text x="116" y="94" textAnchor="end" fill="currentColor" stroke="none" fontSize="10">
          H
          <tspan dy="3" fontSize="7">
            2
          </tspan>
          <tspan dy="-3">C</tspan>
        </text>
        <polyline points="126,56 144,66 162,56 180,66 198,56" />
        <line x1="180" y1="62" x2="196" y2="53" />
        <line x1="198" y1="56" x2="198" y2="36" />
        <text x="198" y="30" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10">
          CH
          <tspan dy="3" fontSize="7">
            3
          </tspan>
        </text>
        <line x1="198" y1="56" x2="214" y2="66" />
        <text x="218" y="72" textAnchor="start" fill="currentColor" stroke="none" fontSize="10">
          CH
          <tspan dy="3" fontSize="7">
            3
          </tspan>
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 120"
      className="w-40 h-28 mx-auto my-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <polygon points="75,40 105,60 95,95 55,95 45,60" />
      <line x1="75" y1="40" x2="75" y2="20" />
      <line x1="105" y1="60" x2="128" y2="52" />
      <line x1="45" y1="60" x2="24" y2="52" />
      <text x="75" y="16" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10" fontWeight="600">
        OH
      </text>
      <text x="132" y="55" textAnchor="start" fill="currentColor" stroke="none" fontSize="10" fontWeight="600">
        O
      </text>
      <text x="20" y="55" textAnchor="end" fill="currentColor" stroke="none" fontSize="10" fontWeight="600">
        HO
      </text>
    </svg>
  );
}

export default function FormulaPage() {
  const [viewLevel, setViewLevel] = useState<ViewLevel>("products");
  const [activePerkDrawer, setActivePerkDrawer] =
    useState<ActivePerkDrawer>(null);
  const [activeProductModal, setActiveProductModal] = useState<string | null>(
    null
  );

  // Key Ingredients states
  const [ingredientIds, setIngredientIds] = useState<string[]>([
    "niacinamide",
    "ascorbic_acid",
    "citric_acid",
  ]);
  const [addedIngredients, setAddedIngredients] = useState<string[]>([
    "ascorbic_acid",
    "citric_acid",
    "niacinamide"
  ]);
  const [activeIngredientSpecId, setActiveIngredientSpecId] = useState<
    string | null
  >(null);
  const [isIngredientLearnMoreOpen, setIsIngredientLearnMoreOpen] =
    useState<boolean>(false);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState<boolean>(false);
  const [showSwapOptions, setShowSwapOptions] = useState<boolean>(false);
  const [selectedSwapTier, setSelectedSwapTier] = useState<
    "common" | "rare" | "ultra_rare" | null
  >(null);
  const [previewSwapOption, setPreviewSwapOption] =
    useState<SwapReplacementOption | null>(null);

  // Fragrance states
  const [fragranceMode, setFragranceMode] = useState<
    "natural" | "fragrance_free" | "synthetic"
  >("natural");
  const [isFragranceModalOpen, setIsFragranceModalOpen] =
    useState<boolean>(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string>("tea_tree_oil");
  const [infoNoteId, setInfoNoteId] = useState<string | null>(null);

  // Preservatives states
  const [preservativeMode, setPreservativeMode] = useState<
    "synthetic" | "natural"
  >("synthetic");
  const [isPreservativesModalOpen, setIsPreservativesModalOpen] =
    useState<boolean>(false);
  const [selectedPreservativeId, setSelectedPreservativeId] =
    useState<string>("triclosan");
  const [preservativeInfoId, setPreservativeInfoId] = useState<string | null>(
    null
  );

  // Consistency & Base states
  const [selectedConsistency, setSelectedConsistency] = useState<string>("THIC");
  const [selectedBase, setSelectedBase] = useState<string>("WATERY");

  const [primarySerumName, setPrimarySerumName] =
    useState<string>("DARK CIRCLES SERUM");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const rawSkin = localStorage.getItem("skinstricConfirmedSkinType");
        if (rawSkin) {
          const skin = JSON.parse(rawSkin);
          if (skin?.bauman === "os" || skin?.bauman === "or") {
            setSelectedConsistency("LIGHT");
            setSelectedBase("WATERY");
          } else if (skin?.bauman === "ds" || skin?.bauman === "dr") {
            setSelectedConsistency("THIC");
            setSelectedBase("SQUALANE");
          }
        }

    const rawConcerns = localStorage.getItem("skinstricSelectedConcerns");
    if (rawConcerns) {
        const parsedConcerns: string[] = JSON.parse(rawConcerns);
        if (Array.isArray(parsedConcerns) && parsedConcerns.length > 0) {
        const primaryKey = parsedConcerns[0];
        const label =
            CONCERN_LABELS[primaryKey] ??
            primaryKey.replace(/_/g, " ").toUpperCase();
        setPrimarySerumName(`${label} SERUM`);
        }
      }
      } catch (err) {
        console.error("Failed to read localStorage:", err);
      }
    });
  }, []);


  // Derived states
  const isFragranceOpen = activePerkDrawer === "fragrance";
  const isNaturalModalOpen =
    isFragranceOpen && fragranceMode === "natural" && isFragranceModalOpen;
  const activeInfoNote =
    NATURAL_FRAGRANCE_NOTES.find((n) => n.id === infoNoteId) ?? null;

  const isPreservativesOpen = activePerkDrawer === "preservatives";
  const filteredPreservatives = PRESERVATIVE_NOTES.filter(
    (p) => p.category === preservativeMode
  );
  const activePreservativeInfo =
    PRESERVATIVE_NOTES.find((p) => p.id === preservativeInfoId) ?? null;

  const activeIngredientSpec: IngredientSpec | null = activeIngredientSpecId
    ? KEY_INGREDIENT_SPECS[activeIngredientSpecId] ?? {
        id: activeIngredientSpecId,
        name: activeIngredientSpecId.replace(/_/g, " ").toUpperCase(),
        subtitle: "",
        rarity: "COMMON",
        tags: ["vegan", "antioxidant", "soothing"],
        formulaType: "bakuchiol",
        benefits: ["Custom botanical active selected for your formula."],
      }
    : null;

  const isCurrentIngredientAdded = activeIngredientSpec
    ? addedIngredients.includes(activeIngredientSpec.id)
    : false;

  const tierReplacements = selectedSwapTier
    ? SWAP_REPLACEMENT_OPTIONS.filter((opt) => opt.tier === selectedSwapTier)
    : [];

  // Level 1: Choose Product Diamonds
  const productDiamonds: StageDiamond[] = [
    { id: "serum", label: "SERUM", offsetClass: SLOTS.topVertex },
    { id: "cleanser", label: "CLEANSER", count: 4, offsetClass: SLOTS.topLeft },
    { id: "mosturiser", label: "MOSTURISER", offsetClass: SLOTS.topRight },
    {
      id: "dark_circles_serum",
      label: primarySerumName.replace(" SERUM", "\nSERUM"),
      offsetClass: SLOTS.bottomLeft,
    },
    {
      id: "anti_wrinkle_serum",
      label: "ANTI WRINKLE\nSERUM",
      offsetClass: SLOTS.bottomRight,
    },
  ];

  // Level 2: Cleanser Category Diamonds
  const cleanserDiamonds: StageDiamond[] = [
    {
      id: "key_ingredients",
      label: "KEY INGREDIENTS",
      count: addedIngredients.length,
      offsetClass: SLOTS.topLeft,
    },
    { id: "consistency", label: "CONSISTANCY", offsetClass: SLOTS.topRight },
    {
      id: "fragrance",
      label: "FRAGRANCE",
      count: 3,
      offsetClass: SLOTS.bottomLeft,
    },
    { id: "base", label: "BASE", offsetClass: SLOTS.bottomRight },
    {
      id: "preservatives",
      label: "PRESERVATIVES",
      count: 2,
      offsetClass: SLOTS.farRight,
    },
  ];

  const activeProductLabel =
    productDiamonds
      .find((p) => p.id === activeProductModal)
      ?.label.replace("\n", " ") ?? "";

  const handleDiamondClick = (id: string) => {
    if (viewLevel === "products") {
      if (id === "cleanser") {
        setActiveProductModal(null);
        setActivePerkDrawer(null);
        setViewLevel("cleanser");
        return;
      }
      setActivePerkDrawer(null);
      setActiveProductModal((prev) => (prev === id ? null : id));
      return;
    }

    if (viewLevel === "cleanser") {
      if (id === "key_ingredients") {
        setActivePerkDrawer(null);
        setIsFragranceModalOpen(false);
        setIsPreservativesModalOpen(false);
        setActiveIngredientSpecId("niacinamide");
        setViewLevel("key_ingredients");
        return;
      }
      if (id === "fragrance") {
        setIsPreservativesModalOpen(false);
        setIsFragranceModalOpen(false);
        setActivePerkDrawer((prev) =>
          prev === "fragrance" ? null : "fragrance"
        );
        return;
      }
      if (id === "preservatives") {
        setIsFragranceModalOpen(false);
        setIsPreservativesModalOpen(false);
        setActivePerkDrawer((prev) =>
          prev === "preservatives" ? null : "preservatives"
        );
        return;
      }
      if (id === "consistency" || id === "base") {
        setIsFragranceModalOpen(false);
        setIsPreservativesModalOpen(false);
        setActivePerkDrawer((prev) => (prev === id ? null : id));
      }
    }
  };

  const handleStepBack = () => {
    setActivePerkDrawer(null);
    setActiveProductModal(null);
    setActiveIngredientSpecId(null);
    setIsIngredientLearnMoreOpen(false);
    setShowRemoveConfirm(false);
    setShowSwapOptions(false);
    setSelectedSwapTier(null);
    setPreviewSwapOption(null);

    if (viewLevel === "key_ingredients") {
      setViewLevel("cleanser");
    } else if (viewLevel === "cleanser") {
      setViewLevel("products");
    }
  };

  const handleIngredientActionClick = () => {
    if (!activeIngredientSpec) return;
    if (isCurrentIngredientAdded) {
      setIsIngredientLearnMoreOpen(false);
      setShowSwapOptions(false);
      setShowRemoveConfirm(true);
    } else {
      setAddedIngredients((prev) => [...prev, activeIngredientSpec.id]);
    }
  };

  const confirmRemoveIngredient = () => {
    if (!activeIngredientSpec) return;
    setAddedIngredients((prev) =>
      prev.filter((id) => id !== activeIngredientSpec.id)
    );
    setShowRemoveConfirm(false);
  };

  const handleConfirmSwapIngredient = (replacement: SwapReplacementOption) => {
    if (activeIngredientSpecId) {
      setIngredientIds((prev) =>
        prev.map((id) =>
          id === activeIngredientSpecId ? replacement.id : id
        )
      );
      setAddedIngredients((prev) =>
        prev.map((id) =>
          id === activeIngredientSpecId ? replacement.id : id
        )
      );
    }
    setActiveIngredientSpecId(replacement.id);
    setPreviewSwapOption(null);
    setSelectedSwapTier(null);
    setShowSwapOptions(false);
  };
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);

  const handleSaveFormula = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    const chosenNote =
      NATURAL_FRAGRANCE_NOTES.find((n) => n.id === selectedNoteId)?.name ??
      "Fragrance-Free"
    const chosenPreservative =
      PRESERVATIVE_NOTES.find((p) => p.id === selectedPreservativeId)?.name ??
      "Triclosan";

    localStorage.setItem(
      "skinstricConfirmedFormula",
      JSON.stringify({
        serumName: primarySerumName,
        ingredients: addedIngredients,
        fragrance: fragranceMode === "natural" ? chosenNote : fragranceMode,
        preservative: chosenPreservative,
        consistency: selectedConsistency,
        base: selectedBase,
      })
    );

    setLoading(true);
    setTimeout(() => {
        router.push("/products");
    }, 2000)
  };

  const isAnyLeftPanelOpen =
    Boolean(activeProductModal) ||
    isNaturalModalOpen ||
    activePerkDrawer === "consistency" ||
    activePerkDrawer === "base" ||
    (viewLevel === "key_ingredients" && Boolean(activeIngredientSpec));

  if (loading) {
            return (
                <Loading
                  text="preparing your products"
                  className="text-gray-400 text-xl md:text-2xl font-semibold mt-4"
                />
            );
        }

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8 overflow-x-hidden">
      <div>
        <Navbar />

        {/* Top-Left Header */}
        <div className="px-6 pt-14">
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

        {/* 1. Left Tall Dark Modal: SERUM, MOSTURISER, DARK CIRCLES, ANTI WRINKLE */}
        <div
          aria-hidden={!activeProductModal}
          className={`fixed left-6 top-20 bottom-16 z-40 w-75 md:w-85 bg-[#1a1b1c] text-[#fcfcfc] shadow-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            activeProductModal
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-130%] opacity-0 pointer-events-none"
          }`}
        >
          <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider">
              <span className="text-gray-300">FRAGNANCE</span>
              <span className="mx-2 text-gray-500">|</span>
              <span>{activeProductLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveProductModal(null)}
              className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 2. Left Tall Dark Modal: CONSISTANCY & BASE */}
        <div
          aria-hidden={
            activePerkDrawer !== "consistency" && activePerkDrawer !== "base"
          }
          className={`fixed left-6 top-20 bottom-16 z-40 w-75 md:w-85 bg-[#1a1b1c] text-[#fcfcfc] shadow-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between ${
            activePerkDrawer === "consistency" || activePerkDrawer === "base"
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-130%] opacity-0 pointer-events-none"
          }`}
        >
          <div>
            <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider">
                <span className="text-gray-300">FRAGNANCE</span>
                <span className="mx-2 text-gray-500">|</span>
                <span>
                  {activePerkDrawer === "consistency" ? "CONSISTANCY" : "BASE"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePerkDrawer(null)}
                className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-3">
              {(activePerkDrawer === "consistency"
                ? ["THIC", "LIGHT", "GEL-SERUM", "MILKY"]
                : ["WATERY", "EMULSION", "SQUALANE", "ALOE"]
              ).map((option) => {
                const isPicked =
                  activePerkDrawer === "consistency"
                    ? selectedConsistency === option
                    : selectedBase === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      activePerkDrawer === "consistency"
                        ? setSelectedConsistency(option)
                        : setSelectedBase(option)
                    }
                    className={`w-full flex items-center gap-3 px-5 py-3 text-xs uppercase tracking-wider text-left transition-colors cursor-pointer ${
                      isPicked
                        ? "bg-[#2a2b2d] text-[#fcfcfc] font-bold"
                        : "text-gray-300 hover:bg-[#242527]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rotate-45 border shrink-0 ${
                        isPicked
                          ? "border-[#fcfcfc] bg-[#fcfcfc]"
                          : "border-gray-400"
                      }`}
                    />
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-gray-800 px-5 py-4 flex justify-end">
            <button
              type="button"
              onClick={() => setActivePerkDrawer(null)}
              className="text-[10px] font-bold uppercase tracking-wider text-[#fcfcfc] hover:opacity-70 cursor-pointer"
            >
              done
            </button>
          </div>
        </div>

        {/* 3. Left Dark Modal: FRAGRANCE | NATURAL */}
        <div
          aria-hidden={!isNaturalModalOpen}
          className={`fixed left-6 top-48 z-40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isNaturalModalOpen
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-130%] opacity-0 pointer-events-none"
          }`}
        >
          <div className="relative w-72.5 md:w-[320px] bg-[#1a1b1c] text-[#fcfcfc] shadow-xl">
            <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider">
                <span>FRAGRANCE</span>
                <span className="mx-2 text-gray-500">|</span>
                <span>NATURAL</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInfoNoteId(null);
                  setIsFragranceModalOpen(false);
                }}
                className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-2">
              {NATURAL_FRAGRANCE_NOTES.map((note) => {
                const isSelected = selectedNoteId === note.id;
                const isInfoOpen = infoNoteId === note.id;
                return (
                  <div
                    key={note.id}
                    className={`relative flex items-center justify-between px-5 py-2.5 text-xs transition-colors ${
                      isSelected
                        ? "bg-[#2a2b2d] text-[#fcfcfc]"
                        : "text-gray-300 hover:bg-[#242527]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedNoteId(note.id);
                        setInfoNoteId(null);
                      }}
                      className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rotate-45 border shrink-0 ${
                          isSelected
                            ? "border-[#fcfcfc] bg-[#fcfcfc]"
                            : "border-gray-400"
                        }`}
                      />
                      <span className="tracking-wide">{note.name}</span>
                    </button>

                    {isSelected && (
                      <button
                        type="button"
                        onClick={() =>
                          setInfoNoteId((prev) =>
                            prev === note.id ? null : note.id
                          )
                        }
                        className={`w-5 h-5 rotate-45 border flex items-center justify-center transition-colors cursor-pointer ${
                          isInfoOpen
                            ? "border-[#fcfcfc] bg-[#fcfcfc] text-[#1a1b1c]"
                            : "border-gray-400 text-[#fcfcfc]"
                        }`}
                      >
                        <span className="-rotate-45 text-[9px] font-bold">
                          ?
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {activeInfoNote && (
              <div className="hidden md:block absolute left-[calc(100%+12px)] top-12 w-64 bg-[#dcdcdc] text-[#1a1b1c] p-5 shadow-md z-50">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600">
                  information on
                </div>
                <div className="text-xs font-bold uppercase tracking-wider mt-0.5 mb-3">
                  {activeInfoNote.name}
                </div>
                <p className="text-[11px] leading-relaxed text-gray-800">
                  {activeInfoNote.description}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => {
                setFragranceMode("natural");
                setSelectedNoteId("tea_tree_oil");
                setInfoNoteId(null);
              }}
              className="px-4 py-1.5 border border-[#1a1b1c] bg-[#fcfcfc] text-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider hover:bg-gray-100 cursor-pointer"
            >
              reset
            </button>
            <button
              type="button"
              onClick={() => {
                setInfoNoteId(null);
                setIsFragranceModalOpen(false);
              }}
              className="px-4 py-1.5 border border-[#1a1b1c] bg-[#fcfcfc] text-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider hover:bg-[#1a1b1c] hover:text-[#fcfcfc] cursor-pointer"
            >
              confirm
            </button>
          </div>
        </div>

        {/* 4. Right Dark Modal: PRESERVATIVES | SYNTHETIC (or NATURAL) */}
        <div
          aria-hidden={!(isPreservativesOpen && isPreservativesModalOpen)}
          className={`fixed right-6 top-48 z-40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isPreservativesOpen && isPreservativesModalOpen
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[130%] opacity-0 pointer-events-none"
          }`}
        >
          <div className="relative w-72.5 md:w-[320px] bg-[#1a1b1c] text-[#fcfcfc] shadow-xl">
            <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider">
                <span>PRESERVATIVES</span>
                <span className="mx-2 text-gray-500">|</span>
                <span>{preservativeMode.toUpperCase()}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreservativeInfoId(null);
                  setIsPreservativesModalOpen(false);
                }}
                className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-2">
              {filteredPreservatives.map((item) => {
                const isSelected = selectedPreservativeId === item.id;
                const isInfoOpen = preservativeInfoId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`relative flex items-center justify-between px-5 py-2.5 text-xs transition-colors ${
                      isSelected
                        ? "bg-[#2a2b2d] text-[#fcfcfc]"
                        : "text-gray-300 hover:bg-[#242527]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPreservativeId(item.id);
                        setPreservativeInfoId(null);
                      }}
                      className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rotate-45 border shrink-0 ${
                          isSelected
                            ? "border-[#fcfcfc] bg-[#fcfcfc]"
                            : "border-gray-400"
                        }`}
                      />
                      <span className="tracking-wide">{item.name}</span>
                    </button>

                    {isSelected && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreservativeInfoId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className={`w-5 h-5 rotate-45 border flex items-center justify-center transition-colors cursor-pointer ${
                          isInfoOpen
                            ? "border-[#fcfcfc] bg-[#fcfcfc] text-[#1a1b1c]"
                            : "border-gray-400 text-[#fcfcfc]"
                        }`}
                      >
                        <span className="-rotate-45 text-[9px] font-bold">
                          ?
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {activePreservativeInfo && (
              <div className="hidden sm:block absolute right-6 top-11 w-62.5 bg-[#dcdcdc] text-[#1a1b1c] p-5 shadow-md z-50">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600">
                  information on
                </div>
                <div className="text-xs font-bold uppercase tracking-wider mt-0.5 mb-3">
                  {activePreservativeInfo.name}
                </div>
                <p className="text-[11px] leading-relaxed text-gray-800">
                  {activePreservativeInfo.description}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={() => {
                setPreservativeMode("synthetic");
                setSelectedPreservativeId("triclosan");
                setPreservativeInfoId(null);
                setIsPreservativesModalOpen(true);
              }}
              className="px-4 py-1.5 border border-[#1a1b1c] bg-[#fcfcfc] text-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider hover:bg-gray-100 cursor-pointer"
            >
              reset
            </button>
            <button
              type="button"
              onClick={() => {
                setPreservativeInfoId(null);
                setIsPreservativesModalOpen(false);
              }}
              className="px-4 py-1.5 border border-[#1a1b1c] bg-[#fcfcfc] text-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider hover:bg-[#1a1b1c] hover:text-[#fcfcfc] cursor-pointer"
            >
              confirm
            </button>
          </div>
        </div>

        {/* 5. Left Key Ingredient Specification Panel (FORMULA, RARE, LEARN MORE, REMOVE & 3-Step SWAP) */}
        <div
          aria-hidden={
            !(viewLevel === "key_ingredients" && activeIngredientSpec)
          }
          className={`fixed left-6 top-44 z-40 w-72.5 md:w-[320px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            viewLevel === "key_ingredients" && activeIngredientSpec
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[-130%] opacity-0 pointer-events-none"
          }`}
        >
          {activeIngredientSpec && (
            <div className="relative">
              {showSwapOptions ? (
                <div className="bg-[#1a1b1c] text-[#fcfcfc] shadow-xl">
                  <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between gap-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider flex items-center flex-wrap gap-1.5">
                      {selectedSwapTier ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewSwapOption(null);
                              setSelectedSwapTier(null);
                            }}
                            className="text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
                          >
                            swap with
                          </button>
                          <span className="text-gray-500">|</span>
                          <button
                            type="button"
                            onClick={() => setPreviewSwapOption(null)}
                            className={`cursor-pointer ${
                              previewSwapOption
                                ? "text-gray-400 hover:text-[#fcfcfc]"
                                : "text-[#fcfcfc]"
                            }`}
                          >
                            {selectedSwapTier.replace("_", " ")}
                          </button>
                          {previewSwapOption && (
                            <>
                              <span className="text-gray-500">|</span>
                              <span className="text-[#fcfcfc]">
                                {previewSwapOption.name}
                              </span>
                            </>
                          )}
                        </>
                      ) : (
                        <span>swap with</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewSwapOption(null);
                        setSelectedSwapTier(null);
                        setShowSwapOptions(false);
                      }}
                      className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>

                  {previewSwapOption ? (
                    <div className="relative flex flex-col">
                      <div className="px-5 py-4 border-b border-[#fcfcfc]/80">
                        <div className="text-xs font-bold uppercase tracking-wider">
                          {previewSwapOption.name}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {previewSwapOption.botanicalName}
                        </div>
                      </div>

                      <div className="relative px-5 pt-4 pb-2">
                        <div className="absolute right-1.5 top-3 w-0.5 h-10 bg-gray-400" />
                        <div className="text-[#fcfcfc]">
                          <ChemicalFormulaDiagram
                            type={previewSwapOption.formulaType}
                          />
                        </div>
                        <div className="mt-4 max-h-28 overflow-y-auto pr-2 text-[11px] leading-relaxed text-gray-200">
                          {previewSwapOption.description}
                        </div>
                      </div>

                      <div className="px-5 py-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleConfirmSwapIngredient(previewSwapOption)
                          }
                          className="text-[10px] font-bold uppercase tracking-wider text-[#fcfcfc] hover:opacity-75 cursor-pointer"
                        >
                          select
                        </button>
                      </div>
                    </div>
                  ) : selectedSwapTier ? (
                    <div>
                      {tierReplacements.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPreviewSwapOption(option)}
                          className="group w-full px-5 py-7 text-left block hover:bg-[#262729] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rotate-45 border border-[#fcfcfc] group-hover:bg-[#fcfcfc] shrink-0" />
                            <span className="text-sm font-bold uppercase tracking-wider">
                              {option.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1 pl-4.5">
                            {option.subtitle}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-2">
                      {SWAP_RARITY_TIERS.map((tier) => (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedSwapTier(tier.id)}
                          className="group w-full px-5 py-7 text-left block hover:bg-[#262729] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rotate-45 border border-[#fcfcfc] group-hover:bg-[#fcfcfc] shrink-0" />
                            <span className="text-sm font-bold uppercase tracking-wider">
                              {tier.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1 pl-4.5">
                          {tier.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a1b1c]">
                      formula
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsIngredientLearnMoreOpen(false);
                        setShowRemoveConfirm(false);
                        setActiveIngredientSpecId(null);
                      }}
                      className="text-xs text-gray-500 hover:text-[#1a1b1c] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <ChemicalFormulaDiagram
                    type={activeIngredientSpec.formulaType}
                  />
                </div>

                <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-4 mt-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a1b1c]">
                      {activeIngredientSpec.rarity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setIsIngredientLearnMoreOpen((prev) => !prev)
                      }
                      className={`w-5 h-5 rotate-45 border flex items-center justify-center transition-colors cursor-pointer ${
                        isIngredientLearnMoreOpen
                          ? "bg-[#1a1b1c] border-[#1a1b1c] text-[#fcfcfc]"
                          : "bg-[#fcfcfc] border-gray-300 text-gray-500 hover:border-[#1a1b1c]"
                      }`}
                    >
                      <span className="-rotate-45 text-[9px] font-bold">?</span>
                    </button>
                  </div>

                  <p className="text-[11px] font-medium text-[#1a1b1c] mt-4">
                    Was added because
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {activeIngredientSpec.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-[#fcfcfc] border border-[#1a1b1c] text-[9px] tracking-wide text-[#1a1b1c]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => {
                  setIsIngredientLearnMoreOpen(false);
                  setShowRemoveConfirm(false);
                  setSelectedSwapTier(null);
                  setPreviewSwapOption(null);
                  setShowSwapOptions((prev) => !prev);
                }}
                className="px-4 py-1.5 bg-[#1a1b1c] text-[#fcfcfc] border border-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider hover:bg-[#1a1b1c]/85 cursor-pointer"
              >
                swap
              </button>
              <button
                type="button"
                onClick={handleIngredientActionClick}
                className={`px-4 py-1.5 border border-[#1a1b1c] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  isCurrentIngredientAdded
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-[#fcfcfc] text-[#1a1b1c] hover:bg-gray-100"
                }`}
              >
                {isCurrentIngredientAdded ? "remove" : "add"}
              </button>
            </div>

            {isIngredientLearnMoreOpen && (
              <div className="hidden sm:flex flex-col justify-between absolute left-[calc(100%-12px)] -top-20 z-50 w-67.5 md:w-72.5 bg-[#1a1b1c] text-[#fcfcfc] shadow-2xl">
                <div>
                  <div className="px-5 pt-4 pb-3 border-b border-[#fcfcfc]/80 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      {activeIngredientSpec.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsIngredientLearnMoreOpen(false)}
                      className="text-xs text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="px-5 py-4 space-y-3.5 text-[11px] leading-relaxed text-gray-200">
                    {activeIngredientSpec.benefits.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-[#fcfcfc]/80 flex justify-end">
                  <a
                    href={activeIngredientSpec.learnMoreUrl ?? "https://nih.gov"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold uppercase tracking-wider text-[#fcfcfc] hover:opacity-70"
                  >
                    learn more
                  </a>
                </div>
              </div>
            )}

            {showRemoveConfirm && (
              <div className="absolute left-8 top-44 z-50 w-65 md:w-70 bg-[#1a1b1c] text-[#fcfcfc] shadow-2xl">
                <div className="px-5 pt-4 pb-3.5 border-b border-gray-700">
                  <p className="text-[11px] font-bold uppercase tracking-wider leading-snug">
                    are you sure you want to remove this ingredient?
                  </p>
                </div>
                <div className="px-5 py-6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rotate-45 border border-[#fcfcfc] shrink-0" />
                    <span className="text-sm font-bold uppercase tracking-wider">
                      {activeIngredientSpec.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1 pl-4.5">
                    {activeIngredientSpec.subtitle}
                  </p>
                </div>
                <div className="px-5 py-3 border-t border-gray-700 flex items-center justify-end gap-5">
                  <button
                    type="button"
                    onClick={confirmRemoveIngredient}
                    className="text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-[#fcfcfc] cursor-pointer"
                  >
                    remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRemoveConfirm(false)}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#fcfcfc] hover:opacity-75 cursor-pointer"
                  >
                    keep
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interlocking Diamond Customizer Stage */}
      <div
        className={`relative flex flex-col items-center justify-center px-6 mt-10 md:mt-14 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAnyLeftPanelOpen
            ? "lg:translate-x-55"
            : isPreservativesOpen && isPreservativesModalOpen
            ? "lg:-translate-x-47.5"
            : "translate-x-0"
        }`}
      >
        <div className="relative w-85 h-105 md:w-180 md:h-115 flex items-center justify-center">
          {/* LEVEL 1 & LEVEL 2 DIAMONDS */}
          {(viewLevel === "products" || viewLevel === "cleanser") &&
            (viewLevel === "products" ? productDiamonds : cleanserDiamonds).map(
              (item) => {
                const isDarkSelected =
                  (viewLevel === "cleanser" &&
                    item.id === "fragrance" &&
                    isFragranceOpen) ||
                  (viewLevel === "cleanser" &&
                    item.id === "preservatives" &&
                    isPreservativesOpen);

                const isOutlineSelected =
                  (viewLevel === "products" && activeProductModal === item.id) ||
                  (viewLevel === "cleanser" &&
                    (item.id === "consistency" || item.id === "base") &&
                    activePerkDrawer === item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleDiamondClick(item.id)}
                    className={`absolute ${item.offsetClass} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isDarkSelected
                        ? "bg-[#1a1b1c] text-[#fcfcfc] z-20"
                        : isOutlineSelected
                        ? "bg-[#f3f3f4] text-[#1a1b1c] border border-[#1a1b1c] z-20"
                        : "bg-[#f3f3f4] text-[#1a1b1c] border border-transparent hover:border-gray-400 z-10"
                    }`}
                  >
                    <div className="-rotate-45 flex flex-col items-center justify-center text-center px-2">
                      {item.count !== undefined && (
                        <span
                          className={`text-[10px] mb-1 ${
                            isDarkSelected ? "text-gray-300" : "text-gray-400"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                      <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider whitespace-pre-line leading-tight">
                        {item.label}
                      </span>
                    </div>
                  </button>
                );
              }
            )}

          {/* Branching Fragrance Sub-Diamonds */}
          {viewLevel === "cleanser" && isFragranceOpen && (
            <>
              {!isNaturalModalOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setFragranceMode("natural");
                    setIsFragranceModalOpen(true);
                    setInfoNoteId(null);
                  }}
                  className={`absolute ${SLOTS.naturalBranch} w-28 h-28 md:w-36 md:h-36 rotate-45 bg-[#f3f3f4] text-[#1a1b1c] hover:border-gray-400 border border-transparent flex items-center justify-center cursor-pointer z-10`}
                >
                  <div className="-rotate-45 flex flex-col items-center justify-center text-center px-2">
                    <span className="text-[10px] text-gray-400 mb-1">1</span>
                    <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider">
                      natural
                    </span>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setFragranceMode("fragrance_free");
                  setIsFragranceModalOpen(false);
                  setInfoNoteId(null);
                }}
                className={`absolute ${SLOTS.fragranceFreeBranch} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center cursor-pointer z-10 ${
                  fragranceMode === "fragrance_free"
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                }`}
              >
                <span className="-rotate-45 text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-center px-2">
                  fragrance-free
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFragranceMode("synthetic");
                  setIsFragranceModalOpen(false);
                  setInfoNoteId(null);
                }}
                className={`absolute ${SLOTS.syntheticBranch} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center cursor-pointer z-10 ${
                  fragranceMode === "synthetic"
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                }`}
              >
                <span className="-rotate-45 text-[10px] md:text-[11px] font-bold uppercase tracking-wider">
                  synthetic
                </span>
              </button>
            </>
          )}

          {/* Branching Preservatives Sub-Diamonds */}
          {viewLevel === "cleanser" && isPreservativesOpen && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPreservativeMode("natural");
                  setSelectedPreservativeId("radish_root_ferment");
                  setPreservativeInfoId(null);
                  setIsPreservativesModalOpen(true);
                }}
                className={`absolute ${SLOTS.preservativesNaturalBranch} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center cursor-pointer z-10 ${
                  preservativeMode === "natural" && isPreservativesModalOpen
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                }`}
              >
                <span className="-rotate-45 text-[10px] md:text-[11px] font-bold uppercase tracking-wider">
                  natural
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreservativeMode("synthetic");
                  setSelectedPreservativeId("triclosan");
                  setPreservativeInfoId(null);
                  setIsPreservativesModalOpen(true);
                }}
                className={`absolute ${SLOTS.preservativesSyntheticBranch} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center cursor-pointer z-10 ${
                  preservativeMode === "synthetic" && isPreservativesModalOpen
                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                    : "bg-[#f3f3f4] text-[#1a1b1c] hover:bg-gray-200"
                }`}
              >
                <span className="-rotate-45 text-[10px] md:text-[11px] font-bold uppercase tracking-wider">
                  synthetic
                </span>
              </button>
            </>
          )}

          {/* LEVEL 3: KEY INGREDIENTS DIAMONDS */}
          {viewLevel === "key_ingredients" &&
            ingredientIds.map((id, idx) => {
              const spec = KEY_INGREDIENT_SPECS[id] ?? {
                id,
                name: id.replace(/_/g, " ").toUpperCase(),
              };
              const isInspecting = activeIngredientSpecId === id;
              const isAdded = addedIngredients.includes(id);
              const slotClass =
                idx === 0
                  ? SLOTS.topLeft
                  : idx === 1
                  ? SLOTS.topRight
                  : SLOTS.bottomLeft;

              return (
                <button
                  key={`${id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsIngredientLearnMoreOpen(false);
                    setShowRemoveConfirm(false);
                    setShowSwapOptions(false);
                    setSelectedSwapTier(null);
                    setPreviewSwapOption(null);
                    setActiveIngredientSpecId((prev) =>
                      prev === id ? null : id
                    );
                  }}
                  style={{
                    backgroundColor: isAdded ? "#1a1b1c" : "#f3f3f4",
                    color: isAdded ? "#fcfcfc" : "#1a1b1c",
                  }}
                  className={`absolute ${slotClass} w-28 h-28 md:w-36 md:h-36 rotate-45 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isInspecting
                      ? "bg-[#1a1b1c] border text-[#fcfcfc] z-20"
                      : "bg-[#f3f3f4] border border-transparent hover:border-gray-500 z-10"
                  }`}
                >
                  {isInspecting && (
                    <span 
                        className={`absolute inset-1 border-dashed border-[#1a1b1c] pointer-events-none ${
                        isAdded ? "bg-[#1a1b1c] text-[#fcfcfc]" : "bg-[#f3f3f4]"
                    }`}
                  />
                  )}
                  <span className="-rotate-45 text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-center px-2">
                    {spec.name}
                  </span>
                </button>
              );
            })}

          {/* Center White Diamond (steps back one level when clicked on sub-views) */}
          <button
            type="button"
            disabled={viewLevel === "products"}
            onClick={handleStepBack}
            className={`relative z-20 bg-[#fcfcfc] border rotate-45 flex items-center justify-center transition-colors duration-200 ${
              viewLevel === "key_ingredients"
                ? "w-28 h-28 md:w-36 md:h-36 border-gray-200/80 hover:border-[#1a1b1c] cursor-pointer"
                : viewLevel === "cleanser"
                ? "w-44 h-44 md:w-56 md:h-56 border-gray-200/80 hover:border-[#1a1b1c] cursor-pointer"
                : "w-44 h-44 md:w-56 md:h-56 border-gray-200/70 cursor-default"
            }`}
          >
            <span className="-rotate-45 text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-gray-400 text-center px-3">
              {viewLevel === "products"
                ? "choose product"
                : viewLevel === "cleanser"
                ? "cleanser"
                : "key ingredients"}
            </span>
          </button>
        </div>
      </div>

      {/* Fixed Bottom-Left BACK & Bottom-Right SEE PRODUCTS */}
      <div className="fixed bottom-8 inset-x-6 flex items-center justify-between pointer-events-none z-50">
        {viewLevel !== "products" ? (
          <button
            type="button"
            onClick={handleStepBack}
            className="group flex items-center pointer-events-auto cursor-pointer"
          >
            <span className="relative flex items-center justify-center w-9 h-9 border border-[#1a1b1c] bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
              <div className="absolute border-2 border-dashed border-[#1a1b1c] group-hover:scale-150" />
              <FaPlay className="rotate-180 text-[9px] text-[#fcfcfc]" />
            </span>
            <span className="ml-4 text-sm font-bold uppercase tracking-wider text-[#1a1b1c] transition-transform duration-300 group-hover:translate-x-4">
              back
            </span>
          </button>
        ) : (
          <Link
            href="/summary"
            className="group flex items-center pointer-events-auto cursor-pointer"
          >
            <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
              <span className="absolute w-10 h-10 border border-dashed transition-transform duration-300 group-hover:scale-125 pointer-events-none" />
              <FaPlay className="rotate-135 text-[12px] text-[#fcfcfc] z-10" />
            </span>
            <span className="ml-4 text-sm font-bold uppercase tracking-wider text-[#1a1b1c] transition-transform duration-300 group-hover:translate-x-4">
              back
            </span>
          </Link>
        )}

        <Link
          href="/products"
          onClick={handleSaveFormula}
          className="group flex items-center pointer-events-auto cursor-pointer"
        >
          <span className="mr-4 text-sm font-bold uppercase tracking-wider text-[#1a1b1c] transition-transform duration-300 group-hover:-translate-x-4">
            see products
          </span>
          <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-110">
            <span className="absolute inset-0.5 border border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-140 pointer-events-none" />
            <FaPlay className="-rotate-45 text-[12px] text-[#fcfcfc]" />
          </span>
        </Link>
      </div>
    </div>
    </div>
  );
}