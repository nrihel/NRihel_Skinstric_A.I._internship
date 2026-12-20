"use client"

import Link from "next/link"
import Navbar from "../components/navbar"
import { FaPlay } from "react-icons/fa"
import { useState, useEffect } from "react"

type CategoryKey = "race" | "age" | "sex";

interface OptionItem {
    label: string;
    confidence: number;
}

type DemographicMap = Record<CategoryKey, OptionItem[]>;

const FALLBACK_DATA: DemographicMap = {
    race: [
        { label: "East Asian", confidence: 96 },
        { label: "White", confidence: 6 },
        { label: "Black", confidence: 3 },
        { label: "South Asian", confidence: 2 },
        { label: "Latino Hispanic", confidence: 0 },
        { label: "South East Asian", confidence: 0 },
        { label: "Middle Eastern", confidence: 0 },
    ],
    age: [
        { label: "20-29", confidence: 84 },
        { label: "30-39", confidence: 11 },
        { label: "10-19", confidence: 4 },
        { label: "40-49", confidence: 1 },
    ],
    sex: [
        { label: "Female", confidence: 98 },
        { label: "Male", confidence: 2 },
    ],
};

function formatLabel(raw: string): string {
    return raw
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function parseCategory(record?: Record<string, number>): OptionItem[] {
    if (!record || typeof record !== "object") return [];
    return Object.entries(record)
        .map(([key, value]) => ({
            label: formatLabel(key),
            confidence: value <= 1 ? Math.round(value * 100) : Math.round(value),
        }))
        .sort((a, b) => b.confidence - a.confidence);
}

export default function Demographics() {
    const [demographicData, setDemographicData] = 
        useState<DemographicMap>(FALLBACK_DATA);
    const [activeTab, setActiveTab] = useState<CategoryKey>("race");
    const [selectedValues, setSelectedValues] = useState<Record<CategoryKey, string>>({
        race: FALLBACK_DATA.race[0].label,
        age: FALLBACK_DATA.age[0].label,
        sex: FALLBACK_DATA.sex[0].label,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const applyApiPayload = (rawJson: unknown) => {
            const root = rawJson as {
                data?: {
                    race?: Record<string, number>;
                    age?: Record<string, number>;
                    gender?: Record<string, number>;
                    sex?: Record<string, number>;
                };
                race?: Record<string, number>;
                age?: Record<string, number>;
                gender?: Record<string, number>;
                sex?: Record<string, number>;
            };
            
                const payload = root?.data ?? root;
                const raceList = parseCategory(payload?.race);
                const ageList = parseCategory(payload?.age);
                const sexList = parseCategory(payload?.gender ?? payload?.sex);

                if (raceList.length && ageList.length && sexList.length) {
                    const parsed: DemographicMap = {
                        race: raceList,
                        age: ageList,
                        sex: sexList,
                    };
                    setDemographicData(parsed);
                    setSelectedValues({
                        race: raceList[0].label,
                        age: ageList[0].label,
                        sex: sexList[0].label,
                    });
                }
            };
            const loadDemographics = async () => {
                try {
                    const cachedAnalysis = localStorage.getItem("skinstricAnalysis");
                    if (cachedAnalysis) {
                        applyApiPayload(JSON.parse(cachedAnalysis));
                        setLoading(false);
                        return;
                    }

                } catch (error) {
                    console.error("failed to load demographic data:", error);
                } finally {
                    setLoading(false);
                }
            };

            loadDemographics();
        }, []);

        const currentList = demographicData[activeTab];
        const currentSelectedLabel = selectedValues[activeTab];
        const currentOption = 
            currentList.find((item) => item.label === currentSelectedLabel) || currentList[0];

        const radius = 140;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = 
            circumference - (currentOption.confidence / 100) * circumference;
        
        const handleReset = () => {
            setSelectedValues({
                race: demographicData.race[0].label,
                age: demographicData.age[0].label,
                sex: demographicData.sex[0].label,
            });
        };

        const handleConfirm = () => {
            localStorage.setItem(
                "skinstricConfirmedDemographics",
                JSON.stringify(selectedValues)
            );
        };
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
                            demographics
                        </h1>
                        <div className="flex items-center gap-8 mr-8">
                            <Link 
                                href="/concerns"
                                aria-label="Previous section"
                                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform"
                            >                
                                <FaPlay className="-rotate-225 text-[10px]" />
                            </Link>
                            <Link 
                                href="/skin-type"
                                aria-label="Next section"
                                className="flex items-center justify-center w-10 h-10 border-3 border-[#1a1b1c] rotate-45 hover:scale-125 transition-transform">                
                        <FaPlay className="-rotate-45 text-[10px]" />
                    </Link>
                </div>
            </div>
            <p className="text-[18px] uppercase tracking-wider text-[#1a1b1c] mt-2">
                predicted race &amp; age {loading ? "loading..." : ""}
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_340px] gap-4 px-6 mt-8">
            <div className="flex flex-col gap-2">
                {(["race", "age", "sex"] as CategoryKey[]).map((key) => {
                    const isActive = activeTab === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setActiveTab(key)}
                            className={`flex flex-col justify-between h-24 p-3 border-t border-[#1a1b1c] text-left uppercase transition-colors cursor-pointer
                                ${isActive
                                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                                    : "bg-gray-200 text-[#1a1b1c] hover:bg-gray-200"}`}
                        >
                            <span className="text-[18px] font-bold tracking-wide">
                                {selectedValues[key]}
                            </span>
                            <span className="text-xs font-bold tracking-wider">{key}</span>
                        </button>
                    );
                })}
            </div>
                    
            <div className="relative bg-text-gray-200 border-t border-[#1a1b1c] min-h-105 p-6 flex flex-col justify-between">
                <div className="text-2xl md:text-3xl font-normal">
                    {currentOption.label}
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
                        {currentOption.confidence}
                        <span className="text-sm ml-0.5 mb-3">%</span>    
                    </div>  
                </div>        
            </div>
            
            <div className="bg-gray-200 border-t border-[#1a1b1c] flex flex-col">
                <div className="flex justify-between items-center px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                    <span>{activeTab}</span>
                    <span>a.i. confidence</span>
                </div>

                <div className="flex flex-col">
                    {currentList.map((item) => {
                        const isSelected = item.label === currentOption.label;
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => 
                                    setSelectedValues((prev) => ({
                                    ...prev,
                                    [activeTab]: item.label,
                                }))
                            }
                            className={`flex justify-between items-center px-4 py-3 text-xs transition-colors cursor-pointer
                                ${isSelected
                                    ? "bg-[#1a1b1c] text-[#fcfcfc]"
                                    : "text-[#1a1b1c] hover:bg-gray-200"
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <span className="text-[10px]">
                                        {isSelected ? "◆" : "◇"}
                                    </span>
                                    <span>{item.label}</span>
                                </span>
                                <span>{item.confidence}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    </div>

{/*footer row */}
    <div className="group flex flex-wrap items-center justify-between gap-4 px-6 pt-8">
        <div className="group flex justify-center items-center cursor-pointer z-50">
            <Link 
                href="/analysis"
                className="relative flex justify-center items-center w-8 h-8 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
            >
                <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                    <FaPlay className="rotate-180 text-[#fcfcfc] text-[12px]" />
                </div>
            </Link>
            <div className="absolute left-6 w-8 h-8 rotate-45 border border-dashed transition-transform duration-300 group-hover:scale-150 pointer-events-none"></div>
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
                className="px-4 py-2 bg-[#1a1b1c] text-[#fcfcfc] text-xs font-semibold uppercase tracking-wider hover:bg-[#1a1b1c]/85 transition-colors cursor-pointer"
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