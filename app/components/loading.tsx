
interface LoadingProps {
    text?: string;
    className?: string;
}

export default function Loading({
    text = "Loading...", 
    className = "mt-4 text-xs text-[#1a1b1c]",
 }: LoadingProps) {
    return (
    <>
        <div className="min-h-screen flex flex-col items-center justify-center">
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-gray-500 border-dotted rotate-45 animate-[spin_8s_linear_infinite]">
                <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-70 h-70 border border-gray-400 rotate-45 animate-[spin_5s_linear_infinite]">
                    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 border border-gray-400 rotate-45 animate-[spin_5s_linear_infinite]">
                    </div>
                </div>
            </div>
            <div className={`uppercase tracking-widest ${className}`}>{text}</div>
        </div>
    </>
    )
}