"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Sparkles, 
  ShoppingBag, 
  Check, 
  Eye, 
  RefreshCw, 
  Layers, 
  ZoomIn, 
  Shield, 
  Info, 
  Type, 
  Gift
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";

// Type definitions
type WatchType = "ANALOG" | "DIGITAL" | "SMART";

// 1. DATA STRUCTURES & INVENTORIES (Luxury Tier)
const BASE_MODELS = [
  { id: "chrono", name: "Atelier Chronograph", tagline: "Precision Timing Atelier", price: 1800, type: "ANALOG" as const, desc: "Classic tri-compax layout with automatic mechanical caliber." },
  { id: "dive", name: "Deep Sea Diver", tagline: "300m Professional Grade", price: 2200, type: "ANALOG" as const, desc: "Ultra-legible heavy dive watch with rotatable diving bezel." },
  { id: "skeleton", name: "Exquisite Tourbillon", tagline: "Gravity-Defying Caliber", price: 5500, type: "ANALOG" as const, desc: "Open-worked dial revealing a manual-wind tourbillon escapement." },
  { id: "dress", name: "Dress Classic", tagline: "Understated Elegance", price: 1400, type: "ANALOG" as const, desc: "Slim profile gold-bezel case with subseconds and leaf hands." },
  { id: "gmt", name: "Aviator GMT", tagline: "Dual-Time Transatlantic", price: 2400, type: "ANALOG" as const, desc: "Rotatable 24-hour bezel tracking a secondary time zone." },
  { id: "tactical", name: "Tactical Stealth", tagline: "Military Spec Digital", price: 1500, type: "DIGITAL" as const, desc: "Carbon case with negative LCD screen and shock-absorbent lining." },
  { id: "minimalist", name: "Minimalist Modern", tagline: "Bauhaus Purism", price: 1200, type: "ANALOG" as const, desc: "Monolithic case, wire lugs, and slender stick index indicators." },
  { id: "royal", name: "Royal Atelier", tagline: "Integrated Bracelet Icon", price: 2900, type: "ANALOG" as const, desc: "Octagonal bezel with hexagonal screws and tapisserie dial." },
  { id: "quantum", name: "Quantum Smart", tagline: "Connected Performance", price: 1950, type: "SMART" as const, desc: "Active AMOLED custom dials with health telemetry sensor arrays." },
  { id: "pilot", name: "Aero Pilot", tagline: "High-Contrast Cockpit", price: 1750, type: "ANALOG" as const, desc: "Flieger-style oversized crown and luminous broadsword hands." },
  { id: "nebula", name: "Nebula Cosmic", tagline: "Aventurine Dial Masterpiece", price: 4200, type: "ANALOG" as const, desc: "Sparkling aventurine glass dial reflecting the stellar night sky." },
  { id: "speedster", name: "Monaco Speedster", tagline: "Racing Heritage Caliber", price: 2600, type: "ANALOG" as const, desc: "Square case design reminiscent of 1970s racetrack legends." },
  { id: "field", name: "Heritage Field", tagline: "Rugged Simplicity", price: 1350, type: "ANALOG" as const, desc: "Sandblasted titanium case, 12/24 hour military scale." },
  { id: "complication", name: "Grand Complication", tagline: "Perpetual Atelier Calendar", price: 7500, type: "ANALOG" as const, desc: "Masterwork calendar with moonphase, day, date, and month." },
  { id: "cyber", name: "Stealth Digital X", tagline: "Cyberpunk Aesthetic", price: 1700, type: "DIGITAL" as const, desc: "Chiseled titanium edges, matrix layout, and customized digital modules." }
];

const STRAPS = [
  { id: "forged_carbon", name: "Forged Carbon Link", price: 350, color: "#2B2B2D", text: "Marbled carbon composite, featherlight." },
  { id: "milanese", name: "Milanese Mesh", price: 180, color: "#A8A9AD", text: "Woven stainless steel mesh, smooth." },
  { id: "alligator", name: "Nile Alligator Leather", price: 280, color: "#3B271E", text: "Genuine full-grain brown alligator leather." },
  { id: "fkm_rubber", name: "FKM Tactical Rubber", price: 120, color: "#D2623A", text: "High-durability fluorine rubber in sport orange." },
  { id: "oyster", name: "Oyster Platinum", price: 450, color: "#E3E4E6", text: "Heavy three-link satin brushed platinum." },
  { id: "jubilee", name: "Jubilee Gold/Steel", price: 380, color: "#CFB07C", text: "Flexible five-link dual-tone gold and steel." },
  { id: "titanium", name: "Titanium H-Link", price: 290, color: "#8E9094", text: "Grade 5 sandblasted titanium link." },
  { id: "nato", name: "NATO Ballistic", price: 80, color: "#2A3A2C", text: "Military green double-weave ballistic nylon." },
  { id: "suede", name: "Vintage Suede", price: 140, color: "#7B634B", text: "Napped suede leather in desert sand." },
  { id: "alcantara", name: "Alcantara Nero", price: 160, color: "#1C1C1E", text: "Italian micro-suede in absolute carbon black." },
  { id: "ceramic", name: "Ceramic Stealth", price: 320, color: "#111112", text: "High-gloss zirconium oxide ceramic links." },
  { id: "silk", name: "Woven Imperial Silk", price: 220, color: "#4E2E5A", text: "Deep royal purple jacquard woven silk." },
  { id: "gold_jubilee", name: "18k Gold Jubilee", price: 850, color: "#D4AF37", text: "Solid 18k yellow gold luxurious link." },
  { id: "diamond", name: "Diamond Paved Link", price: 1200, color: "#EDF2F4", text: "White gold paved with brilliant cut VVS diamonds." },
  { id: "composite", name: "Carbon Composite", price: 260, color: "#333335", text: "Woven carbon fibers fused with high-grade polymer." }
];

const CASES = [
  { id: "rose_gold", name: "18k Rose Gold", price: 600, color: "#E5A98E", text: "Warm luster of 18k rose gold with copper-palladium alloy." },
  { id: "titanium", name: "Brushed Titanium", price: 300, color: "#9E9FA3", text: "Satin-finished Grade 5 titanium, aerospace grade." },
  { id: "ceramic", name: "Ceramic Black", price: 400, color: "#1C1C1F", text: "Mirror-polished black ceramic bezel and mid-case." },
  { id: "steel", name: "Stainless Steel", price: 150, color: "#E6E6E6", text: "High-polish 316L medical grade stainless steel." }
];

