"use client";

import React, { useState } from "react";
import { BRAND } from "@/lib/constants";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.phone) {
      setSubmitted(true);
      setForm({ name: "", phone: "", message: "" });
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Contact" }]} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mt-2">
            Customer Care &amp; Contact
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-xl">
            Whether you need sizing guidance, order tracking, or product details,
            our team is ready to assist you.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-md p-6 border border-gray-200 space-y-5 shadow-xs">
              <h3 className="text-lg font-bold text-neutral-900">
                Direct Inquiries
              </h3>

              <div className="space-y-4 text-xs text-neutral-600">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-neutral-900">Customer Hotline</p>
                    <a
                      href={`tel:${BRAND.contact.phoneRaw}`}
                      className="text-neutral-800 hover:text-[#3b0305] transition-colors font-semibold"
                    >
                      {BRAND.contact.phoneDisplay}
                    </a>
                    <p className="text-[11px] text-neutral-500">
                      Direct phone support during operating hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5 font-bold text-sm">
                    💬
                  </div>
                  <div>
                    <p className="font-bold text-neutral-900">WhatsApp Support</p>
                    <a
                      href={BRAND.contact.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-700 hover:underline font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>{BRAND.contact.whatsappDisplay}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-50 border border-green-200 text-green-700 font-bold">
                        Chat Now →
                      </span>
                    </a>
                    <p className="text-[11px] text-neutral-500">
                      Instant order assistance &amp; size exchange
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-neutral-900">Email Support</p>
                    <a
                      href={`mailto:${BRAND.contact.email}`}
                      className="text-neutral-800 hover:text-[#3b0305] transition-colors font-semibold"
                    >
                      {BRAND.contact.email}
                    </a>
                    <p className="text-[11px] text-neutral-500">
                      Response within 4 business hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-neutral-900">Store Address</p>
                    <p className="leading-relaxed">{BRAND.contact.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-neutral-900">Operating Hours</p>
                    <p>{BRAND.contact.supportHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div
              id="track"
              className="p-6 rounded-md bg-white border border-gray-200 space-y-2 text-xs text-neutral-600 shadow-xs scroll-mt-28"
            >
              <p className="text-neutral-900 font-bold">Track an Existing Order</p>
              <p>
                Have your Order Reference Number (e.g. ARV-XXXX) ready and message
                our WhatsApp hotline ({BRAND.contact.whatsappDisplay}) for
                real-time dispatch updates.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-md p-6 sm:p-8 border border-gray-200 space-y-5 shadow-xs">
              <h3 className="text-xl font-bold text-neutral-900">
                Send Us a Message
              </h3>

              {submitted ? (
                <div className="p-6 bg-green-50 border border-green-200 rounded-md text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto" />
                  <p className="text-base font-bold text-neutral-900">
                    Thank You for Your Message
                  </p>
                  <p className="text-xs text-neutral-600">
                    Our customer care representative will reach out to your phone
                    number shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1.5">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sultan Mahmud"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1.5">
                      Mobile Number / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1.5">
                      Message / Inquiry Details
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="How can we help you today?"
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className="w-full bg-white border border-gray-300 rounded px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-[#3b0305]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Send Inquiry</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
