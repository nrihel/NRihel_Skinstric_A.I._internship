"use client"

import Link from "next/link"
import Navbar from "../components/navbar"
import { useState } from "react"

export default function Name() {

    const [text, setText] = useState("");

  return (
    <>
    <Navbar />
        <div className="w-full">
            <p className="text-[14px] text-[#1a1b1c] font-semibold uppercase mx-8 mt-4">to get started</p>      
        </div>
        <div className="">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-120 h-120 border-4 border-dotted border-gray-400 animate-[spin_25s_linear_infinite]"></div>
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 border-4 border-dotted border-gray-300 animate-[spin_30s_linear_infinite]"></div>
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-135 h-135 border-4 border-dotted border-gray-200 animate-[spin_35s_linear_infinite]"></div>
                <div className="flex justify-center items-center text-gray-300 uppercase">click to type</div>
                <input
                    id="name-input" 
                    type="text" 
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Introduce Yourself" 
                    className="relative pointer-events-auto text-center border-b max-w-108 text-5xl tracking-tighter z-10 focus:outline-none"
                />
            </div>
        </div>
        <Link 
            href="/"
            className="group fixed bottom-15 left-15 flex justify-center items-center w-12 h-12 rotate-45 bg-[#1a1b1c]"
        >
            <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">back</div>
        </Link>
    </>
  )
}
