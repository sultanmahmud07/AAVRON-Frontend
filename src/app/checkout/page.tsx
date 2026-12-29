"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { createOrder } from "@/lib/services/order-service";
import {
  BdGeoItem,
  FALLBACK_DHAKA_DISTRICTS,
  FALLBACK_DIVISIONS,
  fetchDistrictsByDivision,
  fetchDivisions,
  fetchUnionsByUpazila,
  fetchUpazilasByDistrict,
} from "@/lib/services/bd-geo-service";
import { CustomerInfo, DeliveryZone } from "@/types/order";
import { DELIVERY_CONFIG } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import * as fbq from "@/lib/fpixel";
import { gtmEcommerceEvent } from "@/lib/gtm";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShoppingBag,
  AlertCircle,
  Building,
  Loader2,
  MapPin,
} from "lucide-react";

const DHAKA_DIVISION_ID = "6";
const DHAKA_DISTRICT_ID = "47";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, summary, clearCart, isLoaded } = useCart();

  const [zone, setZone] = useState<DeliveryZone>("inside_dhaka");
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    divisionId: DHAKA_DIVISION_ID,
    divisionName: "Dhaka",
    districtId: DHAKA_DISTRICT_ID,
    city: "Dhaka",
    upazilaId: "",
    upazila: "",
    unionId: "",
    union: "",
    postalCode: "",
    deliveryNote: "",
  });

  // Bangladesh Geo API state (https://bdapis.pro.bd)
  const [divisions, setDivisions] = useState<BdGeoItem[]>([]);
  const [districts, setDistricts] = useState<BdGeoItem[]>([]);
  const [upazilas, setUpazilas] = useState<BdGeoItem[]>([]);
  const [unions, setUnions] = useState<BdGeoItem[]>([]);

  const [loadingGeo, setLoadingGeo] = useState({
    divisions: true,
    districts: true,
    upazilas: false,
    unions: false,
  });
  const [geoFallbackNotice, setGeoFallbackNotice] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFreeDelivery =
    summary.subtotal > 0 &&
    (summary.freeDeliveryThreshold === 0 ||
      summary.subtotal >= summary.freeDeliveryThreshold);
  const currentDeliveryFee =
    summary.subtotal === 0
      ? 0
      : isFreeDelivery
        ? 0
        : zone === "inside_dhaka"
          ? DELIVERY_CONFIG.insideDhaka
          : DELIVERY_CONFIG.outsideDhaka;

  const currentTotal = summary.subtotal + currentDeliveryFee;

  // Track Begin Checkout
  const hasTrackedCheckout = useRef(false);
  useEffect(() => {
    if (isLoaded && items.length > 0 && !hasTrackedCheckout.current) {
      hasTrackedCheckout.current = true;
      fbq.event("InitiateCheckout", {
        content_ids: items.map((i) => i.productId),
        content_type: "product",
        num_items: summary.itemCount,
        value: summary.total,
        currency: "BDT",
      });
      gtmEcommerceEvent("begin_checkout", {
        currency: "BDT",
        value: summary.total,
        items: items.map((item) => ({
          item_id: item.productId,
          item_name: item.name,
          price: item.price,
          quantity: item.quantity,
          item_variant: `${item.size} / ${item.color}`,
        })),
      });
    }
  }, [isLoaded, items, summary]);

  // 1. Load all Divisions on mount
  useEffect(() => {
    const controller = new AbortController();

    fetchDivisions(controller.signal)
      .then((list) => {
        setDivisions(list);
        setGeoFallbackNotice(false);
        const dhakaDiv =
          list.find((d) => d.name.toLowerCase() === "dhaka") || list[0];
        if (dhakaDiv) {
          setFormData((prev) => ({
            ...prev,
            divisionId: prev.divisionId || dhakaDiv.id,
            divisionName: prev.divisionName || dhakaDiv.name,
          }));
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setDivisions(FALLBACK_DIVISIONS);
        setGeoFallbackNotice(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingGeo((prev) => ({ ...prev, divisions: false }));
        }
      });

    return () => controller.abort();
  }, []);

  // 2. Load Districts whenever divisionId changes
  useEffect(() => {
    if (!formData.divisionId) return;

    const controller = new AbortController();

    fetchDistrictsByDivision(formData.divisionId, controller.signal)
      .then((list) => {
        setDistricts(list);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (formData.divisionId === DHAKA_DIVISION_ID) {
          setDistricts(FALLBACK_DHAKA_DISTRICTS);
        } else {
          setDistricts([]);
        }
        setGeoFallbackNotice(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingGeo((prev) => ({ ...prev, districts: false }));
        }
      });

    return () => controller.abort();
  }, [formData.divisionId]);

  // 3. Load Upazilas whenever districtId changes
  useEffect(() => {
    if (!formData.districtId) return;

    const controller = new AbortController();

    fetchUpazilasByDistrict(formData.districtId, controller.signal)
      .then((list) => {
        setUpazilas(list);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setUpazilas([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingGeo((prev) => ({ ...prev, upazilas: false }));
        }
      });

    return () => controller.abort();
  }, [formData.districtId]);

  // 4. Load Unions whenever upazilaId changes
  useEffect(() => {
    if (!formData.upazilaId) return;

    const controller = new AbortController();

    fetchUnionsByUpazila(formData.upazilaId, controller.signal)
      .then((list) => {
        setUnions(list);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setUnions([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingGeo((prev) => ({ ...prev, unions: false }));
        }
      });

    return () => controller.abort();
  }, [formData.upazilaId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleZoneChange = (newZone: DeliveryZone) => {
    setZone(newZone);

    if (newZone === "inside_dhaka") {
      const dhakaDiv = divisions.find((d) => d.name.toLowerCase() === "dhaka");
      const targetDivId = dhakaDiv?.id || DHAKA_DIVISION_ID;
      const divisionChanged = formData.divisionId !== targetDivId;
      const districtChanged = formData.districtId !== DHAKA_DISTRICT_ID;

      if (divisionChanged) setDistricts([]);
      if (districtChanged) setUpazilas([]);
      setUnions([]);
      setLoadingGeo((prev) => ({
        ...prev,
        districts: divisionChanged,
        upazilas: districtChanged,
        unions: false,
      }));

      setFormData((prev) => ({
        ...prev,
        divisionId: targetDivId,
        divisionName: dhakaDiv?.name || "Dhaka",
        districtId: DHAKA_DISTRICT_ID,
        city: "Dhaka",
        upazilaId: "",
        upazila: "",
        unionId: "",
        union: "",
      }));
      setErrors((prev) => ({ ...prev, division: "", city: "" }));
    } else if (formData.city.toLowerCase() === "dhaka") {
      setUpazilas([]);
      setUnions([]);
      setLoadingGeo((prev) => ({ ...prev, upazilas: false, unions: false }));
      setFormData((prev) => ({
        ...prev,
        districtId: "",
        city: "",
        upazilaId: "",
        upazila: "",
        unionId: "",
        union: "",
      }));
    }
  };

  const handleDivisionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const found = divisions.find((d) => d.id === selectedId);
    setDistricts([]);
    setUpazilas([]);
    setUnions([]);
    setLoadingGeo((prev) => ({
      ...prev,
      districts: Boolean(selectedId),
      upazilas: false,
      unions: false,
    }));
    setFormData((prev) => ({
      ...prev,
      divisionId: selectedId,
      divisionName: found?.name || "",
      districtId: "",
      city: "",
      upazilaId: "",
      upazila: "",
      unionId: "",
      union: "",
    }));
    if (found && found.name.toLowerCase() !== "dhaka" && zone === "inside_dhaka") {
      setZone("outside_dhaka");
    }
    setErrors((prev) => ({ ...prev, division: "", city: "" }));
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const found = districts.find((d) => d.id === selectedId);
    const districtName = found?.name || "";

    setUpazilas([]);
    setUnions([]);
    setLoadingGeo((prev) => ({
      ...prev,
      upazilas: Boolean(selectedId),
      unions: false,
    }));
    setFormData((prev) => ({
      ...prev,
      districtId: selectedId,
      city: districtName,
      upazilaId: "",
      upazila: "",
      unionId: "",
      union: "",
    }));

    if (districtName.toLowerCase() === "dhaka") {
      setZone("inside_dhaka");
    } else if (districtName) {
      setZone("outside_dhaka");
    }

    setErrors((prev) => ({ ...prev, city: "" }));
  };

  const handleUpazilaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const found = upazilas.find((u) => u.id === selectedId);
    setUnions([]);
    setLoadingGeo((prev) => ({
      ...prev,
      unions: Boolean(selectedId),
    }));
    setFormData((prev) => ({
      ...prev,
      upazilaId: selectedId,
      upazila: found?.name || "",
      unionId: "",
      union: "",
    }));
  };

  const handleUnionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const found = unions.find((u) => u.id === selectedId);
    setFormData((prev) => ({
      ...prev,
      unionId: selectedId,
      union: found?.name || "",
    }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Please enter your full name";
    }

    const cleanPhone = formData.phone.replace(/[\s-]/g, "");
    if (!cleanPhone) {
      newErrors.phone = "Please enter your mobile phone number";
    } else if (!/^(\+?880|0)1[3-9]\d{8}$/.test(cleanPhone)) {
      newErrors.phone = "Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX)";
    }

    if (!formData.divisionName.trim()) {
      newErrors.division = "Please select your division";
    }

    if (!formData.city.trim()) {
      newErrors.city = "Please select your district";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Please enter your delivery street address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || items.length === 0) return;

    setIsSubmitting(true);

    try {
      const customer: CustomerInfo = {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        address: formData.address.trim(),
        division: formData.divisionName.trim() || undefined,
        city: formData.city.trim(),
        upazila: formData.upazila.trim() || undefined,
        union: formData.union.trim() || undefined,
        zone,
        postalCode: formData.postalCode.trim() || undefined,
        deliveryNote: formData.deliveryNote.trim() || undefined,
      };

      const order = await createOrder(customer, items);
      clearCart();
      router.push(`/order-success/${order.id}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create order. Please try again.";
      setErrors({ form: message });
      setIsSubmitting(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#3b0305] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#fafafa] pb-20 pt-12 px-4">
        <div className="max-w-md mx-auto text-center py-14 px-6 bg-white rounded-xl border border-gray-200 space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-neutral-100 border border-gray-200 flex items-center justify-center mx-auto text-[#3b0305]">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-neutral-900">
            Your shopping cart is empty.
          </h2>
          <p className="text-xs text-neutral-500">
            Add products to your cart before checking out.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-7 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-200 py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Shopping Cart", href: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900">
              Express Guest Checkout
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-green-700 font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>SSL Secured &amp; Verified</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Customer & Delivery Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Delivery Zone */}
              <div className="bg-white rounded-md p-6 border border-gray-200 space-y-4 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#3b0305] flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  <span>1. Select Delivery Zone</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    onClick={() => handleZoneChange("inside_dhaka")}
                    className={`cursor-pointer p-4 rounded-md border flex flex-col justify-between transition-all ${
                      zone === "inside_dhaka"
                        ? "bg-[#3b0305]/5 border-[#3b0305] ring-1 ring-[#3b0305]"
                        : "bg-white border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900">
                        Inside Dhaka City
                      </span>
                      <span className="text-xs font-bold text-[#3b0305]">
                        {isFreeDelivery ? "FREE" : "৳80"}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Estimated 24 – 48 Hours Express
                    </p>
                  </label>

                  <label
                    onClick={() => handleZoneChange("outside_dhaka")}
                    className={`cursor-pointer p-4 rounded-md border flex flex-col justify-between transition-all ${
                      zone === "outside_dhaka"
                        ? "bg-[#3b0305]/5 border-[#3b0305] ring-1 ring-[#3b0305]"
                        : "bg-white border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900">
                        Outside Dhaka (All BD)
                      </span>
                      <span className="text-xs font-bold text-[#3b0305]">
                        {isFreeDelivery ? "FREE" : "৳150"}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Estimated 3 – 5 Business Days
                    </p>
                  </label>
                </div>
              </div>

              {/* 2. Delivery Address & Contact */}
              <div className="bg-white rounded-md p-6 border border-gray-200 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#3b0305] flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    <span>2. Delivery Address &amp; Contact</span>
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                    <MapPin className="w-3 h-3 text-[#3b0305]" />
                    All 64 Bangladesh Districts Supported
                  </span>
                </div>

                {geoFallbackNotice && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-800 flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>
                      Live location directory is temporarily offline; showing default
                      regions. You can still type your full address below.
                    </span>
                  </div>
                )}

                <div className="space-y-4 text-xs">
                  <div>
                    <label
                      htmlFor="checkout-fullName"
                      className="block text-neutral-700 font-semibold mb-1.5"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="checkout-fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="e.g. Sultan Mahmud"
                      className={`w-full bg-white border rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305] ${
                        errors.fullName ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-neutral-700 font-semibold mb-1.5"
                      >
                        Mobile Phone Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="01XXXXXXXXX"
                        className={`w-full bg-white border rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305] ${
                          errors.phone ? "border-red-500" : "border-gray-300"
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-neutral-700 font-semibold mb-1.5"
                      >
                        Email Address (Optional)
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="yourname@gmail.com"
                        className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305]"
                      />
                    </div>
                  </div>

                  {/* Bangladesh Geo Selectors (Division -> District -> Upazila -> Union) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {/* Division */}
                    <div>
                      <label
                        htmlFor="checkout-division"
                        className="flex items-center justify-between text-neutral-700 font-semibold mb-1.5"
                      >
                        <span>
                          Division <span className="text-red-600">*</span>
                        </span>
                        {loadingGeo.divisions && (
                          <Loader2 className="w-3 h-3 animate-spin text-[#3b0305]" />
                        )}
                      </label>
                      <select
                        id="checkout-division"
                        name="divisionId"
                        value={formData.divisionId}
                        onChange={handleDivisionChange}
                        disabled={loadingGeo.divisions && divisions.length === 0}
                        className={`w-full bg-white border rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305] disabled:bg-neutral-50 disabled:text-neutral-400 ${
                          errors.division ? "border-red-500" : "border-gray-300"
                        }`}
                      >
                        <option value="">
                          {loadingGeo.divisions ? "Loading divisions..." : "Select Division"}
                        </option>
                        {divisions.map((div) => (
                          <option key={div.id} value={div.id}>
                            {div.name} ({div.bn_name})
                          </option>
                        ))}
                      </select>
                      {errors.division && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.division}</p>
                      )}
                    </div>

                    {/* District */}
                    <div>
                      <label
                        htmlFor="checkout-district"
                        className="flex items-center justify-between text-neutral-700 font-semibold mb-1.5"
                      >
                        <span>
                          District <span className="text-red-600">*</span>
                        </span>
                        {loadingGeo.districts && (
                          <Loader2 className="w-3 h-3 animate-spin text-[#3b0305]" />
                        )}
                      </label>
                      <select
                        id="checkout-district"
                        name="districtId"
                        value={formData.districtId}
                        onChange={handleDistrictChange}
                        disabled={!formData.divisionId || loadingGeo.districts}
                        className={`w-full bg-white border rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305] disabled:bg-neutral-50 disabled:text-neutral-400 ${
                          errors.city ? "border-red-500" : "border-gray-300"
                        }`}
                      >
                        <option value="">
                          {loadingGeo.districts
                            ? "Loading districts..."
                            : !formData.divisionId
                              ? "Select division first"
                              : "Select District"}
                        </option>
                        {districts.map((dist) => (
                          <option key={dist.id} value={dist.id}>
                            {dist.name} ({dist.bn_name})
                          </option>
                        ))}
                      </select>
                      {errors.city && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.city}</p>
                      )}
                    </div>

                    {/* Upazila / Thana */}
                    <div>
                      <label
                        htmlFor="checkout-upazila"
                        className="flex items-center justify-between text-neutral-700 font-semibold mb-1.5"
                      >
                        <span>Upazila / Thana (Optional)</span>
                        {loadingGeo.upazilas && (
                          <Loader2 className="w-3 h-3 animate-spin text-[#3b0305]" />
                        )}
                      </label>
                      <select
                        id="checkout-upazila"
                        name="upazilaId"
                        value={formData.upazilaId}
                        onChange={handleUpazilaChange}
                        disabled={
                          !formData.districtId ||
                          loadingGeo.upazilas ||
                          upazilas.length === 0
                        }
                        className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305] disabled:bg-neutral-50 disabled:text-neutral-400"
                      >
                        <option value="">
                          {loadingGeo.upazilas
                            ? "Loading upazilas..."
                            : !formData.districtId
                              ? "Select district first"
                              : upazilas.length === 0
                                ? "No upazila needed"
                                : "Select Upazila (Optional)"}
                        </option>
                        {upazilas.map((upz) => (
                          <option key={upz.id} value={upz.id}>
                            {upz.name} ({upz.bn_name})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Union / Area */}
                    <div>
                      <label
                        htmlFor="checkout-union"
                        className="flex items-center justify-between text-neutral-700 font-semibold mb-1.5"
                      >
                        <span>Union / Area (Optional)</span>
                        {loadingGeo.unions && (
                          <Loader2 className="w-3 h-3 animate-spin text-[#3b0305]" />
                        )}
                      </label>
                      <select
                        id="checkout-union"
                        name="unionId"
                        value={formData.unionId}
                        onChange={handleUnionChange}
                        disabled={
                          !formData.upazilaId ||
                          loadingGeo.unions ||
                          unions.length === 0
                        }
                        className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305] disabled:bg-neutral-50 disabled:text-neutral-400"
                      >
                        <option value="">
                          {loadingGeo.unions
                            ? "Loading unions..."
                            : !formData.upazilaId
                              ? "Select upazila first"
                              : unions.length === 0
                                ? "No unions available"
                                : "Select Union (Optional)"}
                        </option>
                        {unions.map((un) => (
                          <option key={un.id} value={un.id}>
                            {un.name} ({un.bn_name})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-neutral-700 font-semibold mb-1.5"
                    >
                      Detailed Street Address <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="House/Flat number, Road name/number, Area / Sector / Ward"
                      className={`w-full bg-white border rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305] ${
                        errors.address ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.address && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.address}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="checkout-postalCode"
                        className="block text-neutral-700 font-semibold mb-1.5"
                      >
                        Postal Code (Optional)
                      </label>
                      <input
                        id="checkout-postalCode"
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        placeholder="e.g. 1216"
                        className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-deliveryNote"
                        className="block text-neutral-700 font-semibold mb-1.5"
                      >
                        Delivery Note (Optional)
                      </label>
                      <input
                        id="checkout-deliveryNote"
                        type="text"
                        name="deliveryNote"
                        value={formData.deliveryNote}
                        onChange={handleInputChange}
                        placeholder="e.g. Please call before delivery"
                        className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Payment Method */}
              <div className="bg-white rounded-md p-6 border border-gray-200 space-y-4 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#3b0305] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>3. Payment Method</span>
                </h3>

                <div className="p-4 rounded-md border border-[#3b0305] bg-[#3b0305]/5 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-neutral-900">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-[11px] text-neutral-600 leading-relaxed">
                      Pay securely with cash when your parcel is delivered to your
                      doorstep.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Order Review & Submit */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-md p-6 border border-gray-200 space-y-5 sticky top-28 shadow-xs">
                <h3 className="text-lg font-bold text-neutral-900 pb-3 border-b border-gray-200">
                  Your Order Items ({summary.itemCount})
                </h3>

                <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 pr-1 space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="pt-2 first:pt-0 flex gap-3">
                      <div className="relative w-14 h-16 rounded bg-neutral-100 overflow-hidden flex-shrink-0 border border-gray-200">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Size: {item.size} • {item.color} • Qty: {item.quantity}
                        </p>
                        <p className="text-xs font-bold text-[#3b0305] mt-0.5">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 pt-4 border-t border-gray-200 text-xs">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span className="text-neutral-900 font-semibold">
                      {formatPrice(summary.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>
                      Delivery Fee (
                      {zone === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})
                    </span>
                    <span>
                      {currentDeliveryFee === 0 ? (
                        <span className="text-green-700 font-bold">FREE</span>
                      ) : (
                        <span className="text-neutral-900 font-medium">
                          {formatPrice(currentDeliveryFee)}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-neutral-900">
                      Grand Total (COD)
                    </span>
                    <span className="text-2xl font-extrabold text-[#3b0305]">
                      {formatPrice(currentTotal)}
                    </span>
                  </div>
                </div>

                {errors.form && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded flex items-center gap-2 text-red-700 text-xs">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{errors.form}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Placing Order...</span>
                    </div>
                  ) : (
                    <>
                      <span>Confirm Order (Cash on Delivery)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="p-3 bg-[#3b0305]/5 border border-[#3b0305]/15 rounded flex items-start gap-2.5 text-[11px] leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-neutral-900">
                      Phone &amp; WhatsApp Confirmation
                    </p>
                    <p className="text-neutral-600 text-[10px] mt-0.5">
                      After submitting, our representative will call you for final
                      confirmation. You can also send your receipt directly via
                      WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="text-[11px] text-center text-neutral-500 space-y-0.5">
                  <p>✓ No advance payment or card required.</p>
                  <p>✓ 7-Day size exchange guaranteed.</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
