"use client"

import { FaPlay } from "react-icons/fa"
import Navbar from "../components/navbar"
import Link from "next/link"
import Loading from "../components/loading"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function Analysis() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSummaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        setLoading(true);

        setTimeout(() => {
            router.push("/summary")
        }, 2500);
    };

    if (loading) {
        return <Loading 
            text="preparing your summary"
            className="font-semibold text-[18px]" />
    }
    return(
    <>
    <Navbar />

    <div className=" ml-4 text-[20px] font-bold uppercase">a.i. analysis</div>
    <div className="ml-4 pt-2 text-[12px] md:text-[18px] uppercase z-10">a.i. has estimated the following.</div>
    <div className="ml-4 pt-2 text-[12px] md:text-[18px] uppercase z-10 ">fix estimated information if needed.</div>

    <div className="relative group/grid w-fit mx-auto mt-24 rotate-45">
        <div className="absolute inset-0 border-2 border-dotted border-gray-400 opacity-0 scale-100 transition-all duration-500 ease-out group-has-[a:hover]/grid:opacity-100 group-has-[a:hover]/grid:scale-115 pointer-events-none"/>
        <div className="absolute inset-0 border-2 border-dotted border-gray-300 opacity-0 scale-100 transition-all duration-500 ease-out group-has-[a:hover]/grid:opacity-100 group-has-[a:hover]/grid:scale-125 pointer-events-none"/>
        <div className="absolute inset-0 border-2 border-dotted border-gray-200 opacity-0 scale-100 transition-all duration-500 ease-out group-has-[a:hover]/grid:opacity-100 group-has-[a:hover]/grid:scale-135 pointer-events-none"/>
        <div className="grid grid-cols-2 gap-2">
            {[
                { 
                    label: "demographics",
                    href: "/demographics",
                    bg: "bg-gray-300 hover:bg-gray-400",
                },
                { 
                    label: "skin type details",
                    href: "/skin-type", 
                    bg: "bg-gray-200 hover:bg-gray-400", 
                },
                { 
                    label: "cosmetic concerns",
                    href: "/concerns", 
                    bg: "bg-gray-200 hover:bg-gray-400",
                },
                { 
                    label: "weather",
                    href: "/weather" ,
                    bg: "bg-gray-200 hover:bg-gray-400" 
                },
            ].map((item) => (
                <div key={item.label} className="relative z-0 hover:z-20">
                    <Link 
                        href={item.href}
                        className={`peer relative w-40 h-40 ${item.bg} cursor-pointer transition-transform duration-500 hover:scale-125 flex items-center justify-center p-4`}
                    >
                        <div className="-rotate-45 font-semibold uppercase text-center">
                            {item.label}
                        </div>
                    </Link>
                    <div className="absolute inset-0 border-2 border-dashed border-[#1a1b1c] opacity-0 scale-125 transition-all duration-500 peer-hover:opacity-100 peer-hover:scale-125 pointer-events-none" />
                </div>
            ))}
        </div>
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
        <div className="transition-transform duration-300 group-hover:translate-x-4 ml-4 text-[14px] font-semibold uppercase">
            back
        </div>
    </div>
    <div className="fixed bottom-15 right-8 md:bottom-15 md:right-15 z-50 pointer-events-auto">
        <Link
            href="/summary"
            type="button"
            onClick={handleSummaryClick}
            className="group flex items-center cursor-pointer focus:outline-none disabled:opacity-50"
        >
            <span className="mr-4 text-[#1a1b1c] text-[14px] uppercase tracking-wider font-semibold transition-transform duration-300 group-hover:-translate-x-4">
            summary
            </span>
            <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <span className="fixed w-10 h-10 flex items-center justify-center border-2 border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-125 pointer-events-none">                  
                <FaPlay className="text-[12px] text-[#fcfcfc] -rotate-45"/>                  
            </span>
            </span>
        </Link>
    </div>
        
    </>
    )
}