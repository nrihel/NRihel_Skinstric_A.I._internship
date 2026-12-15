"use client";

import { useEffect, useState } from "react";
import { FaPlay } from "react-icons/fa";
import Navbar from "./components/navbar";
import Loading from "./components/loading";
import Link from "next/link";

export default function Home() {
  const [isLeftButtonHovered, setIsLeftButtonHovered] = useState(false);
  const [isRightButtonHovered, setIsRightButtonHovered] = useState(false);
  const [isExperienceActive, setIsExperienceActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loading = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(loading);
  }, []);

  if (isLoading) {
    return <Loading />;
  }


  return (
    <>
    <Navbar />
    <div className="w-full mt-37">
      <div className="flex flex-col items-center mx-auto">
        <div className="text-center mx-auto">
          <div className={`fixed top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center transition-all duration-500 ease-in-out
            min-[1200px]:inset-x-60 min-[1200px]:translate-x-0 min-[1200px]:w-auto
            ${!isExperienceActive 
              ? "max-[1199px]:left-1/2 max-[1199px]:-translate-x-1/2 max-[1199px]:w-68" 
              : "max-[1199px]:inset-x-6 md:max-[1199px]:inset-x-24 max-[768px]:hidden"
            }
            ${isLeftButtonHovered 
              ? "min-[768px]:translate-x-1/4" 
              : isRightButtonHovered 
              ? "min-[768px]:-translate-x-1/4" 
              : ""
            }`}
          >
            <h1 className={`w-full max-w-280 transition-transform duration-500 min-[1200px]:mx-8! min-[1200px]:leading-10
              ${!isExperienceActive 
                ? "max-[1199px]:leading-9" 
                : "max-[1199px]:mx-8! max-[1199px]:leading-8"
              }`}
            >
              <span className={`relative inline-block w-full h-[1em] tracking-tighter min-[1200px]:text-[86px]
                ${!isExperienceActive 
                  ? "max-[1199px]:text-[56px]" 
                  : "max-[1199px]:text-[48px] md:max-[1199px]:text-[72px]"
                }`}
              >
                <span className={`absolute top-0 transition-all duration-500 ease-in-out z-60 
                  ${!isExperienceActive ? "max-[1199px]:left-1/2 max-[1199px]:-translate-x-1/2" : ""}
                  ${isLeftButtonHovered 
                    ? "min-[768px]:left-full min-[768px]:-translate-x-full left-1/2 -translate-x-1/2" 
                    : isRightButtonHovered 
                    ? "min-[768px]:left-0 min-[768px]:translate-x-0 left-1/2 -translate-x-1/2" 
                    : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  Sophisticated
                </span>
              </span>

              <span className={`relative inline-block w-full h-[1em] tracking-tighter min-[1200px]:text-[72px]
                ${!isExperienceActive 
                  ? "max-[1199px]:text-[56px]" 
                  : "max-[1199px]:text-[48px] md:max-[1199px]:text-[72px]"
                }`}
              >
                <span className={`absolute top-0 transition-all duration-500 ease-in-out 
                  ${!isExperienceActive ? "max-[1199px]:left-1/2 max-[1199px]:-translate-x-1/2" : ""}
                  ${isLeftButtonHovered 
                    ? "min-[768px]:left-full min-[768px]:-translate-x-full left-1/2 -translate-x-1/2" 
                    : isRightButtonHovered 
                    ? "min-[768px]:left-0 min-[768px]:translate-x-0 left-1/2 -translate-x-1/2" 
                    : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  skincare
                </span>
              </span>
            </h1>
            
            <div className={`mt-4 mx-auto max-w-53 w-full min-[1200px]:hidden ${isExperienceActive ? "hidden" : ""}`}>
              <p className="uppercase text-center text-[11px] leading-relaxed">
                skinstric developed an a.i. that creates a highly-personalised routine tailored to what your skin needs.
              </p>
            </div>
          <div className="flex flex-row-reverse justify-center items-center mt-12 min-[1200px]:hidden">
            <button
              className={`group flex flex-row-reverse items-center cursor-pointer z-50 transition-opacity duration-500 uppercase ${isExperienceActive ? "opacity-0 pointer-events-none" : "opacity-100"}`}
              onClick={() => setIsExperienceActive((active) => !active)}
            >
              <div className="relative border w-6 h-6 border-gray-600 rotate-45 flex justify-center items-center transition-transform duration-300 group-hover:scale-150">
                <div className="absolute w-6 h-6 border border-dashed border-gray-600 transition-transform duration-300 group-hover:scale-75"></div>
                <FaPlay className="relative z-10 -rotate-45 w-2.75 h-2"/>
              </div>
              <span className="text-[9px] mr-4 transition-transform duration-300 group-hover:-translate-x-4">
                enter experience
              </span>
            </button>
          </div> 
        </div>

        </div>
        <button
          className={`group flex fixed left-6 top-1/2 -translate-y-1/2 items-center cursor-pointer z-50 transition-opacity duration-500 min-[1200px]:visible ${isExperienceActive ? "visible" : "invisible"} ${isRightButtonHovered ? "opacity-0" : "opacity-100"}`}
          onMouseEnter={() => setIsLeftButtonHovered(true)}
          onMouseLeave={() => setIsLeftButtonHovered(false)}
        >
          <div className="relative border w-6 h-6 border-gray-600 rotate-45 flex justify-center items-center transition-transform duration-300 group-hover:scale-150">
            <div className="absolute w-6 h-6 border border-dashed border-gray-600 transition-transform duration-300 group-hover:scale-75"></div>
            <FaPlay className="relative z-10 -rotate-45 w-2.75 h-2"/>
          </div>
          <span className="text-[9px] uppercase ml-4 transition-transform duration-300 group-hover:translate-x-4">
            discover a.i.
          </span>
        </button>
        <Link
        href="/name"
          className={`group flex fixed right-6 top-1/2 -translate-y-1/2 flex-row-reverse items-center cursor-pointer z-50 transition-opacity duration-500 min-[1200px]:visible ${isExperienceActive ? "visible" : "invisible"} ${isLeftButtonHovered ? "opacity-0" : "opacity-100"}`}
          onMouseEnter={() => setIsRightButtonHovered(true)}
          onMouseLeave={() => setIsRightButtonHovered(false)}
        >
          <div className="relative border w-6 h-6 border-gray-600 rotate-45 flex justify-center items-center transition-transform duration-300 group-hover:scale-150">
            <div className="absolute w-6 h-6 border border-dashed border-gray-600 transition-transform duration-300 group-hover:scale-75"></div>
            <FaPlay className="relative z-10 -rotate-45 w-2.75 h-2"/>
          </div>
          <span className="text-[9px] uppercase mr-4 transition-transform duration-300 group-hover:-translate-x-4">
            take test
          </span>
        </Link>
        <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-gray-400 rotate-45 z-30 transition-all duration-500 min-[1200px]:left-0 min-[1200px]:-translate-x-1/2 
          ${isExperienceActive 
            ? `max-[1199px]:left-0 max-[1199px]:-translate-x-1/2 ${isRightButtonHovered ? "opacity-0" : "opacity-100"}` 
            : isRightButtonHovered ? "opacity-0" : "opacity-100"
          }`}
        ></div>
        <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-gray-400 rotate-45 z-30 transition-all duration-500 max-[1199px]:w-90 max-[1199px]:h-90 min-[1200px]:left-auto min-[1200px]:right-0 min-[1200px]:translate-x-1/2 
          ${isExperienceActive 
            ? `max-[1199px]:left-auto max-[1199px]:right-0 max-[1199px]:translate-x-1/2 ${isLeftButtonHovered ? "opacity-0" : "opacity-100"}` 
            : isLeftButtonHovered ? "opacity-0" : "opacity-100"
          }`}
        ></div>
        <div className={`pointer-events-none fixed top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-90 h-90 z-20 origin-right transition-all duration-500 ${isLeftButtonHovered ? "visible scale-100" : "invisible scale-[0.8889]"}`}>
          <div className="absolute inset-0 border border-gray-300 rotate-45"></div>
        </div>
        <div className={`pointer-events-none fixed top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-90 h-90 max-[1199px]:w-100 max-[1199px]:h-100 z-20 origin-left transition-all duration-500 ${isRightButtonHovered ? "visible scale-100" : "invisible scale-[0.8889]"}`}>
          <div className="absolute inset-0 border border-gray-300 rotate-45"></div>
        </div>
        <div className={`pointer-events-none fixed top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-100 h-100 z-10 origin-right transition-all duration-500 ${isLeftButtonHovered ? "visible scale-101" : "invisible scale-[0.8]"}`}>
          <div className="absolute inset-0 border border-gray-200 rotate-45"></div>
        </div>
        <div className={`pointer-events-none fixed top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-100 h-100 max-[1199px]:w-110 max-[1199px]:h-110 z-10 origin-left transition-all duration-500 ${isRightButtonHovered ? "visible scale-101" : "invisible scale-[0.8]"}`}>
          <div className="absolute inset-0 border border-gray-200 rotate-45"></div>
        </div>
      </div>
    </div>
    
    </>
  );
}
