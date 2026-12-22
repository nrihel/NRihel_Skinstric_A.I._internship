"use client"

import Link from "next/link"
import Navbar from "../components/navbar"
import { useState } from "react"
import { FaPlay } from "react-icons/fa";
import Loading from "../components/loading";

export default function Name() {

    const [text, setText] = useState("");
    const [name, setName] = useState("");
    const [step, setStep] = useState("name"); // "name" | "location"
    const [loading, setLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!text.trim()) return;

        if (step === "name") {
            setName(text.trim());
            setText("");
            setStep("location");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                "https://us-central1-frontend-simplified.cloudfunctions.net/skinstricPhaseOne",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    }, 
                    body: JSON.stringify({
                        name: name,
                        location: text.trim(),
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json(); 
            console.log("API response:", data);

            localStorage.setItem(
                "skinstricUser",
                JSON.stringify({
                    name: name,
                    location: text.trim(),
                    response: data,
                })
            );

            setIsSubmitted(true);

        } catch (error) {
            console.error("Error submitting form:", error);
        } finally {
            setLoading(false);
        }
    };

return (
    <>
        <Navbar />
        <div className="w-full">
            <p className="text-[14px] text-[#1a1b1c] font-semibold uppercase mx-8 mt-4">to get started</p>      
        </div>
        <div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-120 h-120 border-4 border-dotted border-gray-400 animate-[spin_25s_linear_infinite]"></div>
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 border-4 border-dotted border-gray-300 animate-[spin_30s_linear_infinite]"></div>
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-135 h-135 border-4 border-dotted border-gray-200 animate-[spin_35s_linear_infinite]"></div>

                {loading ? (
                    <div className="flex flex-col items-center gap-2 z-10">
                        <Loading 
                            text="analyzing..."
                            className="text-3xl uppercase font-semibold"
                        />
                        <div className="text-gray-400 uppercase text-base tracking-widest">Submitting...</div>
                    </div>
                ) : isSubmitted ? (
                    <div className="text-center z-10">
                        <p className="text-3xl tracking-tighter text-[#1a1b1c]">
                            Thank you!
                        </p>
                        <p className="text-4xl text-gray-400 font-semibold uppercase">Proceed to the next step</p>
                    </div>
                ) : (
                    <>
                    <div className="flex justify-center items-center text-gray-300 uppercase">
                        click to type
                    </div>
                        <form onSubmit={handleSubmit}>
                            <input
                                id="name-input" 
                                type="text" 
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                disabled={loading}
                                placeholder={step === "name" ? "Introduce Yourself" : "your city name"}
                                className="relative pointer-events-auto text-center border-b max-w-108 text-5xl tracking-tighter z-10 focus:outline-none"
                            />
                        </form>
                    </>
                )}
                </div>
            </div>

            <div className="group fixed flex justify-center items-center bottom-15 left-15 cursor-pointer z-50">
                <Link 
                    href="/"
                    className="flex justify-center items-center w-10 h-10 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
                >
                    <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                        <FaPlay className="rotate-180 text-[#fcfcfc] text-[12px]" />
                    </div>
                </Link>
                <div className="fixed bottom-15 left-15 w-10 h-10 rotate-45 border border-dashed transition-transform duration 300 group-hover:scale-150 pointer-events-none"></div>
                <div className="transition-transform duration-300 group-hover:translate-x-4 ml-3 text-[14px] font-semibold uppercase">
                    back
                </div>
            </div>
        {isSubmitted && (
            <div className="group fixed flex justify-center items-center bottom-15 right-15">
                <div className="transition-transform duration-300 group-hover:-translate-x-4 mr-3 text-[14px] font-semibold uppercase">
                    proceed
                </div>
                <Link
                    href="/results"
                    className="flex justify-center items-center w-10 h-10 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125"
                >
                    <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                        <FaPlay className="text-[#fcfcfc] text-[12px]" />
                    </div>
                </Link>
                <div className="fixed bottom-15 right-15 w-10 h-10 rotate-45 border border-dashed transition-transform duration-300 group-hover:scale-150 pointer-events-none"></div>
            </div>
        )}
    </>
  )
}
