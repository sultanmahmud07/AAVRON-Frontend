"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { formatOrderForWhatsApp, getOrderById } from "@/lib/services/order-service";
import { generateOrderInvoicePdfBlob, generateOrderInvoicePdfFile } from "@/lib/invoice-pdf";
import { Order } from "@/types/order";
import { formatPrice, formatCustomerAddress, generateWhatsAppOrderUrl } from "@/lib/utils";
import { DELIVERY_CONFIG, BRAND } from "@/lib/constants";
import * as fbq from "@/lib/fpixel";
import { gtmEcommerceEvent } from "@/lib/gtm";
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Phone,
  ArrowRight,
  Printer,
  Sparkles,
  MessageCircle,
  ExternalLink,
  Download,
  Paperclip,
} from "lucide-react";

function formatInvoiceDate(isoDate?: string) {
  if (!isoDate) {
    return new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return isoDate;
  }
}

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params?.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfNotice, setPdfNotice] = useState<string>("");

  const hasTrackedPurchase = useRef(false);
  useEffect(() => {
    async function loadOrder() {
      if (orderId) {
        const data = await getOrderById(orderId);
        setOrder(data);
        if (data && !hasTrackedPurchase.current) {
          hasTrackedPurchase.current = true;
          fbq.event("Purchase", {
            value: data.total,
            currency: "BDT",
            content_ids: data.items.map((i) => i.productId),
            content_type: "product",
            num_items: data.items.reduce((sum, item) => sum + item.quantity, 0),
            order_id: data.id,
          });
          gtmEcommerceEvent("purchase", {
            transaction_id: data.id,
            value: data.total,
            currency: "BDT",
            shipping: data.deliveryFee,
            tax: 0,
            items: data.items.map((item) => ({
              item_id: item.productId,
              item_name: item.name,
              price: item.price,
              quantity: item.quantity,
              item_variant: `${item.size} / ${item.color}`,
            })),
          });
        }
      }
      setLoading(false);
    }
    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#3b0305] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      {/* 1. PRINT-ONLY OFFICIAL INVOICE RECEIPT */}
      {order && (
        <div className="hidden print:block print-invoice-page bg-white text-black p-6 font-sans antialiased max-w-4xl mx-auto">
          <div className="flex justify-between items-start pb-4 border-b-2 border-neutral-900">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-[0.2em] text-black">
                  {BRAND.name}
                </span>
              </div>
              <p className="text-[10px] font-bold tracking-wider text-neutral-600 uppercase">
                {BRAND.tagline}
              </p>
              <div className="text-[10px] text-neutral-600 leading-tight pt-1 space-y-0.5">
                <p>{BRAND.contact.address}</p>
                <p>
                  <span className="font-semibold text-black">Phone:</span> {BRAND.contact.phone} •{" "}
                  <span className="font-semibold text-black">WhatsApp:</span> {BRAND.contact.whatsappDisplay}
                </p>
                <p>
                  <span className="font-semibold text-black">Email:</span> {BRAND.contact.email} •{" "}
                  <span className="font-semibold text-black">Web:</span> {BRAND.domain}
                </p>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="inline-block bg-black text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded">
                Official Retail Invoice
              </div>
              <p className="font-mono text-base font-extrabold text-black pt-1">
                {order.id}
              </p>
              <p className="text-[10px] text-neutral-600">
                Date: <span className="font-medium text-black">{formatInvoiceDate(order.createdAt)}</span>
              </p>
              <p className="text-[10px] text-neutral-600">
                Payment: <span className="font-bold text-black uppercase">Cash on Delivery</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-3 border-b border-neutral-300 text-[11px]">
            <div className="bg-neutral-50 p-3 rounded border border-neutral-200 space-y-1">
              <p className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider">
                Customer &amp; Delivery Destination
              </p>
              <p className="font-bold text-black text-xs">{order.customer.fullName}</p>
              <p className="text-neutral-800">
                <span className="font-semibold">Phone:</span> {order.customer.phone}
              </p>
              {order.customer.email && (
                <p className="text-neutral-600">
                  <span className="font-semibold">Email:</span> {order.customer.email}
                </p>
              )}
              <p className="text-neutral-800 leading-snug">
                <span className="font-semibold">Address:</span>{" "}
                {formatCustomerAddress(order.customer)}
              </p>
            </div>

            <div className="bg-neutral-50 p-3 rounded border border-neutral-200 space-y-1">
              <p className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider">
                Fulfillment &amp; Logistics
              </p>
              <p className="text-neutral-800">
                <span className="font-semibold">Delivery Zone:</span>{" "}
                {order.customer.zone === "inside_dhaka" ? "Inside Dhaka City" : "Outside Dhaka"}
              </p>
              <p className="text-neutral-800">
                <span className="font-semibold">Courier Partner:</span>{" "}
                {order.customer.zone === "inside_dhaka" ? "Dhaka Express" : "Steadfast / RedX"}
              </p>
              <p className="text-neutral-800">
                <span className="font-semibold">Estimated Time:</span>{" "}
                {order.customer.zone === "inside_dhaka"
                  ? DELIVERY_CONFIG.estimatedDhaka
                  : DELIVERY_CONFIG.estimatedOutsideDhaka}
              </p>
            </div>
          </div>

          <div className="py-3">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b-2 border-neutral-900 bg-neutral-100 text-black font-bold uppercase text-[9px] tracking-wider">
                  <th className="py-2 px-2 text-center w-8">#</th>
                  <th className="py-2 px-2">Product Description</th>
                  <th className="py-2 px-2 text-center">Size</th>
                  <th className="py-2 px-2 text-center">Color</th>
                  <th className="py-2 px-2 text-right">Unit Price</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {order.items.map((item, idx) => (
                  <tr key={item.id} className="text-neutral-800">
                    <td className="py-2 px-2 text-center text-neutral-500 font-mono text-[10px]">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2 font-medium text-black">{item.name}</td>
                    <td className="py-2 px-2 text-center font-semibold text-black">{item.size}</td>
                    <td className="py-2 px-2 text-center text-neutral-600">{item.color}</td>
                    <td className="py-2 px-2 text-right font-mono">{formatPrice(item.price)}</td>
                    <td className="py-2 px-2 text-center font-bold text-black">{item.quantity}</td>
                    <td className="py-2 px-2 text-right font-bold text-black font-mono">
                      {formatPrice(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-start pt-2 border-t-2 border-neutral-900 text-[11px]">
            <div className="w-7/12 pr-4 space-y-1.5 text-[10px] text-neutral-600">
              <p className="font-bold text-black uppercase tracking-wider text-[9px]">
                Customer Notice &amp; Exchange Policy:
              </p>
              <ul className="list-disc list-inside space-y-0.5 text-neutral-700 leading-snug">
                <li>Please inspect garment condition upon delivery.</li>
                <li>Size/fit exchange is valid within 7 days with intact tag.</li>
                <li>Care Helpline: <strong className="text-black">{BRAND.contact.phone}</strong></li>
              </ul>
            </div>

            <div className="w-5/12 space-y-1.5">
              <div className="bg-neutral-50 p-3 rounded border border-neutral-200 space-y-1">
                <div className="flex justify-between text-neutral-700">
                  <span>Subtotal:</span>
                  <span className="font-mono font-medium text-black">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Delivery Charge:</span>
                  <span className="font-mono font-medium text-black">
                    {order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-neutral-300 flex justify-between items-center text-xs">
                  <span className="font-extrabold text-black uppercase">Amount Due (COD):</span>
                  <span className="font-mono font-black text-base text-black">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SCREEN CONFIRMATION VIEW */}
      <div className="min-h-screen bg-[#fafafa] pb-20 pt-8 sm:pt-12 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-white rounded-xl p-8 sm:p-10 border border-gray-200 text-center space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto text-green-600">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b0305] text-white text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Order Confirmed</span>
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
                Thank You for Shopping with ARVYNO
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                Your order has been recorded. Our team will contact you shortly
                to confirm your delivery.
              </p>
            </div>

            <div className="inline-block px-6 py-3 rounded-md bg-neutral-50 border border-gray-200">
              <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                Order Reference Number
              </p>
              <p className="font-mono text-xl font-bold text-[#3b0305] mt-0.5">
                {orderId}
              </p>
            </div>

            {order && (() => {
              const siteOrigin =
                process.env.NEXT_PUBLIC_SITE_URL ||
                (typeof window !== "undefined" ? window.location.origin : BRAND.siteUrl);
              const whatsappUrl = generateWhatsAppOrderUrl(
                order,
                BRAND.contact.whatsapp,
                siteOrigin
              );

              const triggerBlobDownload = (blob: Blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `ARVYNO-Invoice-${order.id}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              };

              const handleDownloadPdf = () => {
                const blob = generateOrderInvoicePdfBlob(order);
                triggerBlobDownload(blob);
                setPdfNotice("Invoice PDF downloaded. You can attach it in your WhatsApp chat.");
              };

              const handleSendWhatsAppWithPdf = async () => {
                const pdfFile = generateOrderInvoicePdfFile(order);
                const text = formatOrderForWhatsApp(order, siteOrigin);

                if (
                  typeof navigator !== "undefined" &&
                  typeof navigator.share === "function" &&
                  typeof navigator.canShare === "function" &&
                  navigator.canShare({ files: [pdfFile] })
                ) {
                  try {
                    await navigator.share({
                      title: `ARVYNO Order #${order.id}`,
                      text,
                      files: [pdfFile],
                    });
                    return;
                  } catch (err) {
                    if (err instanceof Error && err.name === "AbortError") return;
                  }
                }

                // Desktop fallback: download PDF client-side + open WhatsApp with product links
                triggerBlobDownload(pdfFile);
                setPdfNotice(
                  `Downloaded ARVYNO-Invoice-${order.id}.pdf — drag & drop or attach it inside the opened WhatsApp chat.`
                );
                window.open(whatsappUrl, "_blank", "noopener,noreferrer");
              };

              return (
                <div className="pt-2 max-w-xl mx-auto">
                  <div className="p-5 rounded-lg bg-green-50 border border-green-200 space-y-3 text-center">
                    <p className="text-xs text-neutral-700 leading-relaxed">
                      Send your order details with product links directly to our official WhatsApp (
                      <span className="font-bold text-neutral-900">
                        {BRAND.contact.whatsappDisplay}
                      </span>
                      ) or attach the PDF invoice.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-5 py-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs uppercase tracking-wider rounded shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send to WhatsApp</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={handleSendWhatsAppWithPdf}
                        className="w-full sm:w-auto px-5 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Paperclip className="w-4 h-4" />
                        <span>WhatsApp + PDF Invoice</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="w-full sm:w-auto px-4 py-3 bg-white hover:bg-neutral-50 text-neutral-900 border border-neutral-300 font-bold text-xs uppercase tracking-wider rounded shadow-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>PDF</span>
                      </button>
                    </div>

                    {pdfNotice && (
                      <p className="text-[11px] font-medium text-green-800 pt-1">
                        {pdfNotice}
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {order ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-6 space-y-6">
                <div className="bg-white rounded-md p-6 border border-gray-200 space-y-4 shadow-xs">
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#3b0305]" />
                    <span>Delivery Information</span>
                  </h3>

                  <div className="space-y-1.5 text-xs text-neutral-700">
                    <p className="font-bold text-sm text-neutral-900">
                      {order.customer.fullName}
                    </p>
                    <p className="flex items-center gap-2 text-neutral-600">
                      <Phone className="w-3.5 h-3.5 text-[#3b0305]" />
                      {order.customer.phone}
                    </p>
                    {order.customer.email && <p>{order.customer.email}</p>}
                    <p className="text-neutral-600 pt-1">
                      {formatCustomerAddress(order.customer)}
                    </p>
                    {order.customer.deliveryNote && (
                      <p className="text-[11px] text-[#3b0305] italic pt-1">
                        Note: &quot;{order.customer.deliveryNote}&quot;
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                    <span className="text-neutral-500">Payment Method:</span>
                    <span className="text-[#3b0305] font-bold">
                      Cash on Delivery ({formatPrice(order.total)})
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-md p-6 border border-gray-200 space-y-4 shadow-xs">
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#3b0305]" />
                    <span>Estimated Delivery</span>
                  </h3>

                  <p className="text-xs text-neutral-600">
                    {order.customer.zone === "inside_dhaka"
                      ? `Estimated ${DELIVERY_CONFIG.estimatedDhaka} via Dhaka Express`
                      : `Estimated ${DELIVERY_CONFIG.estimatedOutsideDhaka} via RedX / SteadFast`}
                  </p>

                  <div className="space-y-2.5 pt-1 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-600" />
                      <span className="font-semibold text-neutral-900">
                        Order Confirmed (Cash on Delivery)
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#3b0305]" />
                      <span className="text-neutral-700">
                        Quality Inspection &amp; Packaging
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                      <span className="text-neutral-500">Dispatched to Courier</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-6">
                <div className="bg-white rounded-md p-6 border border-gray-200 space-y-4 shadow-xs">
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#3b0305]" />
                    <span>Ordered Items ({order.items.length})</span>
                  </h3>

                  <div className="divide-y divide-gray-100">
                    {order.items.map((item) => (
                      <div key={item.id} className="py-3 first:pt-0 flex gap-3">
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

                  <div className="pt-4 border-t border-gray-200 space-y-2 text-xs">
                    <div className="flex justify-between text-neutral-600">
                      <span>Subtotal</span>
                      <span className="text-neutral-900 font-semibold">
                        {formatPrice(order.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Delivery</span>
                      <span className="text-neutral-900 font-semibold">
                        {order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline font-bold text-sm">
                      <span className="text-neutral-900">Amount Due on Delivery</span>
                      <span className="text-lg text-[#3b0305]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-md p-6 border border-gray-200 text-center space-y-2 text-xs text-neutral-600">
              <p className="text-neutral-900 font-bold">
                Order {orderId} is registered in our system.
              </p>
              <p>
                Our concierge team has your details and will contact you via phone
                before dispatch.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/products"
              className="w-full sm:w-auto px-7 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-neutral-900 text-neutral-900 hover:text-white border border-neutral-900 text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