const DIALS = [
  { id: "obsidian", name: "Obsidian Guilloche", price: 200, color: "#0D0D0F", text: "Deep black face hand-engraved with barleycorn pattern." },
  { id: "emerald", name: "Emerald Sunburst", price: 250, color: "#0F462D", text: "Radiant deep forest green with sunray brushed pattern." },
  { id: "royal_blue", name: "Royal Blue Sunburst", price: 220, color: "#0B2D5C", text: "Vibrant royal blue with circular azure-grained subdials." },
  { id: "satin_pearl", name: "Satin Pearl White", price: 180, color: "#F0EFEB", text: "Iridescent mother-of-pearl shimmering under light." }
];

const GLASS_TYPES = [
  { id: "flat", name: "Flat Sapphire", price: 100, text: "Ultra-thin scratch-resistant sapphire with internal anti-reflective coating." },
  { id: "domed", name: "Domed Sapphire", price: 250, text: "Double-domed sapphire crystal magnifying the dial, with deep blue AR edge glow." }
];

const PRESENTATION_BOXES = [
  { id: "carbon", name: "Carbon Fiber Case", price: 150, text: "Woven carbon fiber shell with plush charcoal alcantara lining." },
  { id: "mahogany", name: "Mahogany Wood Chest", price: 200, text: "Hand-polished mahogany chest with polished brass lock hinges." }
];

// Helper to adjust color brightness for SVGs
function adjustBrightness(hex: string, percent: number) {
  let R = parseInt(hex.substring(1, 3), 16);
  let G = parseInt(hex.substring(3, 5), 16);
  let B = parseInt(hex.substring(5, 7), 16);

  R = Math.min(255, Math.max(0, R + percent));
  G = Math.min(255, Math.max(0, G + percent));
  B = Math.min(255, Math.max(0, B + percent));

  const rHex = R.toString(16).padStart(2, '0');
  const gHex = G.toString(16).padStart(2, '0');
  const bHex = B.toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
}

