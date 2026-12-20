"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/navbar";
import { FaPlay } from "react-icons/fa";
import { IoLocationSharp } from "react-icons/io5";

type PollenType = "weed" | "tree" | "grass";

interface PollenDetail {
    id: string;
    label: string;
    count: number;
    description: string;
}

interface PollutantRow {
  formula: string;
  value: string;
  status: string;
  highlighted?: boolean;
}

const POLLEN_DESCRIPTIONS: Record<PollenType, { label: string; description: string }> = {
  weed: {
    label: "Weed Pollen",
    description:
      "The term weed is referring to plants used as culinary herbs and medicinal plants as well as ecologically adaptive and invasive plants.",
  },
  tree: {
    label: "Tree Pollen",
    description:
      "Tree pollen consists of lightweight grains released during seasonal flowering cycles that can trigger mild surface sensitivity.",
  },
  grass: {
    label: "Grass Pollen",
    description:
      "Grass pollen levels remain low in your area, minimizing airborne irritation and oxidative stress on the skin barrier.",
  },
};

function getSeason(latitude: number): string {
    const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
    const isNorthern = latitude >= 0;

    if (month == 11 || month === 0 || month === 1) {
        return isNorthern ? "WINTER" : "SUMMER";
    }
    if (month >= 2 && month <= 4) {
        return isNorthern ? "SPRING" : "AUTUMN";
    }
    if (month >= 5 && month <= 7) {
        return isNorthern ? "SUMMER" : "WINTER";
    }
    return isNorthern ? "AUTUMN" : "SPRING";
}

function getAqiDescription(aqi: number): string {
    if (aqi <= 50) return "Air quality is satisfactory and poses little or no risk";
    if (aqi <= 100) return "Air quality is acceptable; moderate concern for sensitive skin";
    if (aqi <= 150) return "Unhealthy for sensitive groups; barrier protection advised";
    return "Unhealthy air quality; cleanse and apply antioxidants";
}

function getUvCategory(uv: number): string {
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme"; 
}

function getPollutantStatus(formula: string, val: number): string {
    const thresholds: Record<string, [number, number, number]> = {
        NH3: [10, 25, 50],
        NO: [10, 25, 50],
        NO2: [10, 25, 60],
        O3: [60, 100, 120],
        SO2: [20, 40, 125],
        PM10: [15, 45, 120],
        "PM2.5": [5, 15, 50],
    };
    const [good, mod, poor] = thresholds[formula] ?? [15, 45, 100];
    if (val <= good) return "GOOD";
    if (val <= mod) return "MODERATE";
    if (val <= poor) return "POOR";
    return "VERY POOR";
}

