"use client";

import { useState } from "react";
import ImageGenerator from "@/components/ImageGenerator";
import ModuleHeader from "@/components/ModuleHeader";
import TestImageMaker from "@/components/TestImageMaker";

const TABS = [
  { id: "ai", label: "AI Image Generator" },
  { id: "maker", label: "Test Image Maker" },
] as const;

export default function ImageTools() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("ai");
  const [image, setImage] = useState("");
  const [photo, setPhoto] = useState("");

  return (
    <div className="space-y-6">
      <ModuleHeader id="imageTools" description="Generate dummy images with AI, or make files with an exact size and format for upload testing." />

      <div role="tablist" className="flex gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "button-primary" : "button"}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* hidden rakha hoy jate tab bodlale lekha na haray */}
      <div hidden={tab !== "ai"}>
        <ImageGenerator
          image={image}
          // notun AI chobi nijei Test Image Maker e boshe
          onImage={(url) => {
            setImage(url);
            setPhoto(url);
          }}
          onUse={() => {
            setPhoto(image);
            setTab("maker");
          }}
        />
      </div>
      <div hidden={tab !== "maker"}>
        <TestImageMaker photo={photo} aiImage={image} onUsePhoto={() => setPhoto(image)} onRemovePhoto={() => setPhoto("")} />
      </div>
    </div>
  );
}
