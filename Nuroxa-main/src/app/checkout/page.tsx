"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";
import { useUserStore } from "@/store/useUserStore";
import AuthModal from "@/components/AuthModal";
import { 
  Truck, User, Mail, Phone, MapPin, 
  CreditCard, Banknote, ShieldCheck, Info, Ticket 
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useCartStore();
  const { user } = useUserStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Promo Coupon states (Decorator Pattern)
  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState("");

  // Payment Strategy states
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Card">("COD");
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: ""
  });

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "Pakistan",
    instructions: ""
  });

  useEffect(() => {
    setIsMounted(true);
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.name,
        email: user.email
      }));
    }
  }, [user]);

  if (!isMounted) return null;

  // Prerequisite check: If not logged in, prompt user to authenticate
  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 pt-32 px-4">
        <div className="w-24 h-24 bg-amber-50 rounded-[2rem] flex items-center justify-center border border-amber-100 shadow-sm">
          <User className="w-12 h-12 text-amber-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 text-center">Authentication Required</h2>
        <p className="text-gray-500 text-center max-w-md">Please sign in or register to complete your order and link it to your customer profile.</p>
        <button 
          onClick={() => setIsAuthOpen(true)}
          className="px-8 py-4 bg-black text-white hover:bg-amber-500 hover:text-black font-bold rounded-xl shadow-lg transition-all duration-300"
        >
          Sign In / Register
        </button>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  // Cart check
  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Your cart is empty</h2>
        <Link href="/" className="text-amber-500 font-semibold hover:underline">
          &larr; Back to Shop
        </Link>
      </div>
    );
  }

  // Calculations
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const finalSubtotal = Math.max(0, subtotal - appliedDiscount);
  const deliveryFee = finalSubtotal > 300 ? 0 : 15; // Free shipping over $300, else $15
  const total = finalSubtotal + deliveryFee;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleApplyCoupon = async () => {
    if (!promoCode.trim()) {
      setPromoMessage("Please enter a promo code.");
      return;
    }
    try {
      const res = await fetch("/api/orders/apply-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtotal, promoCode: promoCode.trim() }),
      });
      const data = await res.json();
      if (data.success && data.discount > 0) {
        setAppliedDiscount(data.discount);
        setPromoMessage(`Coupon applied! Saved $${data.discount}`);
      } else {
        setAppliedDiscount(0);
        setPromoMessage("Invalid promo code. Try NUROXA10 or LEGACY20.");
      }
    } catch (err) {
      console.error(err);
      setPromoMessage("Failed to apply coupon.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Lock price snapshot from watch details mapping to subdocument
    const orderItems = cart.map(item => ({
      watchId: item._id,
      sku: item._id.substring(0, 8).toUpperCase(), // fallback mock SKU
      name: item.name,
      purchasePrice: item.price,
      quantity: item.quantity
    }));

    const orderData = {
      userId: user.id,
      items: orderItems,
      totalAmount: total,
      paymentMethod,
      shippingAddress: {
        street: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country
      },
      // Strategy pattern params passed inside body
      cardNumber: paymentMethod === "Card" ? cardDetails.cardNumber.replace(/\s+/g, '') : null,
      cvv: paymentMethod === "Card" ? cardDetails.cvv : null,
      expiryDate: paymentMethod === "Card" ? cardDetails.expiryDate : null
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (data.success) {
        clearCart();
        router.push(`/order-success?orderId=${data.orderId}`);
      } else {
        alert(data.message || "Something went wrong! Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to place order. Please ensure the backend server is running.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pt-32 mb-20 bg-gray-50/50 animate-in fade-in duration-500">
      
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
          Checkout
        </h1>
        <p className="text-gray-500 mt-2">Welcome, {user.name}. Complete your delivery details.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col-reverse lg:flex-row gap-10">
        
        {/* ================= LEFT SIDE: FORM ================= */}
        <div className="flex-1 bg-white border border-gray-200 shadow-sm rounded-3xl p-6 md:p-10">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
            <Truck className="text-amber-500" size={28} />
            <h2 className="text-2xl font-bold text-gray-900">Delivery Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Full Name */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <User size={16} className="text-gray-400" /> Full Name *
              </label>
              <input required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="John Doe" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
            </div>
            
            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <Mail size={16} className="text-gray-400" /> Email *
              </label>
              <input required type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
            </div>
          </div>

          {/* Phone Number */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <Phone size={16} className="text-gray-400" /> Phone Number *
            </label>
            <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+92 300 1234567" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
          </div>

          {/* Complete Address */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <MapPin size={16} className="text-gray-400" /> Complete Address *
            </label>
            <textarea required name="address" value={formData.address} onChange={handleInputChange} rows={3} placeholder="House/Flat No, Street, Area, Landmark" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all resize-none"></textarea>
          </div>

          {/* City, State, ZIP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
              <input required type="text" name="city" value={formData.city} onChange={handleInputChange} placeholder="Karachi" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">State/Province *</label>
              <input required type="text" name="state" value={formData.state} onChange={handleInputChange} placeholder="Sindh" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ZIP Code</label>
              <input type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} placeholder="75000" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all" />
            </div>
          </div>

          {/* Country */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
            <select name="country" value={formData.country} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none transition-all">
              <option value="Pakistan">Pakistan</option>
            </select>
          </div>

          {/* Payment Method (Switches Strategy Pattern) */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-amber-500" /> Payment Method
            </h3>
            <div className="flex flex-col gap-3 mb-6">
              <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                paymentMethod === "COD" ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white"
              }`}>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === "COD"} 
                  onChange={() => setPaymentMethod("COD")}
                  className="w-5 h-5 text-amber-500 focus:ring-amber-500" 
                />
                <span className="font-bold text-gray-900 flex items-center gap-2">
                  <Banknote size={20} className="text-amber-600" /> Cash on Delivery (COD)
                </span>
              </label>
              
              <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                paymentMethod === "Card" ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white"
              }`}>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === "Card"} 
                  onChange={() => setPaymentMethod("Card")}
                  className="w-5 h-5 text-amber-500 focus:ring-amber-500" 
                />
                <span className="font-bold text-gray-900 flex items-center gap-2">
                  <CreditCard size={20} className="text-amber-600" /> Credit/Debit Card (Stripe Strategy)
                </span>
              </label>
            </div>

            {/* Credit Card Form (Strategy Trigger Input) */}
            {paymentMethod === "Card" && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 mb-6 animate-in slide-in-from-top-4 duration-300">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Credit/Debit Card Details</h4>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest mb-2">Card Number</label>
                    <input 
                      required
                      type="text" 
                      placeholder="4000 1234 5678 9010" 
                      maxLength={19}
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim() })}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm text-gray-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest mb-2">Expiry Date</label>
                      <input 
                        required
                        type="text" 
                        placeholder="MM/YY" 
                        maxLength={5}
                        value={cardDetails.expiryDate}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest mb-2">CVV</label>
                      <input 
                        required
                        type="password" 
                        placeholder="123" 
                        maxLength={3}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm text-gray-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Place Order Button */}
          <button 
            type="submit" 
            disabled={isProcessing}
            className="w-full bg-black text-white py-5 rounded-2xl font-bold text-lg hover:bg-amber-500 hover:text-black transition-colors duration-300 shadow-xl flex items-center justify-center gap-2 group disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer"
          >
            {isProcessing ? "Processing..." : `Place Order - $${total}`}
          </button>
        </div>

        {/* ================= RIGHT SIDE: ORDER SUMMARY ================= */}
        <div className="w-full lg:w-[450px]">
          <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-6 md:p-8 sticky top-32">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Order Summary</h2>
            
            {/* Cart Items Mini List */}
            <div className="flex flex-col gap-4 mb-6 max-h-[220px] overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={`${item._id}-${item.color}`} className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-lg flex items-center justify-center p-1 border border-gray-100 flex-shrink-0">
                    <Image src={item.image || "/cardpic.svg"} alt={item.name} width={50} height={50} className="object-contain mix-blend-multiply" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs text-gray-500">Color:</span>
                      <div className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: item.color }} />
                    </div>
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    ${item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-gray-200 mb-6" />

            {/* Promo Code Input (Decorator Trigger) */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                <Ticket size={14} className="text-amber-500" /> Promo Code
              </label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={promoCode} 
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="e.g. NUROXA10 or LEGACY20" 
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm text-gray-900"
                />
                <button 
                  type="button" 
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-black text-white hover:bg-amber-500 hover:text-black rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p className={`text-xs mt-2 font-semibold ${appliedDiscount > 0 ? "text-green-600 animate-pulse" : "text-red-500"}`}>
                  {promoMessage}
                </p>
              )}
            </div>

            <hr className="border-gray-200 mb-6" />

            {/* Calculations */}
            <div className="flex flex-col gap-3 text-sm text-gray-600 mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">${subtotal}</span>
              </div>
              
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon Discount</span>
                  <span className="font-semibold">-${appliedDiscount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-semibold text-gray-900">{deliveryFee === 0 ? "Free" : `$${deliveryFee}`}</span>
              </div>
            </div>

            <hr className="border-gray-200 mb-6" />

            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-3xl font-black text-amber-500">${total}</span>
            </div>

            {/* Info Badges */}
            <div className="flex flex-col gap-3">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                <Truck className="text-gray-600 flex-shrink-0" size={24} />
                <div>
                  <p className="text-sm font-bold text-gray-900">Expected Delivery: 3-5 Business Days</p>
                  <p className="text-xs text-gray-500">Free delivery on orders above $300</p>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                <ShieldCheck className="text-green-600 flex-shrink-0" size={24} />
                <div>
                  <p className="text-sm font-bold text-green-900">Secure Checkout</p>
                  <p className="text-xs text-green-700">Encrypted payment strategy processing</p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
}