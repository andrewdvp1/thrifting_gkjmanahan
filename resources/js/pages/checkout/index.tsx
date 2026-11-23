import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    MapPin,
    QrCode,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatRupiah } from '@/lib/format';
import { index as cartIndex } from '@/routes/cart';
import { store as checkoutStore } from '@/routes/checkout';
import type { Product, ShippingMethod, StoreInfo } from '@/types';

type ShippingOption = {
    value: ShippingMethod;
    label: string;
    short_label: string;
    cost: number;
};

type Props = {
    items: Product[];
    subtotal: number;
    shippingOptions: ShippingOption[];
    prefill: {
        recipient_name: string;
        recipient_whatsapp: string;
        shipping_address: string;
    };
};

export default function CheckoutIndex({
    items,
    subtotal,
    shippingOptions,
    prefill,
}: Props) {
    const { store } = usePage<{ store: StoreInfo }>().props;

    const { data, setData, post, processing, errors } = useForm<{
        recipient_name: string;
        recipient_whatsapp: string;
        shipping_address: string;
        shipping_method: ShippingMethod;
        save_address: boolean;
    }>({
        recipient_name: prefill.recipient_name,
        recipient_whatsapp: prefill.recipient_whatsapp,
        shipping_address: prefill.shipping_address,
        shipping_method: 'regular',
        save_address: true,
    });

    const selectedShipping =
        shippingOptions.find((opt) => opt.value === data.shipping_method) ??
        shippingOptions[0];
    const shippingCost = selectedShipping?.cost ?? 0;
    const totalAmount = subtotal + shippingCost;

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post(checkoutStore.url());
    }

    return (
        <>
            <Head title="Checkout & Pembayaran QRIS" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <Link
                        href={cartIndex()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#374151] hover:text-[#16A34A]"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Keranjang</span>
                    </Link>
                    <h1 className="mt-2 font-heading text-2xl font-extrabold text-[#111827] sm:text-3xl">
                        Checkout Pesanan
                    </h1>
                </div>

                {(errors as Record<string, string>).cart && (
                    <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-[#DC2626]">
                        {(errors as Record<string, string>).cart}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="grid gap-8 lg:grid-cols-12"
                >
                    <div className="space-y-6 lg:col-span-8">
                        {/* Step 01: Data Penerima */}
                        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <div className="mb-4 flex items-center gap-3 border-b border-[#E5E7EB] pb-3">
                                <span className="flex size-7 items-center justify-center rounded-md bg-[#111827] font-mono text-xs font-bold text-white">
                                    01
                                </span>
                                <h2 className="font-heading text-base font-bold text-[#111827]">
                                    Data Penerima
                                </h2>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="recipient_name">
                                        Nama Lengkap Penerima
                                    </Label>
                                    <Input
                                        id="recipient_name"
                                        value={data.recipient_name}
                                        onChange={(e) =>
                                            setData(
                                                'recipient_name',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        placeholder="Nama penerima paket"
                                    />
                                    <InputError
                                        message={errors.recipient_name}
                                    />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="recipient_whatsapp">
                                        Nomor WhatsApp Aktif
                                    </Label>
                                    <Input
                                        id="recipient_whatsapp"
                                        type="tel"
                                        value={data.recipient_whatsapp}
                                        onChange={(e) =>
                                            setData(
                                                'recipient_whatsapp',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        placeholder="081234567890"
                                    />
                                    <InputError
                                        message={errors.recipient_whatsapp}
                                    />
                                </div>

                                <div className="grid gap-1.5 sm:col-span-2">
                                    <Label htmlFor="shipping_address">
                                        Alamat Lengkap Pengiriman
                                    </Label>
                                    <textarea
                                        id="shipping_address"
                                        rows={3}
                                        value={data.shipping_address}
                                        onChange={(e) =>
                                            setData(
                                                'shipping_address',
                                                e.target.value,
                                            )
                                        }
                                        required={
                                            data.shipping_method !== 'pickup'
                                        }
                                        placeholder={
                                            data.shipping_method === 'pickup'
                                                ? `Ambil langsung di ${store.location}`
                                                : 'Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan, Kota, Kode Pos'
                                        }
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    />
                                    <InputError
                                        message={errors.shipping_address}
                                    />
                                </div>

                                {data.shipping_method !== 'pickup' && (
                                    <label className="flex cursor-pointer items-center gap-2 text-xs text-[#374151] sm:col-span-2">
                                        <input
                                            type="checkbox"
                                            checked={data.save_address}
                                            onChange={(e) =>
                                                setData(
                                                    'save_address',
                                                    e.target.checked,
                                                )
                                            }
                                            className="size-4 rounded border-[#E5E7EB] accent-[#16A34A]"
                                        />
                                        <span>
                                            Simpan sebagai alamat utama di Buku
                                            Alamat akun
                                        </span>
                                    </label>
                                )}
                            </div>
                        </section>

                        {/* Step 02: Metode Pengiriman */}
                        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <div className="mb-4 flex items-center gap-3 border-b border-[#E5E7EB] pb-3">
                                <span className="flex size-7 items-center justify-center rounded-md bg-[#111827] font-mono text-xs font-bold text-white">
                                    02
                                </span>
                                <h2 className="font-heading text-base font-bold text-[#111827]">
                                    Metode Pengiriman
                                </h2>
                            </div>

                            <div className="space-y-3">
                                {shippingOptions.map((option) => {
                                    const selected =
                                        data.shipping_method === option.value;
                                    return (
                                        <label
                                            key={option.value}
                                            className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition ${
                                                selected
                                                    ? 'border-[#16A34A] bg-[#DCFCE7]/35 ring-1 ring-[#16A34A]'
                                                    : 'border-[#E5E7EB] bg-white hover:border-[#111827]'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="radio"
                                                    name="shipping_method"
                                                    value={option.value}
                                                    checked={selected}
                                                    onChange={() =>
                                                        setData(
                                                            'shipping_method',
                                                            option.value,
                                                        )
                                                    }
                                                    className="mt-1 size-4 accent-[#16A34A]"
                                                />
                                                <div>
                                                    <p className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                                                        {option.value ===
                                                        'pickup' ? (
                                                            <MapPin className="size-4 text-[#16A34A]" />
                                                        ) : (
                                                            <Truck className="size-4 text-[#16A34A]" />
                                                        )}
                                                        <span>
                                                            {option.label}
                                                        </span>
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-[#374151]">
                                                        {option.value ===
                                                            'regular' &&
                                                            'Estimasi 2–4 hari kerja dengan nomor resi resmi.'}
                                                        {option.value ===
                                                            'instant' &&
                                                            'Pengiriman hari yang sama khusus area Manahan & Solo.'}
                                                        {option.value ===
                                                            'pickup' &&
                                                            `Ambil langsung di toko offline: ${store.short_location}.`}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="shrink-0 font-mono text-sm font-bold text-[#16A34A]">
                                                {option.cost === 0
                                                    ? 'Rp 0'
                                                    : formatRupiah(option.cost)}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                            <InputError message={errors.shipping_method} />
                        </section>

                        {/* Step 03: Metode Pembayaran */}
                        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <div className="mb-4 flex items-center gap-3 border-b border-[#E5E7EB] pb-3">
                                <span className="flex size-7 items-center justify-center rounded-md bg-[#111827] font-mono text-xs font-bold text-white">
                                    03
                                </span>
                                <h2 className="font-heading text-base font-bold text-[#111827]">
                                    Metode Pembayaran
                                </h2>
                            </div>

                            <div className="flex items-start justify-between gap-4 rounded-xl border border-[#16A34A] bg-[#DCFCE7]/40 p-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#16A34A] text-white">
                                        <QrCode className="size-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-heading text-sm font-bold text-[#111827]">
                                                QRIS Resmi USDA Manahan
                                            </p>
                                            <span className="rounded-full bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                                Aktif
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs leading-relaxed text-[#374151]">
                                            Scan QRIS menggunakan GoPay, OVO,
                                            DANA, ShopeePay, atau Mobile Banking
                                            (BCA, BRI, Mandiri, BNI). Pembayaran
                                            diverifikasi manual oleh Admin USDA
                                            Manahan.
                                        </p>
                                    </div>
                                </div>
                                <CheckCircle2 className="size-5 shrink-0 text-[#16A34A]" />
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Order Summary */}
                    <aside className="lg:col-span-4">
                        <div className="sticky top-24 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <h2 className="font-heading text-lg font-bold text-[#111827]">
                                Ringkasan Pesanan ({items.length} Item)
                            </h2>

                            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto border-b border-[#E5E7EB] pb-4">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3"
                                    >
                                        <img
                                            src={item.image_front_url}
                                            alt={item.name}
                                            className="size-12 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold text-[#111827]">
                                                {item.name}
                                            </p>
                                            <p className="font-mono text-[11px] text-gray-500">
                                                {item.sku} · {item.size_label}
                                            </p>
                                        </div>
                                        <span className="shrink-0 font-mono text-xs font-bold text-[#111827]">
                                            {formatRupiah(item.price)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 space-y-2.5 border-b border-[#E5E7EB] pb-4 text-sm">
                                <div className="flex justify-between text-[#374151]">
                                    <span>Subtotal Item</span>
                                    <span className="font-mono font-semibold text-[#111827]">
                                        {formatRupiah(subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-[#374151]">
                                    <span>
                                        Ongkir ({selectedShipping?.short_label})
                                    </span>
                                    <span className="font-mono font-semibold text-[#111827]">
                                        {formatRupiah(shippingCost)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between">
                                <span className="font-heading text-sm font-bold text-[#111827]">
                                    Total Pembayaran
                                </span>
                                <span className="font-heading text-xl font-extrabold text-[#16A34A]">
                                    {formatRupiah(totalAmount)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 font-heading text-sm font-bold text-white transition hover:bg-[#14532D] disabled:opacity-60"
                            >
                                {processing && <Spinner />}
                                <span>Bayar &amp; Checkout Sekarang</span>
                            </button>

                            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#374151]">
                                <ShieldCheck className="size-3.5 text-[#16A34A]" />
                                <span>
                                    Stok dikunci otomatis saat pesanan dibuat.
                                </span>
                            </p>
                        </div>
                    </aside>
                </form>
            </div>
        </>
    );
}
