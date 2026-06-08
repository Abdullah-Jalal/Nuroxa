"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Bell, Play, Tag, Package, Send, Check, X } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";

interface ProductType {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  imageUrl?: string;
  image?: string;
  price: number;
  stockQuantity: number;
  subclassType?: string;
  packagingDetails?: string;
  packagingCost?: number;
}

export default function ProductSection() {
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // States for interactive pattern widgets
  const [activeWatchAlert, setActiveWatchAlert] = useState<ProductType | null>(null);
  const [alertEmail, setAlertEmail] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  
  const [simulationResult, setSimulationResult] = useState<{
    watchName: string;
    oldPrice: number;
    newPrice: number;
    notifications: string[];
  } | null>(null);

  const user = useUserStore((state) => state.user);

  const fetchProducts = async () => {
    try {
      // Proxies to http://localhost:8080/api/watches
      const res = await fetch("/api/products");
      const data = await res.json();

      if (data.success) {
        setProducts(data.products || data.watches || []);
      } else {
        setError("Failed to load products. Please try again.");
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError("Something went wrong. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // GoF #4: Command Pattern Wishlist trigger
  const handleAddToWishlist = async (watchId: string, watchName: string) => {
    if (!user) {
      alert("Please log in first to add watches to your wishlist!");
      return;
    }

    try {
      const res = await fetch("/api/commands/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: "AddToWishlist",
          userId: user.id,
          watchId: watchId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(`Command Executed: Added "${watchName}" to wishlist on database!`);
      } else {
        alert(data.message || "Failed to execute Command.");
      }
    } catch (err) {
      console.error(err);
      alert("Error executing command.");
    }
  };

  // GoF #5: Register Observer subscription
  const handleRegisterPriceDrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWatchAlert) return;

    try {
      const res = await fetch(`/api/watches/${activeWatchAlert.id}/notify-price-drop`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: alertEmail }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAlertMessage("Observer registered successfully! Subscribed email: " + alertEmail);
        setAlertEmail("");
        setTimeout(() => {
          setActiveWatchAlert(null);
          setAlertMessage("");
        }, 3000);
      } else {
        setAlertMessage(data.message || "Subscription failed.");
      }
    } catch (err) {
      console.error(err);
      setAlertMessage("Failed to register alert.");
    }
  };

  // Live Simulation: PUT request to drop price by 10%
  const handleSimulatePriceDrop = async (watch: ProductType) => {
    const discountedPrice = Math.round(watch.price * 0.9 * 100) / 100;
    try {
      const res = await fetch(`/api/watches/${watch.id}/price`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: discountedPrice }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSimulationResult({
          watchName: watch.name,
          oldPrice: data.oldPrice,
          newPrice: data.newPrice,
          notifications: data.notifications || [],
        });
        fetchProducts(); // Refresh catalog price
      } else {
        alert("Simulation failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Error triggering price drop simulation.");
    }
  };

  return (
    <section id="products" className="py-16 px-4 sm:px-8 md:px-16 pt-24 lg:px-20 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        
        {/* Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight transition-colors duration-300">
            Our <span className="text-amber-500 font-logo">Exclusive Collection</span>
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm md:text-base uppercase tracking-widest mt-3 max-w-xl mx-auto transition-colors duration-300">
            Experience GoF Design Patterns Active on the Backend: Factory, Null Object, Command, & Observer
          </p>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="flex flex-col items-center justify-center py-10 bg-white dark:bg-zinc-900 border border-red-100 dark:border-zinc-800 rounded-3xl p-8 max-w-md mx-auto shadow-sm transition-colors duration-300">
            <p className="text-red-500 font-bold text-center mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-black hover:bg-zinc-800 text-white rounded-xl transition font-semibold"
            >
              Try Again
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 p-5 flex flex-col animate-pulse shadow-sm transition-colors duration-300">
                <div className="w-full h-[250px] bg-zinc-100 dark:bg-zinc-800 rounded-2xl mb-4 transition-colors duration-300"></div>
                <div className="h-6 bg-zinc-100 dark:bg-zinc-800 rounded w-3/4 mb-3 transition-colors duration-300"></div>
                <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded w-full mb-2 transition-colors duration-300"></div>
                <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded w-5/6 mb-4 transition-colors duration-300"></div>
                <div className="flex justify-between items-center mt-auto">
                  <div className="h-6 bg-zinc-100 dark:bg-zinc-800 rounded w-1/4 transition-colors duration-300"></div>
                  <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded w-1/4 transition-colors duration-300"></div>
                </div>
                <div className="w-full h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl mt-5 transition-colors duration-300"></div>
              </div>
            ))}
          </div>
        )}

        {/* MAIN PRODUCT GRID */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((item) => {
              const watchImage = item.imageUrl || item.image || "/cardpic.svg";
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 hover:border-amber-500/20 rounded-3xl p-5 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col group relative transition-colors duration-300"
                >
                  
                  {/* Top Header Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    {item.subclassType && (
                      <span className="text-[10px] bg-amber-500/10 text-amber-600 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-amber-500/20 flex items-center gap-1" title="Factory Instantiation Subclass">
                        <Tag size={10} /> {item.subclassType}
                      </span>
                    )}
                    {item.packagingDetails && (
                      <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 transition-colors duration-300" title="Null Object Box packaging">
                        <Package size={10} /> {item.packagingDetails}
                      </span>
                    )}
                  </div>

                  {/* Image showcase */}
                  <div className="relative bg-zinc-50 dark:bg-zinc-950 rounded-2xl overflow-hidden mb-4 p-4 flex items-center justify-center h-[240px] transition-colors duration-300">
                    <Link href={`/products/${item.slug}`}>
                      <Image
                        src={watchImage}
                        alt={item.name}
                        width={300}
                        height={300}
                        className="object-contain w-full h-[200px] cursor-pointer drop-shadow-md group-hover:scale-105 transition-transform duration-500 mix-blend-multiply dark:mix-blend-normal"
                      />
                    </Link>

                    {/* Quick Command & Observer actions in corner */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2">
                      <button
                        onClick={() => handleAddToWishlist(item.id, item.name)}
                        className="p-2 bg-white dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/30 text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 rounded-full shadow-sm hover:shadow-md border border-zinc-100 dark:border-zinc-800 transition cursor-pointer"
                        title="Add to Wishlist Command"
                      >
                        <Heart size={16} className="fill-transparent hover:fill-red-500" />
                      </button>
                      <button
                        onClick={() => { setActiveWatchAlert(item); setAlertMessage(""); }}
                        className="p-2 bg-white dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-zinc-400 dark:text-zinc-500 hover:text-amber-500 dark:hover:text-amber-400 rounded-full shadow-sm hover:shadow-md border border-zinc-100 dark:border-zinc-800 transition cursor-pointer"
                        title="Price Drop Observer Subscription"
                      >
                        <Bell size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug transition-colors duration-300">
                    <Link href={`/products/${item.slug}`} className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors">
                      {item.name}
                    </Link>
                  </h3>
                  <p className="text-zinc-400 dark:text-zinc-300 text-xs mt-1.5 line-clamp-2 transition-colors duration-300">
                    {item.description}
                  </p>

                  <div className="flex justify-between items-center mt-6 mb-5">
                    <p className="font-extrabold text-xl text-zinc-950 dark:text-white transition-colors duration-300">${item.price}</p>
                    <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 transition-colors duration-300">Stock: {item.stockQuantity}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 mt-auto">
                    <Link href={`/products/${item.slug}`} className="w-full">
                      <button className="w-full bg-zinc-950 dark:bg-zinc-800 text-cream py-3 rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-bold transition tracking-wider uppercase cursor-pointer">
                        View Details
                      </button>
                    </Link>
                    <button
                      onClick={() => handleSimulatePriceDrop(item)}
                      className="w-full border border-dashed border-amber-500/40 text-amber-600 hover:bg-amber-500/5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      title="PUT request to trigger Observer notify logs"
                    >
                      <Play size={12} fill="currentColor" /> Simulate Price Drop
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20 text-zinc-400 font-semibold text-xl">
            No watches found. Make sure the database seeder has run.
          </div>
        )}

        {/* MODAL: SUBSCRIBE TO OBSERVER PRICE DROP */}
        {activeWatchAlert && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl text-cream mx-4 animate-in zoom-in-95 duration-300">
              <button onClick={() => setActiveWatchAlert(null)} className="absolute top-6 right-6 text-zinc-400 hover:text-white">
                <X size={20} />
              </button>
              
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-6 h-6 text-amber-500 animate-bounce" />
                <h3 className="text-xl font-bold">Price Drop Subscription</h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                Subscribe to receive notifications when <strong className="text-white">"{activeWatchAlert.name}"</strong> drops in price. Triggers the Observer Pattern on backend.
              </p>

              {alertMessage && (
                <div className="mb-4 p-3 bg-zinc-900 border border-zinc-800 text-amber-500 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Check size={14} /> <span>{alertMessage}</span>
                </div>
              )}

              <form onSubmit={handleRegisterPriceDrop} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Email Address</label>
                  <input
                    required
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="evaluator@university.edu"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl px-4 py-3 outline-none text-sm text-white placeholder-zinc-700"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send size={14} /> Subscribe Observer
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: OBSERVER SIMULATION RESULTS */}
        {simulationResult && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl text-cream mx-4 animate-in zoom-in-95 duration-300">
              <button onClick={() => setSimulationResult(null)} className="absolute top-6 right-6 text-zinc-400 hover:text-white">
                <X size={20} />
              </button>

              <div className="flex items-center gap-2.5 mb-4 border-b border-zinc-800 pb-4">
                <Play className="w-6 h-6 text-amber-500 fill-amber-500/20" />
                <div>
                  <h3 className="text-xl font-bold">Observer Alert Logs</h3>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Live Backend Pattern Simulation</p>
                </div>
              </div>

              <div className="space-y-3.5">
                <p className="text-sm">
                  Simulated 10% price reduction on watch <span className="text-amber-500 font-bold">"{simulationResult.watchName}"</span>:
                </p>
                
                <div className="grid grid-cols-2 gap-4 bg-zinc-900/50 p-4 border border-zinc-900 rounded-2xl text-center">
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Old Price</span>
                    <span className="text-lg font-bold text-zinc-400 line-through">${simulationResult.oldPrice}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">New Price</span>
                    <span className="text-xl font-black text-amber-500">${simulationResult.newPrice}</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">Dispatched Email Observer Logs:</span>
                  <div className="max-h-[180px] overflow-y-auto bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 font-mono text-[11px] leading-relaxed text-zinc-400 space-y-2">
                    {simulationResult.notifications.length === 0 ? (
                      <p className="text-zinc-600 italic">No observers are registered for this watch. Use the bell icon to register observers, then simulate again!</p>
                    ) : (
                      simulationResult.notifications.map((msg, i) => (
                        <p key={i} className="border-l-2 border-amber-500 pl-2 text-white">{msg}</p>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSimulationResult(null)}
                className="w-full mt-6 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer"
              >
                Close Output
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}