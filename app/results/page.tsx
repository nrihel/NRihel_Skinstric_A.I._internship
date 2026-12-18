"use client"

import Link from "next/link"
import Navbar from "../components/navbar"
import Loading from "../components/loading"
import { FaPlay } from "react-icons/fa"
import { IoCameraOutline, IoRefreshOutline, IoTimerOutline } from "react-icons/io5"
import Image from "next/image"
import { useRef, useState} from "react"
import { useRouter } from "next/navigation"

export default function Results() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [timerDuration, setTimerDuration] = useState<0|3|10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  //open live camera
  const startCamera = async () => {
    setPhotoDataUrl(null)
    setIsCameraOpen(true)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("camera access denied or unavailable:", err)
      alert("Could not access camera.  Please allow camera permissions.")
      setIsCameraOpen(false)
    }
  }
  
  //Stop live camera stream
  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null
    stream?.getTracks().forEach((track) => track.stop())
    setIsCameraOpen(false)
  }

  //Capture frame from camera
  const takePicture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    //Mirror picture so it matches live preview
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const base64Image = canvas.toDataURL("image/jpeg", 0.9)
    setPhotoDataUrl(base64Image)
    stopCamera()
  }

  //camera timer
  const clearCountdown = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setCountdown(null)
  }

  const handleCaptureClick = () => {
    if (countdown !== null) return

    if (timerDuration === 0) {
      takePicture()
      return
    }

    let remaining = timerDuration
    setCountdown(remaining)

    timerRef.current = setInterval(() => {
      remaining -= 1
      if(remaining <= 0) {
        clearCountdown()
        takePicture()
      } else {
        setCountdown(remaining)
      }
    }, 1000)
  }

  //handle Gallery file selection
  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      setPhotoDataUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  //Upload photo to skinstric phase two API
  const uploadPhoto = async () => {
    if (!photoDataUrl) return
    setUploading(true)

    try {
      const response = await fetch(
        "https://us-central1-frontend-simplified.cloudfunctions.net/skinstricPhaseTwo",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: photoDataUrl,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()
      console.log("Phase Two API response:", data)

      //save results to local storage
      localStorage.setItem("skinstricAnalysis", JSON.stringify(data))

      //navigate to analysis summary page
      router.push("/analysis")
    } catch (error) {
      console.error("Error uploading image:", error)
      alert("Failed to analyze image. Please try again.")
     setUploading(false)
    }
  }

  return (
    <>
      <Navbar className={`${isCameraOpen ? "text-[#fcfcfc] z-100" : "text-[#1a1b1c]"}`}/>
      <div className="uppercase font-semibold text-[14px] p-4">to start analysis</div>

      <div className="grid grid-cols-1 md:grid-cols-2 place-items-center min-h-[70vh]">
        <div onClick={startCamera} className="relative grid place-items-center w-70 h-70">
          <div className="col-start-1 row-start-1 w-60 h-60 border-3 border-dotted border-gray-400 animate-[spin_35s_linear_infinite] pointer-events-none"></div>
          <div className="col-start-1 row-start-1 w-65 h-65 border-3 border-dotted border-gray-300 rotate-5 animate-[spin_30s_linear_infinite] pointer-events-none"></div>
          <div className="col-start-1 row-start-1 w-70 h-70 border-3 border-dotted border-gray-300 rotate-15 animate-[spin_25s_linear_infinite] pointer-events-none"></div>
          <Image
            src="/camera-icon.webp"
            alt="camera icon"
            width={90}
            height={90}
            className="col-start-1 row-start-1 z-10 cursor-pointer transition-transform duration-300 hover:scale-110"
          />
          <div className="absolute top-1/2 left-1/2 origin-left w-35 border-t rotate-45 md:-rotate-45 z-0 pointer-events-none"></div>
          <div className="absolute top-60 left-54 md:-top-2 md:left-45 w-35 text-center uppercase font-medium">allow a.i. to scan your face</div>
        </div>
        <div onClick={() => fileInputRef.current?.click()} className="relative grid place-items-center w-70 h-70">
          <div className="col-start-1 row-start-1 w-60 h-60 border-3 border-dotted border-gray-400 animate-[spin_35s_linear_infinite] pointer-events-none"></div>
          <div className="col-start-1 row-start-1 w-65 h-65 border-3 border-dotted border-gray-300 animate-[spin_30s_linear_infinite] pointer-events-none"></div>
          <div className="col-start-1 row-start-1 w-70 h-70 border-3 border-dotted border-gray-300 animate-[spin_25s_linear_infinite] pointer-events-none"></div>
          <Image
            src="/gallery-icon.webp"
            alt="camera icon"
            width={90}
            height={90}
            className="col-start-1 row-start-1 z-10 cursor-pointer transition-transform duration-300 hover:scale-110"
          />
          <div className="absolute top-1/2 left-1/2 origin-left w-35 border-t rotate-225 md:rotate-135 z-0 pointer-events-none"></div>
          <div className="absolute bottom-60 right-58 md:-bottom-2 md:right-45 w-35 text-center uppercase font-medium">allow a.i. access gallery</div>
        </div>
      </div>
    
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGallerySelect}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-[#1a1b1c] flex items-center justify-center overflow-hidden">
          <video  
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100 pointer-events-none"
          />
          <div 
            className="fixed inset-0 pointer-events-none backdrop-blur-sm bg-black/40"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 200px 250px at 50% calc(50% - 40px), transparent 99.5%, black 100%)",
              maskImage:
                "radial-gradient(ellipse 200px 250px at 50% calc(50% - 40px), transparent 99%, black 100%)",
            }}
          >
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-10 -translate-y-10">
            <div className="w-100 h-125 rounded-[50%] border border-[#fcfcfc]">              
              <p className="mt-20 text-gray-400 text-md uppercase tracking-widest text-center">
                place your head in an ellipse
              </p>
            </div>
          </div> 
          <div className="fixed bottom-6 inset-x-0 flex flex-col justify-center items-center pointer-events-none z-20 px-4 text-center">
            <p className="text-gray-400 uppercase">
              to get better results make sure to have
            </p>
            <div className="flex py-1 gap-4 md:gap-16 mt-4">
                <p className="uppercase text-gray-400">&#x25C7; neutral expression</p>
                <p className="uppercase text-gray-400">&#x25C7; frontal pose</p>
                <p className="uppercase text-gray-400">&#x25C7; adequate lighting</p>
            </div>
          </div>            
        </div>

        <div className="fixed top-20 left-20 -translate-x-1/2 md:translate-x-0 md:left-10 md:top-1/2 md:-translate-y-1/2 z-50 pointer-events-auto">
          <div className="group flex items-center bg-[#fcfcfc] rounded-full border-2 border-gray-400 ring-2 ring-[#fcfcfc] overflow-hidden shadow-md transition-all duration-300">
            <div className="w-14 h-14 shrink-0 rounded-full bg-[#fcfcfc] flex items-center justify-center text-[#1a1b1c] cursor-pointer">
              <IoTimerOutline className="text-5xl" />
            </div>
            <div className="flex items-center gap-1 max-w-0 opacity-0 px-0 overflow-hidden transition-all duration-300 ease-out group-hover:opacity-100 group-hover:pr-32">
              {([0, 3, 10] as const).map((seconds) => {
                const isSelected = timerDuration === seconds
                return (
                  <button
                    key={seconds}
                    type="button"
                    disabled={countdown !== null}
                    onClick={() => setTimerDuration(seconds)}
                    className={`px-2.5 py-2 rounded-full text-sm tracking-wider transition-all duration-300 cursor-pointer
                      ${isSelected ? "text-[#1a1b1c] font-bold bg-gray-400" : "text-[#1a1b1c] hover:scale-150"}`}
                  >{seconds === 0 ? "0s" : `${seconds}s`}</button>
                ) 
              })}
            </div>
          </div>
        </div>
        {countdown !== null && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <span className="text-7xl md:text-8xl font-light text-[#fcfcfc] drop-shadow-lg animate-pulse">
            {countdown}
          </span>
        </div>
        )}

          <div className="fixed top-20 right-18 md:bottom-auto md:right-10 md:top-1/2 md:-translate-y-1/2 flex md:flex-col items-center md:items-end gap-6 z-50 pointer-events-auto">
            <button
              type="button"
              onClick={handleCaptureClick}
              disabled={countdown !== null}
              aria-label="Take picture"
              className="group flex items-center gap-4 cursor-pointer focus:outline-none disabled:opacity-50"
            >
              <span className="invisible md:visible text-[#fcfcfc] text-sm uppercase tracking-wider font-semibold drop-shadow transition-transform duration-300 group-hover:-translate-x-4">take picture</span>
              <span className="w-14 h-14 rounded-full bg-[#fcfcfc] text-[#1a1b1c] border-2 border-gray-400 ring-2 ring-[#fcfcfc] flex items-center justify-center transition-transform duration-300 group-hover:scale-125 group-active:scale-95">
                {countdown !== null ? `${countdown}s...` : ""}
                <IoCameraOutline className="text-4xl stroke-[1.5]" />
              </span>
            </button>
          </div>          
        </div>
      )}

      {photoDataUrl && (
        <div className="fixed inset-0 z-50 bg-[#1a1b1c] flex items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img  
            src={photoDataUrl}
            alt="Selected preview"
            className="w-full h-full object-cover pointer-events-none"
          />
          <div 
            className="fixed inset-0 pointer-events-none backdrop-blur-sm bg-black/40"
            style={{
            WebkitMaskImage:
            "radial-gradient(ellipse 200px 250px at 50% calc(50% - 40px), transparent 99.5%, black 100%)",
            maskImage:
            "radial-gradient(ellipse 200px 250px at 50% calc(50% - 40px), transparent 99.5%, black 100%)",
          }}
          />
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-10 -translate-y-10">
            <div className="w-100 h-125 rounded-[50%] border border-[#fcfcfc]">
              <p className="mt-10 text-gray-100 text-2xl font-semibold uppercase tracking-widest text-center drop-shadow">
                great shot!
              </p>
            </div>
          </div>
            <div className="fixed bottom-6 inset-x-0 flex flex-col justify-center items-center pointer-events-none px-4 text-center">
              <p className="text-[#fcfcfc]/90 text-xs md:text-sm uppercase tracking-wider drop-shadow">
                to get better results make sure to have
              </p>
              <div className="flex flex-wrap justify-center items-center py-1 gap-6 md:gap-14 mt-3 text-xs md:text-sm">
                <p className="uppercase text-[#fcfcfc]/90 drop-shadow">&#x25C7; neutral expression</p>
                <p className="uppercase text-[#fcfcfc]/90 drop-shadow">&#x25C7; frontal pose</p>
                <p className="uppercase text-[#fcfcfc]/90 drop-shadow">&#x25C7; adequate lighting</p>
              </div>
            </div>
          
          <div className="hidden md:flex fixed left-10 top-1/2 -translate-y-1/2 z-50 opacity-50 pointer-events-none">
            <div className="w-14 h-14 rounded-full bg-[#fcfcfc]/40 backdrop-blur-sm border border-[#fcfcfc]/60 flex items-center justify-center text-[#fcfcfc]">
              <IoTimerOutline className="text-3xl" />
            </div>
          </div>
          <div className="fixed bottom-30  md:bottom-auto md:right-10 md:top-1/2 md:-translate-y-1/2 z-50 pointer-events-auto">
            <button
              type="button"
              onClick={() => setPhotoDataUrl(null)}
              disabled={uploading}
              aria-label="Retake photo"
              className="group flex items-center gap-4 cursor-pointer focus:outline-none disabled:opacity-50"
            >
              <span className="text-[#fcfcfc] text-sm uppercase tracking-wider font-semibold drop-shadow transition-transform duration-300 group-hover:-translate-x-4">
                retake
              </span>
              <span className="w-14 h-14 rounded-full bg-[#fcfcfc] text-[#1a1b1c] border-2 border-gray-400 ring-2 ring-[#fcfcfc] flex items-center justify-center transition-transform duration-300 group-hover:scale-125">
                <IoRefreshOutline className="text-2xl" />
              </span>
            </button>
          </div>
          <div className="fixed bottom-32 right-8 md:bottom-15 md:right-15 z-50 pointer-events-auto">
            <button
              type="button"
              onClick={uploadPhoto}
              disabled={uploading}
              className="group flex items-center cursor-pointer focus:outline-none disabled:opacity-50"
            >
              <span className="mr-4 text-[#fcfcfc] text-[14px] uppercase tracking-wider font-semibold transition-transform duration-300 group-hover:-translate-x-4">
                proceed
              </span>
              <span className="relative flex items-center justify-center w-10 h-10 border border-[#fcfcfc] rotate-45 transition-transform duration-300 group-hover:scale-125">
                <span className="fixed w-10 h-10 flex items-center justify-center border-2 border-dashed border-[#fcfcfc] transition-transform duration-300 group-hover:scale-125 pointer-events-none">                  
                    <FaPlay className="text-[12px] text-[#fcfcfc] -rotate-45"/>                  
                </span>
              </span>
            </button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="fixed inset-0 z-500 bg-[#fcfcfc] flex flex-col items-center justify-center gap-3">
          <Loading />
          <div className="text-gray-400 text-3xl uppercase tracking-widest">analyzing image
            <span className="animate-bounce">...</span>
          </div>
        </div>
      )}

      <div className="group fixed flex justify-center items-center bottom-32 left-8 md:bottom-15 md:left-15 cursor-pointer z-1000">
        <Link 
            href="/"
            className={`flex justify-center items-center w-10 h-10 rotate-45  transition-transform duration-300 group-hover:scale-125 z-100"
            ${isCameraOpen ? "border-2 border-[#fcfcfc]" : "border-2 border-[#fcfcfc]"}`}
        >
            <div 
              className={`uppercase text-sm -rotate-45"
              ${isCameraOpen ? "text-[#fcfcfc]" : "text-[#fcfcfc]" }`}>
                <FaPlay className="rotate-15 text-[12px]" />
            </div>
        </Link>
        <div className={`fixed bottom-32 left-8 md:bottom-15 md:left-15 w-10 h-10 rotate-45 border border-dashed transition-transform duration-300 group-hover:scale-150 pointer-events-none
        ${isCameraOpen ? "border-2 border-[#fcfcfc]" : "border-[#fcfcfc]"}`}></div>
        <div className={`transition-transform duration-300 group-hover:translate-x-4 ml-4 text-[14px] font-semibold uppercase
          ${isCameraOpen ? "text-[#fcfcfc] font-normal tracking-wider" : "text-[#fcfcfc]"}`}>back</div>
    </div>
    </>
  )
}