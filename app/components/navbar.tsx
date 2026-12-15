import Link from "next/link";

export default function Navbar() {
    return (
    <div className="w-full p-2">
        <div className="flex justify-between items-center mx-auto">
            <div>
                <Link href="/" className="text-[10px] font-bold uppercase cursor-pointer">skinstric</Link>
                <span className="text-[10px] text-gray-400 px-2 uppercase inline-block">[ intro ]</span>
            </div>
            <div>
                <button className="group flex bg-[#1a1b1c] hover:bg-[#fcfcfc] p-1 cursor-pointer transition-colors duration-500">
                    <span className="relative inline-flex overflow-hidden px-1">
                        <span 
                        className="text-[9px] text-[#fcfcfc] group-hover:text-[#1a1b1c] font-bold uppercase transition-all duration-500 ease-out group-hover:-translate-y-full"
                        >
                            enter code
                        </span>
                        <span
                        aria-hidden="true"
                        className="absolute inset-0 px-1 text-[9px] text-[#fcfcfc] group-hover:text-[#1a1b1c] font-bold uppercase translate-y-full transition-all duration-500 ease-out group-hover:translate-y-0">
                            enter code
                        </span>
                    </span>
                </button>
            </div>
        </div>
    </div>
    )
}
