"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { portfolioData } from "../data";

function buildContactHref(message: string) {
  const wa = portfolioData.contact.whatsapp;
  const isConfigured = /^\d{10,15}$/.test(wa);
  if (isConfigured) {
    return `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
  }
  return `mailto:${portfolioData.contact.email}?subject=${encodeURIComponent(
    "Konsultasi Pembuatan Website / Aplikasi"
  )}&body=${encodeURIComponent(message)}`;
}

const DEMO_MENU = [
  { id: 1, name: "Kopi Susu Gula Aren", price: 22000, tag: "Best Seller" },
  { id: 2, name: "Matcha Oat Latte", price: 28000, tag: "Signature" },
  { id: 3, name: "Butter Croissant", price: 24000, tag: "Fresh" },
  { id: 4, name: "Rice Bowl Chicken Sambal Matah", price: 32000, tag: "Main" },
];

const DEMO_SERVICES = [
  { id: "konsul", name: "Konsultasi & Pemeriksaan Umum", duration: "30 menit", price: "Rp 75.000" },
  { id: "scaling", name: "Scaling & Pembersihan Karang Gigi", duration: "45 menit", price: "Rp 250.000" },
  { id: "servis", name: "Home Service / Kunjungan Lokasi", duration: "60 menit", price: "Rp 150.000" },
];

const DEMO_SLOTS = ["09:00", "10:30", "13:00", "15:00", "17:00", "19:30"];

type DocSampleKey = "valid" | "mismatch" | "incomplete";

const DOC_SAMPLES: Record<
  DocSampleKey,
  {
    label: string;
    applicant: string;
    nik: string;
    invoiceAmount: number;
    transferAmount: number;
    files: { name: string; uploaded: boolean; formatOk: boolean }[];
  }
> = {
  valid: {
    label: "Berkas Lengkap & Valid",
    applicant: "CV Maju Bersama Jogja",
    nik: "3404120508980003",
    invoiceAmount: 4500000,
    transferAmount: 4500000,
    files: [
      { name: "KTP_PenanggungJawab.pdf", uploaded: true, formatOk: true },
      { name: "NPWP_Usaha.pdf", uploaded: true, formatOk: true },
      { name: "Bukti_Transfer_BCA.jpg", uploaded: true, formatOk: true },
    ],
  },
  mismatch: {
    label: "Nominal Tidak Cocok",
    applicant: "UD Sinar Klaten",
    nik: "3310152204950001",
    invoiceAmount: 3250000,
    transferAmount: 3000000,
    files: [
      { name: "KTP_PenanggungJawab.pdf", uploaded: true, formatOk: true },
      { name: "NPWP_Usaha.pdf", uploaded: true, formatOk: true },
      { name: "Bukti_Transfer_Mandiri.jpg", uploaded: true, formatOk: true },
    ],
  },
  incomplete: {
    label: "Format NIK / Dokumen Kurang",
    applicant: "Klinik Sehat Magelang",
    nik: "330801234",
    invoiceAmount: 1800000,
    transferAmount: 1800000,
    files: [
      { name: "KTP_PenanggungJawab.pdf", uploaded: true, formatOk: true },
      { name: "NPWP_Usaha.pdf", uploaded: false, formatOk: false },
      { name: "Bukti_Transfer.exe", uploaded: true, formatOk: false },
    ],
  },
};

const formatRp = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function ServicesPage() {
  const [activeDemo, setActiveDemo] = useState<"umkm" | "booking" | "automation">("umkm");

  // Demo 1 state: UMKM Order WA
  const [cart, setCart] = useState<Record<number, number>>({ 1: 2, 3: 1 });
  const [buyerName, setBuyerName] = useState("Budi (Meja 4 / Jl. Kaliurang)");

  // Demo 2 state: Booking
  const [selectedService, setSelectedService] = useState(DEMO_SERVICES[0].id);
  const [bookingDate, setBookingDate] = useState("2026-12-20");
  const [bookingSlot, setBookingSlot] = useState("13:00");
  const [bookingCustomer, setBookingCustomer] = useState("Siti Rahmawati");
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Demo 3 state: Document Verification & Validation Automation
  const [docSample, setDocSample] = useState<DocSampleKey>("valid");
  const [validatedOnce, setValidatedOnce] = useState(true);

  const cartSummary = useMemo(() => {
    const items = DEMO_MENU.filter((m) => (cart[m.id] || 0) > 0).map((m) => ({
      ...m,
      qty: cart[m.id] || 0,
      subtotal: (cart[m.id] || 0) * m.price,
    }));
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    return { items, total };
  }, [cart]);

  const updateQty = (id: number, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const docValidationResult = useMemo(() => {
    const data = DOC_SAMPLES[docSample];
    const nikValid = /^\d{16}$/.test(data.nik);
    const allUploaded = data.files.every((f) => f.uploaded);
    const allFormatOk = data.files.every((f) => f.formatOk);
    const amountMatch = data.invoiceAmount === data.transferAmount;

    const checks = [
      {
        label: "Validasi Panjang & Format NIK (16 digit)",
        passed: nikValid,
        detail: nikValid ? `NIK ${data.nik} valid` : `NIK "${data.nik}" hanya ${data.nik.length} digit`,
      },
      {
        label: "Kelengkapan Berkas Wajib (3 dokumen)",
        passed: allUploaded,
        detail: allUploaded
          ? "Seluruh berkas wajib telah diunggah"
          : `Berkas belum lengkap: ${data.files
              .filter((f) => !f.uploaded)
              .map((f) => f.name)
              .join(", ")}`,
      },
      {
        label: "Validasi Ekstensi & Keamanan File (PDF/JPG/PNG)",
        passed: allFormatOk,
        detail: allFormatOk
          ? "Semua ekstensi file aman & sesuai aturan"
          : `Format ditolak: ${data.files
              .filter((f) => !f.formatOk)
              .map((f) => f.name)
              .join(", ")}`,
      },
      {
        label: "Rekonsiliasi Nominal Invoice vs Bukti Transfer",
        passed: amountMatch,
        detail: amountMatch
          ? `Cocok (${formatRp(data.invoiceAmount)})`
          : `Selisih ${formatRp(Math.abs(data.invoiceAmount - data.transferAmount))} (Tagihan ${formatRp(
              data.invoiceAmount
            )} vs Transfer ${formatRp(data.transferAmount)})`,
      },
    ];

    const passedAll = checks.every((c) => c.passed);
    return { data, checks, passedAll };
  }, [docSample]);

  const activeBookingService =
    DEMO_SERVICES.find((s) => s.id === selectedService) || DEMO_SERVICES[0];

  const isWaConfigured = /^\d{10,15}$/.test(portfolioData.contact.whatsapp);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white pt-32 pb-24 font-sans">
      {/* HERO */}
      <section className="max-w-[1280px] mx-auto px-6 mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold tracking-wider uppercase mb-6">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          Open Project Freelance • {portfolioData.contact.area}
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.05] mb-6">
              Jasa Pembuatan Website, Aplikasi Mobile &amp;{" "}
              <span className="text-red-500">Automasi Bisnis</span>.
            </h1>
            <p className="text-zinc-400 text-base md:text-lg leading-relaxed max-w-2xl">
              Bantu bisnis Anda tampil lebih profesional, mudah ditemukan di Google,
              hingga memangkas pekerjaan admin manual lewat sistem verifikasi &amp;
              validasi otomatis. Harga transparan mulai ratusan ribu—bisa konsultasi
              dulu tanpa biaya.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <a
              href={buildContactHref(
                "Halo Rizky, saya ingin konsultasi pembuatan website / aplikasi untuk bisnis saya."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-center transition-all hover:scale-[1.02] shadow-lg shadow-red-900/30"
            >
              {isWaConfigured ? "Konsultasi Gratis via WhatsApp →" : "Konsultasi Gratis via Email →"}
            </a>
            <a
              href="#demo"
              className="w-full py-3.5 px-6 rounded-full bg-[#141414] border border-white/10 hover:border-white/30 text-zinc-200 font-semibold text-center transition-colors"
            >
              Coba Demo Interaktif ↓
            </a>
          </div>
        </div>
      </section>

      {/* PRICING TIERS */}
      <section id="paket" className="max-w-[1280px] mx-auto px-6 mb-24">
        <div className="mb-10">
          <p className="text-xs font-bold tracking-[0.2em] text-zinc-500 uppercase mb-2">
            Transparan &amp; Fleksibel
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Pilihan Paket Pengerjaan
          </h2>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {portfolioData.services.map((service, idx) => (
            <div
              key={service.name}
              className={`rounded-3xl p-8 flex flex-col justify-between border transition-all ${
                idx === 1
                  ? "bg-gradient-to-b from-red-950/30 to-[#111] border-red-500/40 shadow-2xl shadow-red-950/20"
                  : "bg-[#111] border-white/10 hover:border-white/20"
              }`}
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/5 text-red-400 border border-white/10 mb-5">
                  {service.badge}
                </span>
                <h3 className="text-2xl font-bold mb-2">{service.name}</h3>
                <p className="text-3xl font-black text-white mb-1">{service.price}</p>
                <p className="text-xs text-zinc-400 mb-5">{service.turnaround}</p>
                <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                  {service.description}
                </p>

                <ul className="space-y-3 mb-8">
                  {service.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-300">
                      <span className="text-red-500 font-bold mt-0.5">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={buildContactHref(service.ctaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-3.5 px-5 rounded-full text-sm font-bold text-center transition-all ${
                  idx === 1
                    ? "bg-white text-black hover:bg-zinc-200"
                    : "bg-white/10 text-white hover:bg-white hover:text-black"
                }`}
              >
                Diskusikan Paket Ini →
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE LIVE DEMOS */}
      <section id="demo" className="max-w-[1280px] mx-auto px-6 mb-24">
        <div className="border-t border-white/10 pt-16 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-red-500 uppercase mb-2">
              Live Interactive Preview
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
              Coba Langsung Contoh Sistemnya
            </h2>
            <p className="text-zinc-400 text-sm md:text-base max-w-2xl">
              Calon klien tidak perlu membayangkan—silakan klik dan simulasikan sendiri
              contoh fitur yang bisa langsung saya bangun untuk bisnis Anda.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "umkm", label: "1. Web Kafe / Order WA" },
              { id: "booking", label: "2. Booking Klinik / Jasa" },
              { id: "automation", label: "3. Automasi Validasi Dokumen" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveDemo(tab.id as "umkm" | "booking" | "automation")}
                className={`px-4 py-2.5 rounded-full text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  activeDemo === tab.id
                    ? "bg-red-600 text-white shadow-lg shadow-red-900/30"
                    : "bg-[#141414] text-zinc-400 border border-white/10 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-10">
          {activeDemo === "umkm" && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-red-400 font-bold">
                      Demo Web UMKM &amp; Kuliner
                    </span>
                    <h3 className="text-2xl font-bold">Kopi Merapi Jogja — Order Online</h3>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Buka • 08:00–22:00
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {DEMO_MENU.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-[#181818] border border-white/5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                            {item.tag}
                          </span>
                          <h4 className="font-bold text-base mt-2">{item.name}</h4>
                          <p className="text-sm text-red-400 font-semibold mt-0.5">
                            {formatRp(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-zinc-400">Jumlah:</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQty(item.id, -1)}
                              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-sm font-bold">{qty}</span>
                            <button
                              onClick={() => updateQty(item.id, 1)}
                              className="w-8 h-8 rounded-full bg-red-600 hover:bg-red-500 font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0b0b0b] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-lg mb-4">Preview Pesanan ke WhatsApp Admin</h4>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    Nama Pemesan / Meja / Alamat
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161616] border border-white/10 text-sm text-white mb-4 focus:outline-none focus:border-red-500"
                  />

                  <div className="rounded-xl bg-[#141c17] border border-emerald-500/20 p-4 text-xs text-emerald-100 font-mono whitespace-pre-line leading-relaxed mb-4">
                    {`Halo Admin, saya mau pesan:\n${
                      cartSummary.items.length > 0
                        ? cartSummary.items
                            .map((i) => `- ${i.name} x${i.qty} (${formatRp(i.subtotal)})`)
                            .join("\n")
                        : "- (Pilih minimal 1 menu)"
                    }\n\nTotal: ${formatRp(cartSummary.total)}\nAtas nama: ${buyerName || "-"}`}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-base font-bold mb-4">
                    <span className="text-zinc-400">Total Estimasi</span>
                    <span className="text-xl text-white">{formatRp(cartSummary.total)}</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    * Di versi produksi bisnis Anda, tombol order langsung membuka WhatsApp admin
                    dengan format rapi—pelanggan tidak perlu mengetik manual.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeDemo === "booking" && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs uppercase tracking-widest text-red-400 font-bold">
                    Demo Web Reservasi Klinik / Bengkel / Jasa
                  </span>
                  <h3 className="text-2xl font-bold mt-1">
                    Booking Jadwal Online Tanpa Antre
                  </h3>
                </div>

                <div>
                  <p className="text-xs text-zinc-400 uppercase tracking-wider mb-2">
                    1. Pilih Layanan
                  </p>
                  <div className="grid gap-3">
                    {DEMO_SERVICES.map((srv) => (
                      <button
                        key={srv.id}
                        onClick={() => {
                          setSelectedService(srv.id);
                          setBookingSubmitted(false);
                        }}
                        className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all cursor-pointer ${
                          selectedService === srv.id
                            ? "bg-red-500/10 border-red-500/60"
                            : "bg-[#181818] border-white/5 hover:border-white/20"
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm md:text-base">{srv.name}</p>
                          <p className="text-xs text-zinc-400">Durasi: {srv.duration}</p>
                        </div>
                        <span className="text-sm font-bold text-red-400">{srv.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 uppercase tracking-wider mb-2">
                      2. Pilih Tanggal
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        setBookingSubmitted(false);
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-[#181818] border border-white/10 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 uppercase tracking-wider mb-2">
                      3. Nama Pelanggan
                    </label>
                    <input
                      type="text"
                      value={bookingCustomer}
                      onChange={(e) => {
                        setBookingCustomer(e.target.value);
                        setBookingSubmitted(false);
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-[#181818] border border-white/10 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-zinc-400 uppercase tracking-wider mb-2">
                    4. Pilih Jam Tersedia
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {DEMO_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        onClick={() => {
                          setBookingSlot(slot);
                          setBookingSubmitted(false);
                        }}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                          bookingSlot === slot
                            ? "bg-white text-black"
                            : "bg-[#181818] text-zinc-300 border border-white/10 hover:border-white/30"
                        }`}
                      >
                        {slot} WIB
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0b0b0b] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-lg mb-4">Ringkasan Reservasi</h4>
                  <div className="space-y-3 text-sm border-y border-white/10 py-4 mb-5">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Layanan</span>
                      <span className="font-semibold text-right">{activeBookingService.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Jadwal</span>
                      <span className="font-semibold">
                        {bookingDate} • {bookingSlot} WIB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Nama</span>
                      <span className="font-semibold">{bookingCustomer || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Estimasi Biaya</span>
                      <span className="font-bold text-red-400">{activeBookingService.price}</span>
                    </div>
                  </div>

                  {bookingSubmitted && (
                    <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs leading-relaxed mb-4">
                      <strong>✓ Simulasi Berhasil!</strong> Nomor antrean <strong>#BK-204</strong>{" "}
                      otomatis tercatat di dashboard admin &amp; terkirim ke WhatsApp pelanggan.
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setBookingSubmitted(true)}
                  className="w-full py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm cursor-pointer transition-colors"
                >
                  Simulasikan Konfirmasi Booking
                </button>
              </div>
            </div>
          )}

          {activeDemo === "automation" && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span className="text-xs uppercase tracking-widest text-red-400 font-bold">
                    Spesialisasi Operasional Perusahaan
                  </span>
                  <h3 className="text-2xl font-bold mt-1">
                    Automasi Verifikasi Dokumen &amp; Validasi Data
                  </h3>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                    Daripada admin mengecek kelengkapan berkas, format NIK, dan kecocokan
                    nominal transfer satu per satu secara manual, sistem langsung memvalidasi
                    otomatis dalam hitungan milidetik.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs text-zinc-400 uppercase tracking-wider">
                    Pilih Skenario Pengujian:
                  </p>
                  {(Object.keys(DOC_SAMPLES) as DocSampleKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => {
                        setDocSample(key);
                        setValidatedOnce(true);
                      }}
                      className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        docSample === key
                          ? "bg-red-500/10 border-red-500/60"
                          : "bg-[#181818] border-white/5 hover:border-white/20"
                      }`}
                    >
                      <p className="font-bold text-sm">{DOC_SAMPLES[key].label}</p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Pengaju: {DOC_SAMPLES[key].applicant}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#0b0b0b] border border-white/10 rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 mb-5">
                  <div>
                    <p className="text-xs text-zinc-500 uppercase tracking-wider">
                      Hasil Rule-Engine Otomatis
                    </p>
                    <h4 className="font-bold text-lg">{docValidationResult.data.applicant}</h4>
                  </div>
                  {validatedOnce && (
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                        docValidationResult.passedAll
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {docValidationResult.passedAll
                        ? "AUTO-APPROVED • SIAP PROSES"
                        : "PERLU REVISI • DITAHAN OTOMATIS"}
                    </span>
                  )}
                </div>

                <div className="space-y-3 mb-6">
                  {docValidationResult.checks.map((check) => (
                    <div
                      key={check.label}
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        check.passed
                          ? "bg-emerald-950/20 border-emerald-500/20"
                          : "bg-red-950/25 border-red-500/30"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                          check.passed
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {check.passed ? "✓" : "!"}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{check.label}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">{check.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-zinc-400 flex flex-wrap justify-between gap-2 pt-3 border-t border-white/10">
                  <span>Waktu cek manual rata-rata: 5–10 menit/berkas</span>
                  <span className="text-emerald-400 font-semibold">
                    Dengan sistem otomatis: &lt; 0,2 detik
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* WORKFLOW & CTA */}
      <section className="max-w-[1280px] mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-4 mb-16">
          {[
            { step: "01", title: "Diskusi Singkat", desc: "Ceritakan bisnis & budget Anda via WA/Email (gratis)." },
            { step: "02", title: "Preview Cepat", desc: "Saya buatkan rancangan awal agar Anda langsung melihat gambaran nyatanya." },
            { step: "03", title: "Revisi & Uji Coba", desc: "Sesuaikan warna, teks, atau alur fitur sampai benar-benar pas." },
            { step: "04", title: "Online & Serah Terima", desc: "Website/aplikasi online siap dipakai, lengkap dengan panduan." },
          ].map((item) => (
            <div key={item.step} className="p-6 rounded-2xl bg-[#111] border border-white/5">
              <span className="text-2xl font-light text-red-500 block mb-3">{item.step}</span>
              <h3 className="font-bold text-base mb-2">{item.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-red-950/50 via-[#141414] to-[#111] border border-red-500/20 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Punya ide website, aplikasi, atau butuh rapikan alur kerja bisnis?
            </h2>
            <p className="text-zinc-400 text-sm md:text-base max-w-xl">
              Bisa ketemu langsung area Yogyakarta, Klaten, Magelang atau diskusi online.
              Konsultasi dulu gratis, harga menyesuaikan kebutuhan.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={buildContactHref(
                "Halo Rizky, saya mau konsultasi pembuatan website / aplikasi. Bisa dibantu?"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Hubungi Sekarang →
            </a>
            <Link
              href="/"
              className="px-6 py-3.5 rounded-full border border-white/20 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Lihat Portofolio Utama
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
