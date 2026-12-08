"use client";

import React, { useState } from "react";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";

interface OrderDnaTestFormProps {
  onClose: () => void;
}

export default function OrderDnaTestForm({ onClose }: OrderDnaTestFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    shippingAddress: "",
    city: "",
    zip: "",
    collectionMethod: "home",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // You would typically handle API submission here
    onClose();
  };

  return (
    <FarmaanModal onClose={onClose} maxWidth={720} bodyClassName="p-0">
        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-display text-[#7a1220] text-center w-full">
              डीएनए जाँच मँगवाइए
            </h2>
            
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220]"
                  required
                />
              </div>

              {/* Mobile */}
              <div className="space-y-2">
                <input
                  type="tel"
                  placeholder="Mobile"
                  value={formData.mobile}
                  onChange={(e) =>
                    setFormData({ ...formData, mobile: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220]"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220]"
                required
              />
            </div>

            {/* Shipping Address */}
            <div className="space-y-2">
              <textarea
                placeholder="Shipping Address"
                value={formData.shippingAddress}
                onChange={(e) =>
                  setFormData({ ...formData, shippingAddress: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220] resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* City */}
              <input
                type="text"
                placeholder="City"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220]"
                required
              />

              {/* Zip */}
              <input
                type="text"
                placeholder="Zip"
                value={formData.zip}
                onChange={(e) =>
                  setFormData({ ...formData, zip: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#FCF4DC] rounded-md border-[1.5px] border-[#8C5E1A] placeholder-[#5e0e18]/60 text-[#5e0e18] focus:outline-none focus:ring-2 focus:ring-[#7a1220]"
                required
              />
            </div>

            {/* Collection Method */}
            <div className="space-y-4 pt-2">
              <label className="block text-[#7a1220] font-bold text-lg">
                Collection Method
              </label>
              <div className="flex gap-8">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="collectionMethod"
                      value="home"
                      checked={formData.collectionMethod === "home"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          collectionMethod: e.target.value,
                        })
                      }
                      className="peer appearance-none w-5 h-5 border-2 border-[#7a1220] rounded-full checked:bg-parchment-light checked:border-[#7a1220] transition-all"
                    />
                    <div className="absolute w-2.5 h-2.5 bg-[#7a1220] rounded-full opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <span className="text-[#7a1220] font-bold text-lg group-hover:text-[#7a1220] transition-colors">
                    Home Collection
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="collectionMethod"
                      value="lab"
                      checked={formData.collectionMethod === "lab"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          collectionMethod: e.target.value,
                        })
                      }
                      className="peer appearance-none w-5 h-5 border-2 border-[#7a1220] rounded-full checked:bg-parchment-light checked:border-[#7a1220] transition-all"
                    />
                    <div className="absolute w-2.5 h-2.5 bg-[#7a1220] rounded-full opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <span className="text-[#7a1220] font-bold text-lg group-hover:text-[#7a1220] transition-colors">
                    Lab Visit
                  </span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 mt-8 vs-btn !w-full text-xl"
            >
              अभी बुक कीजिए
            </button>
          </form>
        </div>
    </FarmaanModal>
  );
}
