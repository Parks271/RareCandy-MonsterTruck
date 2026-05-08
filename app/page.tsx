"use client";

import { useState, useRef, useCallback } from "react";
import { Camera, Upload, X, AlertTriangle, Zap } from "lucide-react";
import { TruckDetailModal } from "@/components/TruckDetailModal";
import type { IdentifiedTruck } from "@/lib/types";
import { cn } from "@/lib/utils";

type ScanState = "idle" | "identifying" | "result" | "error";

export default function ScanPage() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [dragOver, setDragOver] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [identified, setIdentified] = useState<IdentifiedTruck | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please upload an image file.");
      setScanState("error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setScanState("identifying");
    setIdentified(null);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/identify", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrorMsg(data.error ?? "Identification failed. Try another photo.");
        setScanState("error");
        return;
      }

      setIdentified(data as IdentifiedTruck);
      setScanState("result");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setScanState("error");
    }
  }, []);

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  function reset() {
    setScanState("idle");
    setImagePreview(null);
    setIdentified(null);
    setErrorMsg("");
  }

  return (
    <main className="min-h-screen bg-[#0f0f0f] pt-14 pb-20">
      <div className="max-w-lg mx-auto px-4">
        {/* Hero */}
        <div className="pt-8 pb-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#FF5500]/10 border border-[#FF5500]/30 rounded-full px-3 py-1 mb-4">
            <Zap size={11} className="text-[#FF5500]" />
            <span className="text-[#FF5500] text-[11px] font-bold tracking-wider uppercase">
              AI-Powered ID
            </span>
          </div>
          <h1 className="text-3xl font-black text-white leading-tight">
            Snap Your
            <br />
            <span className="text-[#FF5500]">Monster Truck</span>
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Upload a photo to identify brand, series, rarity, and market value.
          </p>
        </div>

        {/* Upload zone */}
        {(scanState === "idle" || scanState === "error") && (
          <div
            className={cn(
              "upload-zone rounded-2xl p-8 text-center cursor-pointer",
              dragOver && "drag-over"
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileInput}
            />
            <div className="flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center">
                <Camera size={36} className="text-[#FF5500]" />
              </div>
              <div>
                <p className="text-white font-bold text-lg">Snap or Upload a Truck</p>
                <p className="text-gray-500 text-sm mt-1">
                  Tap to take a photo or choose from your library
                </p>
              </div>
              <div className="flex items-center gap-3 text-gray-600 text-xs">
                <span className="flex items-center gap-1.5">
                  <Upload size={12} />
                  JPEG · PNG · WEBP
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {scanState === "error" && (
          <div className="mt-4 bg-red-950/60 border border-red-800/60 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-300 text-sm font-semibold">Could not identify truck</p>
              <p className="text-red-400/70 text-xs mt-0.5">{errorMsg}</p>
            </div>
            <button onClick={reset} className="text-red-500 hover:text-red-300">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Identifying state */}
        {scanState === "identifying" && imagePreview && (
          <IdentifyingState imagePreview={imagePreview} />
        )}

        {/* Result modal */}
        {scanState === "result" && identified && imagePreview && (
          <TruckDetailModal
            truck={identified}
            imagePreview={imagePreview}
            onClose={reset}
          />
        )}

        {/* Tips */}
        {scanState === "idle" && (
          <div className="mt-8 space-y-3">
            <p className="text-[11px] text-gray-600 uppercase tracking-widest font-semibold">
              Tips for best results
            </p>
            <div className="grid grid-cols-3 gap-2">
              {TIPS.map((tip) => (
                <div
                  key={tip.label}
                  className="bg-[#1a1a1a] border border-[#222] rounded-xl p-3 text-center"
                >
                  <div className="text-2xl mb-1.5">{tip.emoji}</div>
                  <p className="text-[11px] text-gray-400 font-medium leading-tight">{tip.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

const TIPS = [
  { emoji: "💡", label: "Good lighting" },
  { emoji: "🔍", label: "Show full truck" },
  { emoji: "📦", label: "Include packaging" },
];

function IdentifyingState({ imagePreview }: { imagePreview: string }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-[#2a2a2a] bg-[#1a1a1a]">
      <div className="relative h-56">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagePreview}
          alt="Uploaded truck"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40">
          <div className="flex gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full bg-[#FF5500]"
                style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </div>
          <p className="text-white font-bold text-lg">Identifying your truck...</p>
          <p className="text-gray-400 text-sm">Claude Vision is analyzing the image</p>
        </div>
      </div>
      <div className="p-4 space-y-2">
        <div className="skeleton h-5 rounded-lg w-2/3" />
        <div className="skeleton h-4 rounded-lg w-1/2" />
        <div className="skeleton h-4 rounded-lg w-3/4" />
      </div>
    </div>
  );
}