export default function CustomizerPage() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);

  // 2. CONFIGURATION SELECTIONS STATE
  const [selectedBase, setSelectedBase] = useState(BASE_MODELS[0]);
  const [selectedCase, setSelectedCase] = useState(CASES[1]); // Titanium default
  const [selectedDial, setSelectedDial] = useState(DIALS[0]); // Obsidian default
  const [selectedStrap, setSelectedStrap] = useState(STRAPS[0]); // Forged Carbon default
  const [selectedGlass, setSelectedGlass] = useState(GLASS_TYPES[1]); // Domed default
  const [selectedBox, setSelectedBox] = useState(PRESENTATION_BOXES[0]);
  const [bespokeInscription, setBespokeInscription] = useState("NUROXA ATELIER");


  // Customizer Flow / Viewer State
  const [activeTab, setActiveTab] = useState<"base" | "case" | "dial" | "strap" | "extras">("base");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isExploded, setIsExploded] = useState(true);
  const [zoomScale, setZoomScale] = useState(1);
  const [spatialRotation, setSpatialRotation] = useState({ x: 65, z: -30 });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Ticking / sweep mechanism for gears and hands
  const [secondAngle, setSecondAngle] = useState(0);
  const animationFrameId = useRef<number | null>(null);
  const startTime = useRef<number>(Date.now());

  useEffect(() => {
    const tick = () => {
      const elapsed = Date.now() - startTime.current;
      // Mechanical automatic second sweep (continuous rotation)
      const angle = (elapsed / 1000) * 6;
      setSecondAngle(angle % 360);
      animationFrameId.current = requestAnimationFrame(tick);
    };
    animationFrameId.current = requestAnimationFrame(tick);
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, []);

  // Spatial mouse tracking parallax effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
    setSpatialRotation({
      x: 65 + y * 18,
      z: -30 + x * 22
    });
  };

  const handleMouseLeave = () => {
    setSpatialRotation({ x: 65, z: -30 });
  };

  // Pricing calculations
  const calculateTotal = () => {
    return (
      selectedBase.price +
      selectedCase.price +
      selectedDial.price +
      selectedStrap.price +
      selectedGlass.price +
      selectedBox.price
    );
  };

  // Add customized watch to cart and redirect via backend save API
  const handleAssembleAndPurchase = async () => {
    setLoading(true);
    setSuccessMsg("");
    const totalPrice = calculateTotal();

    const payload = {
      name: `${selectedBase.name} Bespoke`,
      type: selectedBase.type,
      price: totalPrice,
      strap: selectedStrap.name,
      dial: selectedDial.name,
      crystal: `${selectedGlass.name} (AR Coated)`,
      packagingType: selectedBox.id === "mahogany" ? "PREMIUM" : "STANDARD",
      imageUrl: selectedBase.type === "SMART" 
        ? "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80" 
        : selectedBase.type === "DIGITAL"
        ? "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=80"
        : "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&auto=format&fit=crop&q=80",
    };

    try {
      const res = await fetch("/api/watches/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        // Add to Zustand Cart
        addToCart({
          _id: data.watch.id,
          name: data.watch.name,
          price: data.watch.price,
          image: data.watch.imageUrl,
          color: selectedDial.name,
          quantity: 1,
        });

        setSuccessMsg("Bespoke timekeeper assembled & added to your collection cart.");
        setTimeout(() => {
          router.push("/cart");
        }, 2200);
      } else {
        alert(data.message || "Failed to customize watch.");
      }
    } catch (err) {
      console.error(err);
      alert("Atelier server communication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine active category offsets in the anti-gravity exploded view
  const getZOffset = (layer: string) => {
    const baseOffsets: Record<string, { exploded: number; collapsed: number }> = {
      glass: { exploded: 190, collapsed: 16 },
      bezel: { exploded: 135, collapsed: 10 },
      hands: { exploded: 80, collapsed: 6 },
      dial: { exploded: 30, collapsed: 2 },
      movement: { exploded: -20, collapsed: -2 },
      caseBody: { exploded: -75, collapsed: -6 },
      caseBack: { exploded: -125, collapsed: -10 },
      straps: { exploded: -80, collapsed: -8 },
    };

    const offset = baseOffsets[layer];
    if (!offset) return 0;

    const currentVal = isExploded ? offset.exploded : offset.collapsed;
    if (activeCategory === layer) {
      return currentVal > 0 ? currentVal + 35 : currentVal - 35;
    }
    return currentVal;
  };

  const getOpacity = (layer: string) => {
    if (!activeCategory) return 1;
    if (activeCategory === layer) return 1;
    if (activeCategory === "straps" && (layer === "caseBody" || layer === "caseBack")) return 0.3;
    if (activeCategory === "hands" && layer === "dial") return 0.4;
    return 0.12; // Dim others
  };

  return (
    <div className="fixed inset-0 bg-[#070709] text-cream z-50 flex flex-col font-sans overflow-hidden select-none">
      
      {/* 3D CANVAS PERSPECTIVE KEYFRAMES */}
      <style jsx global>{`
        .perspective-container {
          perspective: 1500px;
          transform-style: preserve-3d;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        /* Custom scrollbar for carousels */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .glass-panel {
          background: rgba(10, 10, 12, 0.7);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .active-ring {
          box-shadow: 0 0 0 2px #d4af37, 0 0 15px rgba(212, 175, 55, 0.4);
        }
      `}</style>

      {/* Top Header Navigation */}
      <header className="w-full flex items-center justify-between py-5 px-6 md:px-12 bg-zinc-950/45 backdrop-blur-md border-b border-white/5 relative z-10">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-amber-500 font-semibold transition group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs uppercase tracking-widest">Exit Atelier</span>
          </Link>
          <span className="h-4 w-[1px] bg-white/10 hidden md:block"></span>
          <div className="hidden md:flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Configure Tool</span>
            <span className="text-xs text-zinc-300 font-bold">{selectedBase.name} • custom atelier</span>
          </div>
        </div>

        <div className="text-center">
          <span className="text-xl md:text-2xl font-extrabold tracking-widest text-white font-logo">
            NUROXA<span className="text-amber-500">.</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsExploded(!isExploded)} 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-300 transition cursor-pointer"
          >
            <Layers size={13} className="text-amber-500" />
            <span>{isExploded ? "Assemble" : "Exploded View"}</span>
          </button>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col lg:flex-row relative overflow-hidden">
        
        {/* LEFT COLUMN: Visual Centerpiece (The Anti-Gravity Viewer) */}
        <div 
          className="flex-1 bg-gradient-to-b from-[#0c0c0e] to-[#060608] flex flex-col justify-center items-center relative overflow-hidden p-6 cursor-grab active:cursor-grabbing"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Spotlight Effect Overhead */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-80 bg-gradient-to-b from-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

          {/* HUD Overlay Labels */}
          <div className="absolute top-6 left-6 text-left flex flex-col pointer-events-none">
            <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold uppercase tracking-widest">
              <Sparkles size={13} /> Spatial Caliber Customizer
            </div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1 font-mono">
              Y-Axis Anti-Gravity Suspension / Rotational Gyro active
            </p>
          </div>

          <div className="absolute bottom-6 left-6 flex items-center gap-4 bg-zinc-950/60 border border-white/5 px-4 py-2.5 rounded-2xl backdrop-blur-md pointer-events-none font-mono text-[9px] text-zinc-400">
            <div>ROT_X: {spatialRotation.x.toFixed(0)}°</div>
            <div>ROT_Z: {spatialRotation.z.toFixed(0)}°</div>
            <div>STATUS: {isExploded ? "EXPLODED VIEW" : "ASSEMBLED"}</div>
          </div>

          {/* Interactive Layer Highlight Bar (Left HUD) */}
          <div className="absolute left-6 top-1/4 flex flex-col gap-2 bg-zinc-950/40 border border-white/5 p-2 rounded-2xl backdrop-blur-md z-10">
            <span className="text-[8px] uppercase tracking-wider text-zinc-500 text-center font-bold pb-1.5 border-b border-white/5">Explosion Parts</span>
            {[
              { id: "glass", name: "Sapphire Shield" },
              { id: "bezel", name: "Custom Bezel" },
              { id: "hands", name: "Luminous Hands" },
              { id: "dial", name: "Textured Dial" },
              { id: "movement", name: "Ticking Caliber" },
              { id: "caseBody", name: "Lug Case Body" },
              { id: "caseBack", name: "Inscription Back" },
              { id: "straps", name: "Selected Straps" }
            ].map((layer) => (
              <button
                key={layer.id}
                onMouseEnter={() => setActiveCategory(layer.id)}
                onMouseLeave={() => setActiveCategory(null)}
                className={`px-3 py-1.5 rounded-lg text-left text-[9px] uppercase tracking-widest transition-all ${
                  activeCategory === layer.id 
                    ? "bg-amber-500 text-black font-extrabold shadow-md shadow-amber-500/10" 
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                }`}
              >
                {layer.name}
              </button>
            ))}
          </div>

          {/* Visual Canvas containing components */}
          <div 
            className="perspective-container relative w-96 h-96 flex items-center justify-center transition-transform duration-300"
            style={{ transform: `scale(${zoomScale})` }}
          >
            <div 
              className="preserve-3d w-80 h-80 relative transition-transform duration-500 ease-out"
              style={{ 
                transform: `rotateX(${spatialRotation.x}deg) rotateY(0deg) rotateZ(${spatialRotation.z}deg)` 
              }}
            >
              
              {/* LAYER 8: STRAPS */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("straps")}px)`,
                  opacity: getOpacity("straps")
                }}
              >
                {renderStrapSVG(selectedStrap.id, selectedCase.color)}
              </div>

              {/* LAYER 7: CASE BACK (Exhibition Glass) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("caseBack")}px)`,
                  opacity: getOpacity("caseBack")
                }}
              >
                {renderCaseBackSVG(selectedCase.color)}
              </div>

              {/* LAYER 6: CASE BODY (Solid core) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("caseBody")}px)`,
                  opacity: getOpacity("caseBody")
                }}
              >
                {renderCaseBodySVG(selectedCase.color)}
              </div>

              {/* LAYER 5: MECHANICAL MOVEMENT (Gears rotating) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("movement")}px)`,
                  opacity: getOpacity("movement")
                }}
              >
                {renderMovementSVG(secondAngle)}
              </div>

              {/* LAYER 4: DIAL (Texture, base styles, skeleton window) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("dial")}px)`,
                  opacity: getOpacity("dial")
                }}
              >
                {renderDialSVG(selectedDial.id, selectedBase.id, selectedCase.id)}
              </div>

              {/* LAYER 3: HANDS (Smooth mechanical sweeping) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("hands")}px)`,
                  opacity: getOpacity("hands")
                }}
              >
                {renderHandsSVG(secondAngle, selectedCase.id)}
              </div>

              {/* LAYER 2: BEZEL (Detail grooves) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("bezel")}px)`,
                  opacity: getOpacity("bezel")
                }}
              >
                {renderBezelSVG(selectedCase.color, selectedBase.id)}
              </div>

              {/* LAYER 1: SAPPHIRE GLASS (AR edge glow - Topmost layer) */}
              <div 
                className="absolute inset-0 preserve-3d pointer-events-none transition-all duration-700 ease-out"
                style={{ 
                  transform: `translateZ(${getZOffset("glass")}px)`,
                  opacity: getOpacity("glass")
                }}
              >
                {renderGlassSVG(selectedGlass.id)}
              </div>

            </div>
          </div>

          {/* Quick HUD controls */}
          <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-zinc-950/60 border border-white/5 p-2 rounded-2xl backdrop-blur-md z-10">
            <button 
              onClick={() => {
                setSpatialRotation({ x: 65, z: -30 });
                setZoomScale(1);
              }}
              title="Reset View"
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
            >
              <RefreshCw size={14} />
            </button>
            <span className="h-4 w-[1px] bg-white/5"></span>
            <div className="flex items-center gap-1.5 px-2">
              <ZoomIn size={12} className="text-zinc-500" />
              <input 
                type="range" 
                min="0.75" 
                max="1.35" 
                step="0.05" 
                value={zoomScale} 
                onChange={(e) => setZoomScale(parseFloat(e.target.value))}
                className="w-16 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: The Master Builder Sidebar */}
        <div className="w-full lg:w-[480px] border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col justify-between bg-zinc-950 relative z-10 h-full overflow-hidden">
          
          {/* Scrollable controls panel */}
          <div className="flex-1 overflow-y-auto px-6 py-8 hide-scrollbar space-y-8 pb-32">
            
            {/* Master Builder Title */}
            <div>
              <span className="text-[10px] text-amber-500 uppercase tracking-widest font-extrabold">Configurator Caliber</span>
              <h2 className="text-2xl font-black text-white tracking-tight mt-1">The Master Atelier</h2>
              <p className="text-xs text-zinc-400 mt-2">
                Click selections to trigger real-time physical assembly simulations. Hover options to focus active segments.
              </p>
            </div>

            {/* Success message banner */}
            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-amber-500/5 border border-amber-500/20 text-amber-500 rounded-2xl text-xs font-semibold flex items-center gap-3"
              >
                <Check size={16} className="bg-amber-500 text-black rounded-full p-0.5" /> <span>{successMsg}</span>
              </motion.div>
            )}

            {/* SIDEBAR TABS (Base, Materials, Straps, Extras) */}
            <div className="flex border-b border-white/5 pb-2 gap-4">
              {[
                { id: "base", label: "Silhouettes" },
                { id: "case", label: "Materials" },
                { id: "strap", label: "Straps" },
                { id: "extras", label: "Luxury Details" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setActiveCategory(tab.id === "extras" ? "glass" : tab.id === "base" ? null : tab.id === "case" ? "caseBody" : tab.id === "strap" ? "straps" : null);
                  }}
                  className={`text-[10px] uppercase tracking-widest font-black pb-2 border-b-2 cursor-pointer transition ${
                    activeTab === tab.id 
                      ? "border-amber-500 text-white" 
                      : "border-transparent text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT CAROUSELS */}
            <AnimatePresence mode="wait">
              
              {/* TAB 1: Base Watch Silhouettes */}
              {activeTab === "base" && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Base Silhouette (15 Models)</span>
                    <span className="text-[10px] bg-zinc-900 px-2 py-0.5 rounded text-zinc-400 uppercase">Selected: {selectedBase.name}</span>
                  </div>
                  
                  {/* Base models horizontal track */}
                  <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar pt-2 snap-x">
                    {BASE_MODELS.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => setSelectedBase(model)}
                        className={`flex-none w-56 text-left p-4 rounded-2xl bg-zinc-900/30 border transition-all duration-300 snap-center cursor-pointer ${
                          selectedBase.id === model.id 
                            ? "border-amber-500 active-ring" 
                            : "border-white/5 hover:border-white/10 hover:bg-zinc-900/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white">{model.name}</span>
                          {selectedBase.id === model.id && <Check size={12} className="text-amber-500" />}
                        </div>
                        <span className="text-[9px] text-amber-500/80 uppercase font-mono block mt-1 tracking-wider">{model.tagline}</span>
                        <p className="text-[10px] text-zinc-500 mt-2 line-clamp-2 leading-relaxed">{model.desc}</p>
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5 text-[10px]">
                          <span className="text-zinc-400">Caliber Type: {model.type}</span>
                          <span className="font-extrabold text-white">${model.price.toLocaleString()}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 2: Materials & Finishes */}
              {activeTab === "case" && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-6"
                >
                  
                  {/* Case & Bezel selection */}
                  <div className="space-y-3" onMouseEnter={() => setActiveCategory("caseBody")} onMouseLeave={() => setActiveCategory(null)}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Case & Bezel Material</span>
                      <span className="text-[10px] text-zinc-400">{selectedCase.name}</span>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
                      {CASES.map((cas) => (
                        <button
                          key={cas.id}
                          onClick={() => setSelectedCase(cas)}
                          className={`flex-none w-44 p-4 rounded-2xl bg-zinc-900/30 border text-left cursor-pointer transition ${
                            selectedCase.id === cas.id 
                              ? "border-amber-500 active-ring" 
                              : "border-white/5 hover:border-white/10 hover:bg-zinc-900/50"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block" 
                              style={{ backgroundColor: cas.color }} 
                            />
                            <span className="text-xs font-bold text-white">{cas.name}</span>
                          </div>
                          <p className="text-[9px] text-zinc-500 line-clamp-2 leading-relaxed">{cas.text}</p>
                          <div className="text-[10px] text-zinc-300 font-extrabold mt-3">+${cas.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dial Finish selection */}
                  <div className="space-y-3" onMouseEnter={() => setActiveCategory("dial")} onMouseLeave={() => setActiveCategory(null)}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Dial Finish & Grain</span>
                      <span className="text-[10px] text-zinc-400">{selectedDial.name}</span>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
                      {DIALS.map((dl) => (
                        <button
                          key={dl.id}
                          onClick={() => setSelectedDial(dl)}
                          className={`flex-none w-44 p-4 rounded-2xl bg-zinc-900/30 border text-left cursor-pointer transition-all ${
                            selectedDial.id === dl.id 
                              ? "border-amber-500 active-ring" 
                              : "border-white/5 hover:border-white/10 hover:bg-zinc-900/50"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block" 
                              style={{ backgroundColor: dl.color }} 
                            />
                            <span className="text-xs font-bold text-white">{dl.name}</span>
                          </div>
                          <p className="text-[9px] text-zinc-500 line-clamp-2 leading-relaxed">{dl.text}</p>
                          <div className="text-[10px] text-zinc-300 font-extrabold mt-3">+${dl.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: Straps Swatches */}
              {activeTab === "strap" && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-4"
                  onMouseEnter={() => setActiveCategory("straps")}
                  onMouseLeave={() => setActiveCategory(null)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Premium Straps Swatches (15 Options)</span>
                    <span className="text-[10px] text-zinc-400">{selectedStrap.name} (+${selectedStrap.price})</span>
                  </div>

                  {/* Horizontal Scrollable Strap Tracks */}
                  <div className="grid grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1 hide-scrollbar">
                    {STRAPS.map((strap) => (
                      <button
                        key={strap.id}
                        onClick={() => setSelectedStrap(strap)}
                        className={`p-3.5 rounded-2xl bg-zinc-900/20 border text-left cursor-pointer transition ${
                          selectedStrap.id === strap.id 
                            ? "border-amber-500 active-ring bg-zinc-900/40" 
                            : "border-white/5 hover:border-white/10 hover:bg-zinc-900/40"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-white/10" 
                              style={{ backgroundColor: strap.color }} 
                            />
                            <span className="text-xs font-bold text-white">{strap.name}</span>
                          </div>
                          {selectedStrap.id === strap.id && <Check size={11} className="text-amber-500" />}
                        </div>
                        <p className="text-[9px] text-zinc-500 mt-1.5 leading-relaxed">{strap.text}</p>
                        <div className="text-[10px] text-zinc-300 font-extrabold mt-2">+${strap.price}</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 4: Glass Shield, Engraving & Presentation Boxes */}
              {activeTab === "extras" && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-6"
                >
                  
                  {/* Glass Shield Type */}
                  <div className="space-y-3" onMouseEnter={() => setActiveCategory("glass")} onMouseLeave={() => setActiveCategory(null)}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Glass & Shield Type</span>
                      <span className="text-[10px] text-zinc-400">{selectedGlass.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {GLASS_TYPES.map((gl) => (
                        <button
                          key={gl.id}
                          onClick={() => setSelectedGlass(gl)}
                          className={`p-4 rounded-2xl bg-zinc-900/30 border text-left cursor-pointer transition-all ${
                            selectedGlass.id === gl.id 
                              ? "border-amber-500 active-ring" 
                              : "border-white/5 hover:border-white/10 hover:bg-zinc-900/50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{gl.name}</span>
                            {selectedGlass.id === gl.id && <Check size={12} className="text-amber-500" />}
                          </div>
                          <p className="text-[9px] text-zinc-500 mt-1 leading-relaxed">{gl.text}</p>
                          {gl.id === "domed" && (
                            <span className="inline-block mt-2 text-[8px] uppercase tracking-wider text-sky-400 font-bold bg-sky-950/40 px-1.5 py-0.5 rounded">
                              AR Blue Edge Glow
                            </span>
                          )}
                          <div className="text-[10px] text-zinc-300 font-extrabold mt-2">+${gl.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bespoke Inscription (live case back writing) */}
                  <div className="space-y-3" onMouseEnter={() => setActiveCategory("caseBack")} onMouseLeave={() => setActiveCategory(null)}>
                    <label className="block text-xs font-bold text-zinc-300 uppercase tracking-widest">
                      Exhibition Back Inscription
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={40}
                        value={bespokeInscription}
                        onChange={(e) => setBespokeInscription(e.target.value.toUpperCase())}
                        className="w-full bg-zinc-900/30 border border-white/5 focus:border-amber-500/50 rounded-xl px-4 py-3 outline-none text-xs text-white uppercase font-mono tracking-widest placeholder-zinc-700"
                        placeholder="ENTER BESPOKE TEXT"
                      />
                      <Type size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                    </div>
                    <span className="text-[8px] text-zinc-500 block leading-tight">
                      Text will be engraved circular on the outer ring of the watch backplate. Max 40 characters.
                    </span>
                  </div>

                  {/* Presentation Box choice */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Luxury Presentation Box</span>
                      <span className="text-[10px] text-zinc-400">{selectedBox.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {PRESENTATION_BOXES.map((box) => (
                        <button
                          key={box.id}
                          onClick={() => setSelectedBox(box)}
                          className={`p-4 rounded-2xl bg-zinc-900/30 border text-left cursor-pointer transition-all ${
                            selectedBox.id === box.id 
                              ? "border-amber-500 active-ring" 
                              : "border-white/5 hover:border-white/10"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{box.name}</span>
                            {selectedBox.id === box.id && <Check size={12} className="text-amber-500" />}
                          </div>
                          <p className="text-[9px] text-zinc-500 mt-1 leading-relaxed">{box.text}</p>
                          <div className="text-[10px] text-zinc-300 font-extrabold mt-3">+${box.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Sticky Bottom Pricing & Checkout Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-zinc-950/80 backdrop-blur-lg border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest block font-bold">Total Atelier Invoice</span>
              <span className="text-3xl font-black text-amber-500">${calculateTotal().toLocaleString()}</span>
            </div>
            <button
              onClick={handleAssembleAndPurchase}
              disabled={loading}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 text-black px-8 py-3.5 rounded-xl font-bold uppercase tracking-widest text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 active:scale-[0.98]"
            >
              <ShoppingBag size={14} /> 
              <span>{loading ? "Assembling..." : "Assemble & Purchase"}</span>
            </button>
          </div>

        </div>

      </div>


    </div>
  );
}

// 3. GRAPHIC SVG COMPONENT RENDERERS
// STRAPS SVG (Floating layers)
const renderStrapSVG = (strapId: string, caseColor: string) => {
  const strap = STRAPS.find(s => s.id === strapId) || STRAPS[0];
  const color = strap.color;
  
  let textureElement = null;
  if (strapId === "forged_carbon" || strapId === "composite") {
    textureElement = (
      <g opacity="0.35">
        <path d="M130 5 L190 20 L160 40 L135 60 Z" fill="#444" />
        <path d="M150 10 L180 50 L140 70 Z" fill="#222" />
        <path d="M135 250 L185 270 L155 300 Z" fill="#444" />
        <path d="M145 260 L175 310 L150 280 Z" fill="#222" />
      </g>
    );
  } else if (strapId === "milanese" || strapId === "titanium" || strapId === "oyster" || strapId === "jubilee" || strapId === "gold_jubilee") {
    textureElement = (
      <g opacity="0.45" stroke="#ffffff" strokeWidth="0.5">
        {[...Array(14)].map((_, i) => (
          <line key={i} x1="130" y1={8 + i * 5} x2="190" y2={8 + i * 5} />
        ))}
        {[...Array(14)].map((_, i) => (
          <line key={i} x1="130" y1={238 + i * 5} x2="190" y2={238 + i * 5} />
        ))}
      </g>
    );
  } else if (strapId === "alligator" || strapId === "suede") {
    textureElement = (
      <g opacity="0.25" stroke="#000" strokeWidth="1" fill="none">
        <path d="M130 20 q15 -5 30 0 q15 5 30 0" />
        <path d="M135 40 q12 5 25 -5 q13 5 25 0" />
        <path d="M130 60 q15 3 30 -3 q15 3 30 0" />
        <path d="M135 260 q12 -5 25 5 q13 -5 25 0" />
        <path d="M130 280 q15 -3 30 3 q15 -3 30 0" />
      </g>
    );
  }
  
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_15px_30px_rgba(0,0,0,0.7)]">
      <defs>
        <linearGradient id="strapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} />
          <stop offset="35%" stopColor={adjustBrightness(color, 30)} />
          <stop offset="50%" stopColor={adjustBrightness(color, 55)} />
          <stop offset="65%" stopColor={adjustBrightness(color, 30)} />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>
      
      {/* Top strap */}
      <path
        d="M130,5 C130,5 140,0 160,0 C180,0 190,5 190,5 L182,75 C182,75 180,80 178,82 C176,84 175,85 175,85 L145,85 C145,85 144,84 142,82 C140,80 138,75 138,75 Z"
        fill="url(#strapGrad)"
      />
      {/* Bottom strap */}
      <path
        d="M130,315 C130,315 140,320 160,320 C180,320 190,315 190,315 L190,245 C190,245 180,240 178,238 C176,236 175,235 175,235 L145,235 C145,235 144,236 142,238 C140,240 130,245 130,245 Z"
        fill="url(#strapGrad)"
      />
      
      {strapId === "alligator" && (
        <g stroke="#8a5e3b" strokeWidth="0.75" strokeDasharray="3,3" opacity="0.6">
          <path d="M134,8 L141,74" />
          <path d="M186,8 L179,74" />
          <path d="M134,312 L141,246" />
          <path d="M186,312 L179,246" />
        </g>
      )}

      {textureElement}
    </svg>
  );
};

// CASE BACK SVG (Engravings rotor)
const renderCaseBackSVG = (materialColor: string) => {
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
      <defs>
        <radialGradient id="caseBackMetal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={adjustBrightness(materialColor, 50)} />
          <stop offset="70%" stopColor={materialColor} />
          <stop offset="100%" stopColor={adjustBrightness(materialColor, -35)} />
        </radialGradient>
      </defs>
      
      <circle cx="160" cy="160" r="95" fill="url(#caseBackMetal)" stroke={adjustBrightness(materialColor, 20)} strokeWidth="1.5" />
      <circle cx="160" cy="160" r="80" fill="#0c0c0e" stroke={adjustBrightness(materialColor, -20)} strokeWidth="2.5" />
      <circle cx="160" cy="160" r="60" fill="rgba(30, 40, 50, 0.3)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      
      {/* Rotor automatic winding weight */}
      <g transform="rotate(120, 160, 160)" opacity="0.75">
        <path d="M160,160 L110,130 A60,60 0 0,0 210,130 Z" fill="url(#caseBackMetal)" stroke={adjustBrightness(materialColor, -10)} strokeWidth="1" />
        <circle cx="160" cy="160" r="10" fill="#1b1b1d" stroke="#333" strokeWidth="1" />
      </g>
      
      <path id="engravePath" d="M160,230 A70,70 0 1,1 160.1,230" fill="none" />
      <text fontFamily="monospace" fontSize="6.5" fill={adjustBrightness(materialColor, 40)} letterSpacing="1" opacity="0.55">
        <textPath href="#engravePath" startOffset="50%" textAnchor="middle">
          NUROXA SWISS ATELIER • BESPOKE INSCRIBED CALIBER • 100M
        </textPath>
      </text>
    </svg>
  );
};

// CASE BODY SVG
const renderCaseBodySVG = (materialColor: string) => {
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_15px_35px_rgba(0,0,0,0.85)]">
      <defs>
        <linearGradient id="caseMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={adjustBrightness(materialColor, 45)} />
          <stop offset="30%" stopColor={materialColor} />
          <stop offset="70%" stopColor={adjustBrightness(materialColor, -15)} />
          <stop offset="100%" stopColor={adjustBrightness(materialColor, -45)} />
        </linearGradient>
      </defs>
      
      {/* Lugs */}
      <path d="M125,70 L114,26 C114,26 114,16 125,16 L138,16 L138,70 Z" fill="url(#caseMetal)" />
      <path d="M195,70 L206,26 C206,26 206,16 195,16 L182,16 L182,70 Z" fill="url(#caseMetal)" />
      <path d="M125,250 L114,294 C114,294 114,304 125,304 L138,304 L138,250 Z" fill="url(#caseMetal)" />
      <path d="M195,250 L206,294 C206,294 206,304 195,304 L182,304 L182,250 Z" fill="url(#caseMetal)" />
      
      {/* Crown */}
      <rect x="254" y="148" width="10" height="24" rx="2" fill="url(#caseMetal)" stroke={adjustBrightness(materialColor, -30)} strokeWidth="1" />
      <rect x="246" y="116" width="8" height="14" rx="2" fill="url(#caseMetal)" transform="rotate(-15, 246, 116)" />
      <rect x="246" y="186" width="8" height="14" rx="2" fill="url(#caseMetal)" transform="rotate(15, 246, 186)" />
      
      <circle cx="160" cy="160" r="96" fill="url(#caseMetal)" stroke={adjustBrightness(materialColor, 20)} strokeWidth="1.5" />
      <circle cx="160" cy="160" r="84" fill="#0a0a0c" stroke="#030304" strokeWidth="2" />
    </svg>
  );
};

// MOVEMENT SVG
const renderMovementSVG = (secondRotation: number) => {
  const balanceRotation = Math.sin(secondRotation * 0.12) * 110;
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <radialGradient id="gearGold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffda91" />
          <stop offset="70%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#9a760f" />
        </radialGradient>
        <radialGradient id="plateSilver" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#c5c5c5" />
          <stop offset="100%" stopColor="#666666" />
        </radialGradient>
      </defs>
      
      <circle cx="160" cy="160" r="82" fill="url(#plateSilver)" />
      
      {/* Cutouts */}
      <path d="M110,120 A50,50 0 0,1 210,120 L190,140 A30,30 0 0,0 130,140 Z" fill="#09090b" />
      <path d="M120,200 A50,50 0 0,0 200,200 L180,180 A30,30 0 0,1 140,180 Z" fill="#09090b" />
      
      {/* Rotational gear 1 */}
      <g transform={`rotate(${-secondRotation / 2}, 160, 160)`}>
        <circle cx="160" cy="160" r="32" fill="none" stroke="url(#gearGold)" strokeWidth="5.5" strokeDasharray="3,1" />
        <line x1="160" y1="128" x2="160" y2="192" stroke="url(#gearGold)" strokeWidth="2.5" />
        <line x1="128" y1="160" x2="192" y2="160" stroke="url(#gearGold)" strokeWidth="2.5" />
      </g>
      
      {/* Fast ticking gear 2 */}
      <g transform={`rotate(${secondRotation * 7.5}, 120, 150)`}>
        <circle cx="120" cy="150" r="14" fill="none" stroke="url(#gearGold)" strokeWidth="2.5" strokeDasharray="2,0.8" />
        <line x1="120" y1="136" x2="120" y2="164" stroke="url(#gearGold)" strokeWidth="1.5" />
      </g>
      
      {/* Escapement gear 3 */}
      <g transform={`rotate(${secondRotation / 6}, 225, 160)`}>
        <circle cx="225" cy="160" r="18" fill="none" stroke="#ccc" strokeWidth="3.5" strokeDasharray="3,1.5" />
      </g>
      
      {/* Ruby jewels */}
      <circle cx="120" cy="150" r="3.2" fill="#ff2e7e" stroke="#fff" strokeWidth="0.5" />
      <circle cx="225" cy="160" r="3.2" fill="#ff2e7e" stroke="#fff" strokeWidth="0.5" />
      <circle cx="170" cy="200" r="4" fill="#ff2e7e" stroke="#fff" strokeWidth="0.5" />
      
      {/* Oscillating balance wheel */}
      <g transform={`rotate(${balanceRotation}, 160, 205)`}>
        <circle cx="160" cy="205" r="22" fill="none" stroke="url(#gearGold)" strokeWidth="2.5" />
        <line x1="160" y1="183" x2="160" y2="227" stroke="url(#gearGold)" strokeWidth="2" />
        <line x1="138" y1="205" x2="182" y2="205" stroke="url(#gearGold)" strokeWidth="2" />
        <circle cx="160" cy="205" r="8" fill="none" stroke="#555" strokeWidth="0.75" strokeDasharray="4,2" opacity="0.6" />
      </g>
      <circle cx="160" cy="205" r="3" fill="#8f6e0f" />
    </svg>
  );
};

// DIAL SVG
const renderDialSVG = (dialId: string, baseType: string, caseMaterial: string) => {
  const dial = DIALS.find(d => d.id === dialId) || DIALS[0];
  const color = dial.color;
  
  let metalColor = "#E6E6E6";
  if (caseMaterial === "rose_gold") {
    metalColor = "#fdd8bc";
  } else if (caseMaterial === "ceramic") {
    metalColor = "#ffd700";
  }
  
  let dialPattern = null;
  if (dialId === "obsidian") {
    dialPattern = (
      <g opacity="0.1">
        <circle cx="160" cy="160" r="76" stroke="#fff" strokeWidth="0.75" fill="none" strokeDasharray="2,2" />
        <circle cx="160" cy="160" r="66" stroke="#fff" strokeWidth="0.75" fill="none" strokeDasharray="3,3" />
        {[...Array(12)].map((_, i) => (
          <line key={i} x1="160" y1="160" x2={160 + 80 * Math.cos(i * Math.PI / 6)} y2={160 + 80 * Math.sin(i * Math.PI / 6)} stroke="#fff" strokeWidth="0.5" />
        ))}
      </g>
    );
  }
  
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]">
      <defs>
        <radialGradient id="dialGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={adjustBrightness(color, 35)} />
          <stop offset="80%" stopColor={color} />
          <stop offset="100%" stopColor={adjustBrightness(color, -50)} />
        </radialGradient>
      </defs>
      
      <circle cx="160" cy="160" r="82" fill="url(#dialGrad)" stroke="#1c1c1f" strokeWidth="1" />
      {dialPattern}
      
      {baseType === "skeleton" && (
        <circle cx="160" cy="205" r="26" fill="#000" stroke={metalColor} strokeWidth="1.5" style={{ mixBlendMode: 'destination-out' }} />
      )}
      
      {baseType === "chrono" && (
        <g opacity="0.7" stroke={metalColor} strokeWidth="0.75" fill="none">
          <circle cx="120" cy="160" r="15" />
          <circle cx="200" cy="160" r="15" />
          <circle cx="160" cy="122" r="13" />
        </g>
      )}
      
      {/* Index Markers */}
      {[...Array(12)].map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const outerR = 76;
        const innerR = i % 3 === 0 ? 67 : 72;
        const x1 = 160 + outerR * Math.sin(angle);
        const y1 = 160 - outerR * Math.cos(angle);
        const x2 = 160 + innerR * Math.sin(angle);
        const y2 = 160 - innerR * Math.cos(angle);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={metalColor}
            strokeWidth={i % 3 === 0 ? "2.5" : "1.25"}
            strokeLinecap="round"
          />
        );
      })}
      
      <text x="160" y="102" fill={metalColor} fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" letterSpacing="3" textAnchor="middle">
        NUROXA
      </text>
      
      {(baseType === "tactical" || baseType === "cyber") && (
        <g>
          <rect x="115" y="135" width="90" height="50" rx="6" fill="#08080a" stroke={metalColor} strokeWidth="1.25" />
          <rect x="120" y="140" width="80" height="40" rx="3" fill="#121714" stroke="#1d2a23" strokeWidth="1" />
          <text x="160" y="165" fill="#39ff14" fontFamily="monospace" fontSize="15" fontWeight="bold" letterSpacing="1" textAnchor="middle" filter="drop-shadow(0 0 2px #39ff14)">
            10:42
          </text>
          <text x="160" y="174" fill="#39ff14" fontFamily="monospace" fontSize="5.5" opacity="0.6" letterSpacing="0.5" textAnchor="middle">
            MON 08
          </text>
        </g>
      )}
      
      {baseType === "quantum" && (
        <g>
          <circle cx="160" cy="160" r="54" stroke="rgba(0, 240, 255, 0.35)" strokeWidth="1" fill="none" strokeDasharray="3,5" />
          <path d="M 122,165 A 45,45 0 0,1 198,165" stroke="#ff2e7e" strokeWidth="2" fill="none" strokeLinecap="round" />
          <text x="160" y="148" fill="#00f0ff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">
            HR 72 BPM
          </text>
        </g>
      )}
    </svg>
  );
};

// HANDS SVG
const renderHandsSVG = (secondRotation: number, caseMaterial: string) => {
  const minuteRotation = secondRotation / 60;
  const hourRotation = secondRotation / 720;
  
  let metalColor = "#E6E6E6";
  let glowColor = "#9cffcc";
  if (caseMaterial === "rose_gold") {
    metalColor = "#fdd8bc";
  } else if (caseMaterial === "ceramic") {
    metalColor = "#ffd700";
  }
  
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]">
      <g transform={`rotate(${hourRotation}, 160, 160)`}>
        <path d="M156,160 L157,106 L160,96 L163,106 L164,160 Z" fill={metalColor} />
        <path d="M158,155 L159,111 L160,103 L161,111 L162,155 Z" fill={glowColor} opacity="0.85" />
      </g>
      
      <g transform={`rotate(${minuteRotation}, 160, 160)`}>
        <path d="M157,160 L158,83 L160,72 L162,83 L163,160 Z" fill={metalColor} />
        <path d="M158.5,155 L159,86 L160,78 L161,86 L161.5,155 Z" fill={glowColor} opacity="0.85" />
      </g>
      
      <circle cx="160" cy="160" r="4.5" fill={metalColor} stroke="#111" strokeWidth="1" />
      
      <g transform={`rotate(${secondRotation}, 160, 160)`}>
        <line x1="160" y1="195" x2="160" y2="58" stroke="#ff2e7e" strokeWidth="0.85" />
        <circle cx="160" cy="160" r="2" fill="#ff2e7e" />
      </g>
    </svg>
  );
};

// BEZEL SVG
const renderBezelSVG = (materialColor: string, baseModelId: string) => {
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]">
      <defs>
        <radialGradient id="bezelMetal" cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor={materialColor} />
          <stop offset="90%" stopColor={adjustBrightness(materialColor, 30)} />
          <stop offset="100%" stopColor={adjustBrightness(materialColor, -35)} />
        </radialGradient>
      </defs>
      
      <circle cx="160" cy="160" r="95" fill="none" stroke="url(#bezelMetal)" strokeWidth="15" />
      
      {baseModelId === "dive" ? (
        <g stroke="#fff" strokeWidth="1.2">
          <text x="160" y="81" fill="#fff" fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle">▼</text>
          <text x="238" y="125" fill="#fff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">10</text>
          <text x="238" y="202" fill="#fff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">20</text>
          <text x="160" y="247" fill="#fff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">30</text>
          <text x="82" y="202" fill="#fff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">40</text>
          <text x="82" y="125" fill="#fff" fontFamily="sans-serif" fontSize="7.5" fontWeight="bold" textAnchor="middle">50</text>
        </g>
      ) : (
        <g stroke={adjustBrightness(materialColor, -35)} strokeWidth="1.2">
          {[...Array(60)].map((_, i) => {
            const angle = (i * 6 * Math.PI) / 180;
            const outerR = 95;
            const innerR = i % 5 === 0 ? 89 : 92;
            const x1 = 160 + outerR * Math.sin(angle);
            const y1 = 160 - outerR * Math.cos(angle);
            const x2 = 160 + innerR * Math.sin(angle);
            const y2 = 160 - innerR * Math.cos(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 5 === 0 ? adjustBrightness(materialColor, 40) : adjustBrightness(materialColor, -12)}
                strokeWidth={i % 5 === 0 ? "0.85" : "0.5"}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};

// SAPPHIRE GLASS SVG (Anti-Reflective blue glow)
const renderGlassSVG = (glassType: string) => {
  const isDomed = glassType === "domed";
  return (
    <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <linearGradient id="glassShine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="25%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="45%" stopColor="#00f0ff" stopOpacity="0.0" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#0055ff" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="glassAR" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f0ff" />
          <stop offset="30%" stopColor="#0055ff" />
          <stop offset="70%" stopColor="#0033cc" />
          <stop offset="100%" stopColor="#00f0ff" />
        </linearGradient>
      </defs>
      
      <circle
        cx="160"
        cy="160"
        r="88"
        stroke="url(#glassAR)"
        strokeWidth={isDomed ? "3.5" : "1.75"}
        fill="url(#glassShine)"
        opacity="0.85"
        style={{
          filter: isDomed
            ? "drop-shadow(0 0 8px rgba(0, 85, 255, 0.8)) drop-shadow(0 0 2px rgba(0, 240, 255, 0.5))"
            : "drop-shadow(0 0 4px rgba(0, 85, 255, 0.55)) drop-shadow(0 0 1px rgba(0, 240, 255, 0.25))",
        }}
      />
      
      <path d="M100,100 Q160,86 220,100" stroke="rgba(255,255,255,0.35)" strokeWidth="1.25" strokeLinecap="round" opacity="0.5" />
      {isDomed && (
        <>
          <circle cx="160" cy="160" r="80" stroke="rgba(0, 149, 255, 0.15)" strokeWidth="0.75" fill="none" />
          <path d="M90,90 Q160,76 230,90" stroke="rgba(255,255,255,0.18)" strokeWidth="0.85" opacity="0.35" />
        </>
      )}
    </svg>
  );
};
