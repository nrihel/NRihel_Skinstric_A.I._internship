"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import Navbar from "../components/navbar";
import Loading from "../components/loading";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const DEFAULT_CART_ITEMS: CartItem[] = [
  {
    id: "wrinkle_correcting_serum_mask",
    name: "WRINKLE CORRECTING SERUM MASK",
    price: 149.87,
    quantity: 1,
  },
  {
    id: "wrinkle_correcting_concentrate",
    name: "WRINKLE CORRECTING CONCENTRATE",
    price: 1197.17,
    quantity: 1,
  },
  {
    id: "pore_refining_concentrate",
    name: "PORE-REFINING & SPOT CORRECTING CONCENTRATE",
    price: 149.67,
    quantity: 14,
  },
  {
    id: "wrinkle_correcting_cleanser",
    name: "WRINKLE CORRECTING CLEANSER",
    price: 195.0,
    quantity: 0,
  },
];

function CheckoutBottleSvg() {
  return (
    <svg viewBox="0 0 120 280" className="w-8 h-20 mx-auto select-none" fill="none">
      <defs>
        <linearGradient id="checkoutBottle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ededee" />
          <stop offset="40%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e2e4" />
        </linearGradient>
      </defs>
      <path d="M52 14 H76 L80 22 H52 Z" fill="url(#checkoutBottle)" stroke="#d4d4d8" strokeWidth="0.8" />
      <rect x="48" y="22" width="24" height="16" rx="2" fill="url(#checkoutBottle)" stroke="#d4d4d8" strokeWidth="0.8" />
      <rect x="43" y="38" width="34" height="34" rx="2" fill="url(#checkoutBottle)" stroke="#d4d4d8" strokeWidth="0.8" />
      <rect x="30" y="72" width="60" height="194" rx="4" fill="url(#checkoutBottle)" stroke="#d4d4d8" strokeWidth="1" />
    </svg>
  );
}