export default function Weather() {
  const [location, setLocation] = useState<string>("Sydney, NSW, Australia");
  const [activePollen, setActivePollen] = useState<PollenType>("weed");
  const [aqi, setAqi] = useState<string>("1.0");
  const [aqiSummary, setAqiSummary] = useState<string>(
    "Air quality is satisfactory and poses little or no risk"
  );
  const [season, setSeason] = useState<string>("SUMMER");
  const [uvIndex, setUvIndex] = useState<string>("2.42");
  const [uvLevel, setUvLevel] = useState<string>("Moderate");
  const [safeMinutes, setSafeMinutes] = useState<number>(283);
  const [loading, setLoading] = useState<boolean>(true);

  const [pollenCounts, setPollenCounts] = useState<Record<PollenType, number>>({
    weed: 20,
    tree: 14,
    grass: 8,
  });

  const [pollutionRows, setPollutionRows] = useState<PollutantRow[]>([
  { formula: "NH3", value: "1.5", status: "GOOD" },
  { formula: "NO", value: "1.62", status: "GOOD" },
  { formula: "NO2", value: "1.5", status: "GOOD" },
  { formula: "O3", value: "1.62", status: "VERY POOR" },
  { formula: "SO2", value: "1.62", status: "VERY POOR" },
  { formula: "PM10", value: "1.5", status: "GOOD" },
  { formula: "PM2.5", value: "1.62", status: "MODERATE", highlighted: true },
]);

  useEffect(() => {
    const fetchLocalEnvironment = async () => {
    try {
      // Read saved Phase One submission from localStorage
      let queryLocation = "Sydney, Australia"
      const storedUser = localStorage.getItem("skinstricUser");
      if (storedUser) {
        const parsed = JSON.parse(storedUser) as {
          location?: string;
          data?: { location?: string };
        };
        const savedLoc = parsed.location || parsed.data?.location;
        if (savedLoc && savedLoc.trim().length > 0) {
            queryLocation = savedLoc.trim();
            setLocation(queryLocation);
        }
      }

      const cityOnly = queryLocation.split(",")[0].trim();

      const geoUrl = new URL("https://open-meteo.com");
      geoUrl.hostname = ["geocoding-api", "open-meteo", "com"].join(".");
      geoUrl.pathname = "/v1/search";
      geoUrl.searchParams.set("name", cityOnly);
      geoUrl.searchParams.set("count", "1");
      geoUrl.searchParams.set("language", "en");
      geoUrl.searchParams.set("format", "json");

      const geoRes = await fetch(geoUrl.toString());
      if (!geoRes.ok) throw new Error(`Geocoding error: ${geoRes.status}`);
      const geoData = (await geoRes.json()) as {
        results?: Array<{
            name: string;
            admin1?: string;
            country?: string;
            latitude: number;
            longitude: number;
        }>;
      };

      const match = geoData.results?.[0];
      if (!match) {
        setLoading(false);
        return;
      }

      if (!queryLocation.includes(",")) {
        const parts = [match.name, match.admin1, match.country].filter(Boolean);
        setLocation(parts.join(", "));
      }

      setSeason(getSeason(match.latitude));

      const airUrl = new URL("https://open-meteo.com");
        airUrl.hostname = ["air-quality-api", "open-meteo", "com"].join(".");
        airUrl.pathname = "/v1/air-quality";
        airUrl.searchParams.set("latitude", String(match.latitude));
        airUrl.searchParams.set("longitude", String(match.longitude));
        airUrl.searchParams.set("current", [
            "us_aqi",
            "uv_index",
            "ammonia",
            "nitrogen_dioxide",
            "ozone",
            "sulphur_dioxide",
            "pm10",
            "pm2_5",
            "ragweed_pollen",
            "birch_pollen",
            "grass_pollen",
        ].join(",")
      );

      const airRes = await fetch(airUrl.toString());
      if (!airRes.ok) throw new Error(`Air quality error: ${airRes.status}`);
      const airData = (await airRes.json()) as {
        current?: Record<string, number | null>;
      };

      const c = airData.current;
      if (c) {
        const rawAqi = Number(c.us_aqi ?? 25);
        setAqi(rawAqi.toFixed(1));
        setAqiSummary(getAqiDescription(rawAqi));

        const rawUv = Number(c.uv_index ?? 0);
        setUvIndex(rawUv.toFixed(2));
        setUvLevel(getUvCategory(rawUv));

        const calculatedMinutes = 
            rawUv <= 0.5 ? 480 : Math.min(400, Math.round(400 / rawUv))
        setSafeMinutes(calculatedMinutes);

        setPollenCounts({
            weed: Math.round(Number(c.ragweed_pollen ?? 0)),
            tree: Math.round(Number(c.nitrogen_monoxide ?? 0)),
            grass: Math.round(Number(c.grass_pollen ?? 0)),
        });

        const rawPollutants: Array<{ formula: string; val: number; highlighted?: boolean }> = [
            { formula: "NH3", val: Number(c.ammonia ?? 0) },
            { formula: "NO", val: Number(c.nitrogen_monoxide ?? 0) },
            { formula: "NO2", val: Number(c.nitrogen_dioxide ?? 0) },
            { formula: "O3", val: Number(c.ozone ?? 0) },
            { formula: "SO2", val: Number(c.sulphur_dioxide ?? 0) },
            { formula: "PM10", val: Number(c.pm10 ?? 0) },
            { formula: "PM2.5", val: Number(c.pm2_5 ?? 0), highlighted: true },
        ];

        setPollutionRows(
            rawPollutants.map((item) => ({
                formula: item.formula,
                value: item.val.toFixed(2),
                status: getPollutantStatus(item.formula, item.val),
                highlighted: item.highlighted,
            }))
        );
    }
    } catch (error) {
        console.error("Failed to fetch live weather/air quality:", error);
    } finally {
        setLoading(false);
    }
  };

  fetchLocalEnvironment();
  }, []);

  const currentPollen: PollenDetail = {
    id: activePollen,
    label: POLLEN_DESCRIPTIONS[activePollen].label,
    count: pollenCounts[activePollen],
    description: POLLEN_DESCRIPTIONS[activePollen].description,
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-8">
        <div>
            <Navbar />

            <div className="px-6 pt-2">
                <div className="text-sm font-bold uppercase tracking-wider">
                    a.i. analysis
                </div>
                <div className="flex items-center justify-between gap-6 mt-1">
                    <h1 className="text-4xl md:text-6xl font-normal uppercase tracking-light">
                        weather
                    </h1>
                    <div className="flex items-center gap-8 mr-8">
                        <Link 
                            href="/skin-type"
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
                <p className="text-[11px] uppercase tracking-wider text-gray-600 mt-2">
                    weather conditions in your location {loading ? "-loading..." : ""}
                </p>
                <div className="flex items-center gap-1.5 mt-3 text-xl md:text-2xl font-normal">
                    <IoLocationSharp className="text-xl shrink-0" />
                    <span>{location}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 px-6 mt-6">
                <div className="flex flex-col gap-4">
                    {/* air quality card*/}
                    <div className="bg-[#f3f3f3] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-52.5">
                        <div className="text-xs font-bold uppercase tracking-wider">
                            air quality index
                        </div>
                        <div className="self-end text-right mt-8">
                            <div className="text-3xl font-normal">{aqi}</div>
                            <p className="text-[11px] text-gray-500 max-w-42.5 leading-snug mt-1">
                                {aqiSummary}
                            </p>
                        </div>
                    </div>

                    {/*season card*/}
                    <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-52.5">
                        <div className="text-xs font-bold uppercase tracking-wider">
                            season
                        </div>
                        <div className="self-end text-2xl md:text-3xl font-normal uppercase mt-8">
                            {season}
                        </div>
                    </div>                    
                </div>

                <div className="flex flex-col gap-4">

                    {/*pollen card*/}
                    <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-52.5">
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider">
                            pollen
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">
                            {(["weed", "tree", "grass"] as PollenType[]).map((key) => {
                                const isSelected = activePollen === key;
                                return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setActivePollen(key)}
                                    className={`px-2.5 py-1 text-[11px] border border-[#1a1b1c] transition-colors cursor-pointer ${
                                    isSelected
                                        ? "bg-[#1a1b1c] text-[#fcfcfc]"
                                        : "bg-transparent text-[#1a1b1c] hover:bg-gray-200"
                                    }`}
                                >
                                    {POLLEN_DESCRIPTIONS[key].label}
                                </button>
                                );
                            })}
                            </div>
                        </div>

                        <div className="self-end text-right mt-6">
                            <div className="text-3xl font-normal">{currentPollen.count}</div>
                            <p className="text-[11px] text-gray-500 max-w-65 leading-snug mt-1">
                            {currentPollen.description}
                            </p>
                        </div>
                    </div>

                    {/*uv index card*/}
                    <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-25">
                        <div className="text-xs font-bold uppercase tracking-wider">
                            uv index
                        </div>
                        <div className="self-end text-right mt-2">
                            <div className="text-2xl md:text-3xl font-normal">{uvIndex}</div>
                            <div className="text-[11px] text-gray-500">{uvLevel}</div>
                        </div>
                    </div>

                    {/*safe exposure card*/}
                    <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] p-5 flex flex-col justify-between min-h-25">
                        <div className="text-xs font-bold uppercase tracking-wider">
                            safe exposure time
                        </div>
                        <div className="self-end text-right mt-2">
                            <div className="text-2xl md:text-3xl font-normal">
                            {safeMinutes}
                            </div>
                            <div className="text-[11px] text-gray-500">Minutes</div>
                        </div>
                    </div>
                </div>

                {/*pollution breakdown card*/}
                <div className="bg-[#f3f3f4] border-t border-[#1a1b1c] pt-5 flex flex-col">
                    <div className="px-5 text-xs font-bold uppercase tracking-wider mb-6">
                        pollution
                    </div>

                    <div className="flex flex-col text-[11px]">
                        {pollutionRows.map((row) => (
                            <div
                            key={row.formula}
                            className={`grid grid-cols-3 items-center px-5 py-3 border-b border-gray-200/80 ${
                                row.highlighted ? "bg-gray-200/90 font-semibold" : ""
                            }`}
                            >
                                <span className="text-gray-700">{row.formula}</span>
                                <span className="text-gray-700">{row.value}</span>
                                <span className="uppercase text-gray-700">{row.status}</span>
                            </div>
                        ))}
                    </div>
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
        
        </div>
    </div>
  )
}