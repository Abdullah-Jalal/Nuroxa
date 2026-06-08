"use client";

import { useEffect, useState } from "react";
import { X, Heart, ShoppingBag, Trash2, Undo } from "lucide-react";
import Image from "next/image";
import { useCartStore } from "@/store/useCartStore";
import { useUserStore } from "@/store/useUserStore";

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface WatchType {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  subclassType?: string;
  packagingDetails?: string;
  slug: string;
}

export default function WishlistModal({ isOpen, onClose }: WishlistModalProps) {
  const [wishlist, setWishlist] = useState<WatchType[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [undoActive, setUndoActive] = useState(false);

  const user = useUserStore((state) => state.user);
  const addToCart = useCartStore((state) => state.addToCart);

  const fetchWishlist = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/commands/wishlist/${user.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setWishlist(data.wishlist || []);
      }
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchWishlist();
      setMessage("");
    }
  }, [isOpen, user]);

  const handleRemove = async (watchId: string) => {
    if (!user) return;
    try {
      const res = await fetch("/api/commands/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: "RemoveFromWishlist",
          userId: user.id,
          watchId: watchId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage("Watch removed from wishlist.");
        setUndoActive(true);
        fetchWishlist();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUndo = async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/commands/undo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage("Undo successful: " + data.message);
        setUndoActive(false);
        fetchWishlist();
      } else {
        setMessage(data.message || "Undo failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (item: WatchType) => {
    addToCart({
      _id: item.id,
      name: item.name,
      price: item.price,
      image: item.imageUrl,
      color: "Default",
      quantity: 1,
    });
    setMessage(`Added "${item.name}" to cart.`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl text-cream mx-4 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 text-zinc-400 hover:text-white hover:rotate-90 transition-all duration-300"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-8 h-8 text-amber-500 fill-amber-500" />
          <div>
            <h2 className="text-2xl font-bold tracking-wide">Your Luxury Wishlist</h2>
            <p className="text-xs text-zinc-500 uppercase tracking-widest mt-0.5">Database Command Pattern Demo</p>
          </div>
        </div>

        {/* Feedback Alert */}
        {message && (
          <div className="mb-4 p-3.5 bg-zinc-900 border border-zinc-800 text-amber-500 rounded-xl text-xs font-semibold flex items-center justify-between">
            <span>{message}</span>
            {undoActive && (
              <button 
                onClick={handleUndo} 
                className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors uppercase tracking-widest text-[10px] bg-zinc-800 px-3 py-1.5 rounded-lg font-bold cursor-pointer"
              >
                <Undo size={12} /> Undo Action
              </button>
            )}
          </div>
        )}

        {/* Wishlist Items List */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {loading ? (
            <div className="flex justify-center items-center py-20 text-zinc-400 text-sm">
              Loading wishlist...
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500 text-sm text-center">
              <p>Please log in to view your wishlist.</p>
            </div>
          ) : wishlist.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500 text-sm text-center">
              <Heart className="w-12 h-12 text-zinc-800 mb-3" />
              <p>Your wishlist is currently empty.</p>
            </div>
          ) : (
            wishlist.map((item) => (
              <div 
                key={item.id}
                className="flex flex-col sm:flex-row items-center justify-between p-4 bg-zinc-900/50 border border-zinc-900 rounded-2xl gap-4 hover:border-zinc-800 transition"
              >
                {/* Watch Info */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex items-center justify-center p-1 relative flex-shrink-0">
                    <Image 
                      src={item.imageUrl || "/cardpic.svg"} 
                      alt={item.name} 
                      fill
                      className="object-contain p-1 mix-blend-multiply"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{item.name}</h3>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {item.subclassType && (
                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-amber-500/20">
                          {item.subclassType}
                        </span>
                      )}
                      {item.packagingDetails && (
                        <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-bold">
                          {item.packagingDetails}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Price and Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  <span className="font-bold text-base text-amber-500">${item.price}</span>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleAddToCart(item)}
                      className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      <ShoppingBag size={14} /> Add to Cart
                    </button>
                    <button 
                      onClick={() => handleRemove(item.id)}
                      className="p-2.5 bg-zinc-800 hover:bg-red-950/40 text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-900/30 rounded-xl transition cursor-pointer"
                      title="Remove from Wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