export default function CheckoutPage() {
  const [isMounting, setIsMounting] = useState<boolean>(true);
  const [items, setItems] = useState<CartItem[]>(DEFAULT_CART_ITEMS);
  const [showAdditionalTooltip, setShowAdditionalTooltip] = useState<boolean>(false);
  const [isProcessingOrder, setIsProcessingOrder] = useState<boolean>(false);
  const [orderConfirmed, setOrderConfirmed] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [delivery, setDelivery] = useState({
    firstName: "",
    lastName: "",
    address: "",
    country: "",
    city: "",
    state: "",
    zip: "",
    email: "",
    phone: "",
  });

  const [card, setCard] = useState({
    number: "",
    expiration: "",
    cvc: "",
    pin: "",
  });

  const validateAndPlaceOrder = () => {
    const errors: Record<string, string> = {};

    if (!delivery.firstName.trim()) errors.firstName = "Required";
    if (!delivery.lastName.trim()) errors.lastName = "Required";
    if (!delivery.address.trim()) errors.address = "Required";
    if (!delivery.country.trim()) errors.country = "Required";
    if (!delivery.city.trim()) errors.city = "Required";
    if (!delivery.state.trim()) errors.state = "Required";
    if (!delivery.zip.trim()) errors.zip = "Required";
    if (!delivery.email.trim() || !/\S+@\S+\.\S+/.test(delivery.email)) {
      errors.email = "Valid email required";
    }
    if (!delivery.phone.trim()) errors.phone = "Required";

    const cleanCard = card.number.replace(/\s+/g, "");
    if (cleanCard.length < 13) errors.cardNumber = "Valid card number required";
    if (!card.expiration.trim()) errors.expiration = "Required";
    if (card.cvc.trim().length < 3) errors.cvc = "Required";
    if (card.pin.trim().length < 4) errors.pin = "Required";

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setIsProcessingOrder(true);
    setTimeout(() => {
      localStorage.removeItem("skinstricCart");
      setIsProcessingOrder(false);
      setOrderConfirmed(true);
    }, 1800);
  };

  const inputBorder = (field: string) => 
    formErrors[field]
      ? "border-red-500 focus:border-red-600"
      : "border-gray-400 focus:border-[#1a1b1c]";

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const rawUser = localStorage.getItem("skinstricUser");
        if (rawUser) {
          const parsedUser = JSON.parse(rawUser);
          if (parsedUser?.name) {
            const parts = parsedUser.name.trim().split(" ");
            setDelivery((prev) => ({
              ...prev,
              firstName: parts[0] ?? "",
              lastName: parts.slice(1).join(" "),
              email: parsedUser.email ?? prev.email,
            }));
          }
        }

        const rawCart = localStorage.getItem("skinstricCart");
        if (rawCart) {
          const parsedCart = JSON.parse(rawCart);

          if (Array.isArray(parsedCart?.items)) {
            setItems(
              parsedCart.items
                .map((item: CartItem) => ({
                  id: item.id,
                  name: item.name,
                  price: Number(item.price) || 0,
                  quantity: Number(item.quantity) || 0,
                }))
                .filter((item: CartItem) => item.quantity > 0)
            );
        } else if (
          Array.isArray(parsedCart?.items) && 
          parsedCart.quantities
        ) {
            setItems(
              parsedCart.products.map((prod: CartItem) => ({
                id: prod.id,
                name: prod.name,
                price: Number(prod.price) || 0,
                quantity: Number(parsedCart.quantities[prod.id]) || 0,
              }))
              .filter((item: CartItem) => item.quantity > 0)
            );                      
          }
        }
      } catch (err) {
        console.error("Failed to hydrate checkout data:", err);
      } finally {
        setIsMounting(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isMounting) {
    return (
      <Loading
        text="preparing your checkout"
        className="text-gray-400 text-xl md:text-2xl font-semibold mt-4"
      />
    );
  }

  if (isProcessingOrder) {
    return (
      <Loading
        text="placing your order"
        className="text-gray-400 text-xl md:text-2xl font-semibold mt-4"
      />
    );
  }

  if (orderConfirmed) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-10 overflow-x-hidden">
        <Navbar />

        {/* Top-Left Confirmation Headline */}
        <div className="px-6 pt-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-normal uppercase tracking-tight leading-[1.05]">
            your order was
            <br />
            placed successfully!
          </h1>
        </div>

        {/* Center Nested Diamond Confirmation Frame */}
        <div className="relative flex-1 flex items-center justify-center px-6 my-8">
          <div className="relative w-[320px] h-80 sm:w-105 sm:h-105 md:w-120 md:h-120 flex items-center justify-center">
            {/* Outer Faint Dashed Diamond */}
            <div className="absolute inset-0 border border-dashed border-gray-200 rotate-45 pointer-events-none" />
            {/* Inner Dashed Diamond */}
            <div className="absolute inset-6 border border-dashed border-gray-300/80 rotate-45 pointer-events-none" />

            {/* Center Content */}
            <div className="relative z-10 flex flex-col items-center text-center max-w-60 sm:max-w-70">
              <p className="text-[11px] sm:text-xs text-[#1a1b1c] leading-relaxed">
                Thank you for your order!
                <br />
                Check your mailbox for receipt.
                <br />
                We will contact you shortly once
                <br />
                your items are sent.
              </p>

              {/* Bottom Interactive Diamond Navigation: GO HOME | [◈] | TRACK YOUR ORDER */}
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link
                  href="/"
                  className="text-[9px] font-bold uppercase tracking-wider text-gray-500 hover:text-[#1a1b1c] transition-colors text-right leading-tight"
                >
                  go
                  <br />
                  home
                </Link>

                {/* Center Double-Bordered Diamond with Dot */}
                <Link
                  href="/"
                  aria-label="Go home"
                  className="group relative w-9 h-9 border border-[#1a1b1c] rotate-45 flex items-center justify-center transition-transform duration-300 hover:scale-110"
                >
                  <span className="absolute inset-1 border border-gray-300 pointer-events-none" />
                  <span className="w-1.5 h-1.5 bg-[#1a1b1c] rounded-full" />
                </Link>

                <button
                  type="button"
                  onClick={() => setOrderConfirmed(false)}
                  className="text-[9px] font-bold uppercase tracking-wider text-gray-500 hover:text-[#1a1b1c] transition-colors text-left leading-tight cursor-pointer"
                >
                  track your
                  <br />
                  order
                </button>
              </div>
            </div>
          </div>
        </div>

        <div />
      </div>
    );
  }

  const updateQty = (id: string, delta: number) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item
      );
      localStorage.setItem("skinstricCart", JSON.stringify({ items: next }));
      return next;
    });
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal > 0 ? 120 : 0;
  const additionalCost = subtotal > 0 ? 120 : 0;
  const total = Math.max(0, subtotal - discount + additionalCost);

  const formatUsd = (val: number) =>
    `${val.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} USD`;

