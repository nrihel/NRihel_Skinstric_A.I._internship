"use client"

import Link from "next/link"
import Navbar from "../components/navbar"
import Loading from "../components/loading"
import { FaPlay } from "react-icons/fa"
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
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Navbar/>
      <div className="uppercase font-semibold text-[14px] p-4">to start analysis</div>

      <div className="grid grid-cols-1 md:grid-cols-2 place-items-center gap-10 min-h-[70vh]">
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
          <div className="absolute top-1/2 left-1/2 origin-left w-35 border-t -rotate-45 z-0 pointer-events-none"></div>
          <div className="absolute -top-2 left-45 w-35 text-center uppercase font-medium">allow a.i. to scan your face</div>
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
            className="col-start-1 row-start-1 z-100 cursor-pointer transition-transform duration-300 hover:scale-110"
          />
          <div className="absolute top-1/2 left-1/2 origin-left w-35 border-t rotate-135 z-0 pointer-events-none"></div>
          <div className="absolute -bottom-2 right-45 w-35 text-center uppercase font-medium">allow a.i. access gallery</div>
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
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full max-w-md rounded-lg -scale-x-100 border border-[#fcfcfc]"
          />
          <div className="flex gap-4 mt-6">
            <button 
              onClick={stopCamera}
              className="px-6 py-2 bg-[#fcfcfc] text-[#1a1b1c] uppercase font-semibold cursor-pointer"
            >cancel</button>
            <button
              onClick={takePicture}
              className="px-6 py-2 bg-[#fcfcfc] text-[#1a1b1c] uppercase font-semibold cursor-pointer"
            >take picture</button>
          </div>
        </div>
      )}

      {photoDataUrl && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img  
            src={photoDataUrl}
            alt="Selected preview"
            className="w-full max-w-md max-h-[65vh] object-contain rounded-lg border border-[#fcfcfc]"
          />
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setPhotoDataUrl(null)}
              disabled={uploading}
              className="px-6 py-2 border border-[#fcfcfc] text-[#fcfcfc] uppercase font-semibold cursor-pointer"
            >choose another</button>
            <button
              onClick={uploadPhoto}
              className="px-6 py-2 bg-[#fcfcfc] text-[#1a1b1c] uppercase font-semibold cursor-pointer"
            >Use Photo</button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="fixed inset-0 z-500 bg-[#fcfcfc] flex flex-col items-center justify-center gap-3">
          <Loading />
          <div className="text-gray-400 uppercase tracking-widest">analyzing image...</div>
        </div>
      )}

      <div className="group fixed flex justify-center items-center bottom-15 left-15 cursor-pointer z-50">
        <Link 
            href="/"
            className="flex justify-center items-center w-8 h-8 rotate-45 bg-[#1a1b1c] transition-transform duration-300 group-hover:scale-125 z-100"
        >
            <div className="uppercase text-[#fcfcfc] text-sm -rotate-45">
                <FaPlay className="rotate-180 text-[#fcfcfc] text-[12px]" />
            </div>
        </Link>
        <div className="fixed bottom-15 left-15 w-8 h-8 rotate-45 border border-dashed transition-transform duration-300 group-hover:scale-150 pointer-events-none"></div>
        <div className="transition-transform duration-300 group-hover:translate-x-4 ml-3 text-[14px] font-semibold uppercase">back</div>
    </div>
    </>
  )
}