return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1b1c] flex flex-col justify-between pb-10 overflow-x-hidden">
      <div>
        <Navbar />

        {/* Top-Left Header */}
        <div className="px-6 pt-14">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            checkout
          </div>
          <h1 className="text-4xl md:text-5xl font-normal uppercase tracking-tight mt-0.5">
            cart
          </h1>
        </div>

        {/* 3-Column Responsive Checkout Layout */}
        <div className="px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* COLUMN 1 (3 cols): YOUR PRODUCTS */}
          <div className="lg:col-span-3 flex flex-col">
            <div className="text-[10px] font-bold uppercase tracking-wider pb-2 border-b border-[#1a1b1c]">
              your products<sup className="ml-0.5 text-[8px]">{totalCount}</sup>
            </div>

            <div className="divide-y divide-gray-200 max-h-105 overflow-y-auto">
              {items.map((item) => {
                const linePrice =
                  item.quantity > 0 ? item.price * item.quantity : item.price;

                return (
                  <div
                    key={item.id}
                    className="bg-[#f3f3f4] p-3.5 flex items-center gap-3.5"
                  >
                    <div className="w-10 shrink-0 flex items-center justify-center">
                      <CheckoutBottleSvg />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider leading-snug">
                        {item.name}
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="text-xs font-bold text-gray-500 hover:text-[#1a1b1c] cursor-pointer"
                          >
                            +
                          </button>
                          <span className="w-4 h-4 bg-[#1a1b1c] text-[#fcfcfc] rotate-45 flex items-center justify-center text-[8px] font-bold">
                            <span className="-rotate-45">{item.quantity}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="text-xs font-bold text-gray-500 hover:text-[#1a1b1c] cursor-pointer"
                          >
                            -
                          </button>
                        </div>

                        <span className="text-[10px] font-bold tracking-wider">
                          {formatUsd(linePrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* COLUMN 2 (3 cols): COST DETAILS */}
          <div className="lg:col-span-3 flex flex-col">
            <div className="text-[10px] font-bold uppercase tracking-wider pb-2 border-b border-[#1a1b1c]">
              cost details
            </div>

            <div className="relative flex-1 bg-[#f3f3f4] flex flex-col justify-between">
              <div className="p-5 space-y-5 text-[10px] uppercase tracking-wider">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">subtotal</span>
                  <span className="font-bold">{formatUsd(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">shipping</span>
                  <span className="font-bold">free</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">tax</span>
                  <span className="font-bold">-</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">discount</span>
                  <span className="font-bold">{discount} USD</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-600">additional cost</span>
                    <button
                      type="button"
                      onClick={() => setShowAdditionalTooltip((prev) => !prev)}
                      aria-label="Additional cost info"
                      className="w-3.5 h-3.5 rotate-45 border border-gray-400 flex items-center justify-center text-[8px] text-gray-600 cursor-pointer"
                    >
                      <span className="-rotate-45">?</span>
                    </button>
                  </div>
                  <span className="font-bold">{additionalCost} USD</span>
                </div>
              </div>

              {/* Additional Cost Tooltip Popover (matches screenshot) */}
              {showAdditionalTooltip && (
                <div className="absolute -left-16 bottom-16 z-30 w-56 bg-[#d4d4d4] text-[#1a1b1c] p-4 shadow-md text-[10px] leading-relaxed">
                  <div className="font-bold mb-1">Additional Cost</div>
                  <p className="text-gray-700">
                    Some of the ingredient you&apos;ve selected are hard to find,
                    so the price goes up slightly.
                  </p>
                </div>
              )}

              {/* Bottom Black TOTAL Bar */}
              <div className="bg-[#1a1b1c] text-[#fcfcfc] px-5 py-3.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider">
                  total
                </span>
                <span className="text-xs font-bold tracking-wider">
                  {formatUsd(total)}
                </span>
              </div>
            </div>
          </div>

          {/* COLUMN 3 (6 cols): PAYMENT METHOD */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="text-[10px] font-bold uppercase tracking-wider pb-2 border-b border-[#1a1b1c]">
              payment method
            </div>

            <div className="flex-1 bg-[#f3f3f4] p-5 flex flex-col justify-between">
              {/* Express Checkout Row */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-300 text-[10px] font-bold uppercase tracking-wider">
                <span className="text-gray-600">express checkout</span>
                <button
                  type="button"
                  onClick={() => setIsProcessingOrder(true)}
                  className="underline underline-offset-4 hover:opacity-70 cursor-pointer"
                >
                  paypal
                </button>
              </div>

              {/* Delivery Info & Card Details Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-5">
                {/* Left Sub-Column: DELIVERY INFO */}
                <div className="space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-2">
                    delivery info
                  </div>

                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-gray-400">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={delivery.firstName}
                      onChange={(e) =>
                        setDelivery({ ...delivery, firstName: e.target.value })
                      }
                      placeholder="First Name"
                      className={`w-full bg-transparent border-b ${inputBorder("firstName")} py-1 text-xs focus:outline-none`}
                    />
                  </div>

                  <input
                    type="text"
                    value={delivery.lastName}
                    onChange={(e) =>
                      setDelivery({ ...delivery, lastName: e.target.value })
                    }
                    placeholder="Last Name"
                    className={`w-full bg-transparent border-b ${inputBorder("lastName")} py-1.5 text-xs focus:outline-none`}
                  />

                  <input
                    type="text"
                    value={delivery.address}
                    onChange={(e) =>
                      setDelivery({ ...delivery, address: e.target.value })
                    }
                    placeholder="Address"
                    className={`w-full bg-transparent border-b ${inputBorder("address")} py-1.5 text-xs focus:outline-none`}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <select
                      value={delivery.country}
                      onChange={(e) =>
                        setDelivery({ ...delivery, country: e.target.value })
                      }
                      className={`w-full bg-transparent border-b ${inputBorder("country")} py-1.5 text-xs text-gray-500 focus:outline-none`}
                    >
                      <option value="">Country</option>
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="UK">United Kingdom</option>
                    </select>

                    <input
                      type="text"
                      value={delivery.city}
                      onChange={(e) =>
                        setDelivery({ ...delivery, city: e.target.value })
                      }
                      placeholder="City"
                      className={`w-full bg-transparent border-b ${inputBorder("city")} py-1.5 text-xs focus:outline-none`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={delivery.state}
                      onChange={(e) =>
                        setDelivery({ ...delivery, state: e.target.value })
                      }
                      placeholder="State"
                      className={`w-full bg-transparent border-b ${inputBorder("state")} py-1.5 text-xs focus:outline-none`}
                    />

                    <input
                      type="text"
                      value={delivery.zip}
                      onChange={(e) =>
                        setDelivery({ ...delivery, zip: e.target.value })
                      }
                      placeholder="Zip"
                      className={`w-full bg-transparent border-b ${inputBorder("zip")} py-1.5 text-xs focus:outline-none`}
                    />
                  </div>

                  <input
                    type="email"
                    value={delivery.email}
                    onChange={(e) =>
                      setDelivery({ ...delivery, email: e.target.value })
                    }
                    placeholder="E-Mail"
                    className={`w-full bg-transparent border-b ${inputBorder("email")} py-1.5 text-xs focus:outline-none`}
                  />

                  <input
                    type="tel"
                    value={delivery.phone}
                    onChange={(e) =>
                      setDelivery({ ...delivery, phone: e.target.value })
                    }
                    placeholder="Phone Number"
                    className={`w-full bg-transparent border-b ${inputBorder("phone")} py-1.5 text-xs focus:outline-none`}
                  />
                </div>

                {/* Right Sub-Column: CARD DETAILS */}
                <div className="space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-2">
                    card details
                  </div>

                  <input
                    type="text"
                    value={card.number}
                    onChange={(e) =>
                      setCard({ ...card, number: e.target.value })
                    }
                    placeholder="Card Number"
                    className={`w-full bg-transparent border-b ${inputBorder("cardNumber")} py-1.5 text-xs focus:outline-none`}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={card.expiration}
                      onChange={(e) =>
                        setCard({ ...card, expiration: e.target.value })
                      }
                      placeholder="Expiration"
                      className={`w-full bg-transparent border-b ${inputBorder("expiration")} py-1.5 text-xs focus:outline-none`}
                    />

                    <input
                      type="text"
                      value={card.cvc}
                      onChange={(e) =>
                        setCard({ ...card, cvc: e.target.value })
                      }
                      placeholder="CVC"
                      className={`w-full bg-transparent border-b ${inputBorder("cvc")} py-1.5 text-xs focus:outline-none`}
                    />
                  </div>

                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="new-password"
                    value={card.pin}
                    onChange={(e) => {
                      setCard({ ...card, pin: e.target.value });
                      if (formErrors.pin) {
                        setFormErrors((prev) => ({ ...prev, pin: "" }));
                      }
                    }}
                    placeholder="Pin"
                    className={`w-full bg-transparent border-b ${inputBorder("pin")} py-1.5 text-xs focus:outline-none`}
                  />
                </div>
              </div>
              {Object.keys(formErrors).length > 0 && (
                <p className="text-[10px] font-semibold uppercase tracking-wider text-red-600 mt-4">
                  please fill in all highlighted delivery and card fields.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation: BACK & PLACE ORDER */}
      <div className="flex items-center justify-between px-6 pt-10">
        <Link
          href="/products"
          className="group flex items-center cursor-pointer"
        >
          <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <span className="absolute inset-0.5 border border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-135 pointer-events-none" />
            <FaPlay className="rotate-135 text-[9px] text-[#fcfcfc]" />
          </span>
          <span className="ml-4 text-xs font-bold uppercase tracking-wider transition-transform duration-300 group-hover:translate-x-4">
            back
          </span>
        </Link>

        <button
          type="button"
          disabled={totalCount === 0}
          onClick={validateAndPlaceOrder}
          className="group flex items-center cursor-pointer disabled:opacity-40"
        >
          <span className="mr-4 text-xs font-bold uppercase tracking-wider transition-transform duration-300 group-hover:-translate-x-4">
            place order
          </span>
          <span className="relative flex items-center justify-center w-10 h-10 bg-[#1a1b1c] rotate-45 transition-transform duration-300 group-hover:scale-125">
            <span className="absolute inset-0.5 border border-dashed border-[#1a1b1c] transition-transform duration-300 group-hover:scale-135 pointer-events-none" />
            <FaPlay className="-rotate-45 text-[9px] text-[#fcfcfc]" />
          </span>
        </button>
      </div>
    </div>
  );
}