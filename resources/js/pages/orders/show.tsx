import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    Copy,
    Download,
    MessageCircle,
    Package,
    Truck,
    Upload,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTimeId, formatRupiah, orderStatusMeta } from '@/lib/format';
import { index as accountIndex } from '@/routes/account';
import { uploadProof } from '@/routes/orders';
import { show as productShow } from '@/routes/products';
import type { Order, StoreInfo } from '@/types';

type Props = {
    order: Order;
};

export default function OrderShow({ order }: Props) {
    const { store } = usePage<{ store: StoreInfo }>().props;
    const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
        if (!order.expires_at) return 0;
        const diff = Math.floor(
            (new Date(order.expires_at).getTime() - Date.now()) / 1000,
        );
        return Math.max(0, diff);
    });

    const { data, setData, post, processing, errors, reset } = useForm<{
        payment_proof: File | null;
    }>({
        payment_proof: null,
    });

    useEffect(() => {
        if (order.order_status !== 'menunggu_pembayaran' || !order.expires_at) {
            return;
        }

        const interval = setInterval(() => {
            const diff = Math.floor(
                (new Date(order.expires_at!).getTime() - Date.now()) / 1000,
            );
            setRemainingSeconds(Math.max(0, diff));
        }, 1000);

        return () => clearInterval(interval);
    }, [order.expires_at, order.order_status]);

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const statusMeta = orderStatusMeta(order.order_status);

    function copyText(value: string, label: string) {
        void navigator.clipboard?.writeText(value);
        toast.success(`${label} berhasil disalin.`);
    }

    function handleUploadProof(e: FormEvent) {
        e.preventDefault();
        post(uploadProof.url(order.order_code), {
            forceFormData: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <>
            <Head title={`Pesanan ${order.order_code}`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={accountIndex()}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#374151] hover:text-[#16A34A]"
                        >
                            <ArrowLeft className="size-4" />
                            <span>Kembali ke Pesanan Kamu</span>
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                            <h1 className="font-heading text-2xl font-extrabold text-[#111827]">
                                Invoice{' '}
                                <span className="font-mono">
                                    {order.order_code}
                                </span>
                            </h1>
                            <span
                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                            >
                                {statusMeta.label}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-[#374151]">
                            Dibuat pada {formatDateTimeId(order.created_at)}
                        </p>
                    </div>
                </div>

                {/* QRIS Payment Instructions Section when Waiting for Payment */}
                {order.order_status === 'menunggu_pembayaran' && (
                    <div className="mb-8 grid gap-6 lg:grid-cols-12">
                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 lg:col-span-7">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                                <div>
                                    <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                                        Instruksi Pembayaran QRIS
                                    </p>
                                    <h2 className="mt-0.5 font-heading text-lg font-extrabold text-[#111827]">
                                        Scan QRIS {store.qris_merchant_name}
                                    </h2>
                                </div>
                                <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 font-mono text-xs font-bold text-amber-900">
                                    <Clock className="size-4 text-amber-600" />
                                    <span>
                                        {remainingSeconds > 0
                                            ? `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
                                            : 'Batas waktu habis'}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-5 grid items-center gap-6 sm:grid-cols-2">
                                <div className="flex flex-col items-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                                    <img
                                        src={store.qris_image}
                                        alt="QRIS USDA Manahan"
                                        className="w-56 rounded-lg border border-[#E5E7EB] bg-white object-contain"
                                    />
                                    <a
                                        href={store.qris_image}
                                        download={`QRIS-${order.order_code}.png`}
                                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-bold text-[#111827] transition hover:border-[#16A34A] hover:text-[#16A34A]"
                                    >
                                        <Download className="size-3.5" />
                                        <span>Simpan QR</span>
                                    </a>
                                </div>

                                <div className="space-y-4">
                                    <div className="rounded-xl border border-[#16A34A]/30 bg-[#DCFCE7]/50 p-4">
                                        <span className="text-xs font-semibold text-[#14532D]">
                                            Total Nominal Pembayaran
                                        </span>
                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <span className="font-heading text-2xl font-extrabold text-[#16A34A]">
                                                {formatRupiah(
                                                    order.total_amount,
                                                )}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyText(
                                                        String(
                                                            order.total_amount,
                                                        ),
                                                        'Nominal pembayaran',
                                                    )
                                                }
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#16A34A]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
                                            >
                                                <Copy className="size-3" />
                                                <span>Salin</span>
                                            </button>
                                        </div>
                                        <p className="mt-1 font-mono text-[11px] text-[#14532D]">
                                            NMID: {store.qris_nmid}
                                        </p>
                                    </div>

                                    <ol className="space-y-2 text-xs leading-relaxed text-[#374151]">
                                        <li className="flex gap-2">
                                            <span className="font-mono font-bold text-[#16A34A]">
                                                1.
                                            </span>
                                            <span>
                                                Buka aplikasi e-wallet atau
                                                mobile banking pilihan Anda dan
                                                pilih menu Scan QRIS.
                                            </span>
                                        </li>
                                        <li className="flex gap-2">
                                            <span className="font-mono font-bold text-[#16A34A]">
                                                2.
                                            </span>
                                            <span>
                                                Scan kode QR atau unggah gambar
                                                dari galeri setelah klik{' '}
                                                <strong>Simpan QR</strong>.
                                                Pastikan nominal tepat{' '}
                                                <strong>
                                                    {formatRupiah(
                                                        order.total_amount,
                                                    )}
                                                </strong>
                                                .
                                            </span>
                                        </li>
                                        <li className="flex gap-2">
                                            <span className="font-mono font-bold text-[#16A34A]">
                                                3.
                                            </span>
                                            <span>
                                                Unggah screenshot bukti transfer
                                                di samping atau konfirmasi via
                                                WhatsApp agar Admin segera
                                                memverifikasi.
                                            </span>
                                        </li>
                                    </ol>
                                </div>
                            </div>
                        </div>

                        {/* Upload Proof & WA Confirm */}
                        <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
                            <h2 className="font-heading text-base font-bold text-[#111827]">
                                Konfirmasi Pembayaran
                            </h2>

                            {order.payment_proof_url && (
                                <div className="rounded-xl border border-[#16A34A]/30 bg-[#DCFCE7]/40 p-3">
                                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
                                        <CheckCircle2 className="size-4 text-[#16A34A]" />
                                        <span>
                                            Bukti pembayaran sudah diunggah
                                        </span>
                                    </p>
                                    <img
                                        src={order.payment_proof_url}
                                        alt="Bukti pembayaran"
                                        className="mt-2 max-h-44 w-full rounded-lg border border-[#E5E7EB] bg-white object-contain"
                                    />
                                </div>
                            )}

                            <form
                                onSubmit={handleUploadProof}
                                className="space-y-3"
                            >
                                <label className="block text-xs font-semibold text-[#111827]">
                                    {order.payment_proof_url
                                        ? 'Ganti Bukti Pembayaran (JPG/PNG/WEBP)'
                                        : 'Upload Bukti Pembayaran (JPG/PNG/WEBP)'}
                                </label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setData(
                                            'payment_proof',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="block w-full cursor-pointer rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs text-[#374151] file:mr-3 file:rounded-md file:border-0 file:bg-[#111827] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                />
                                <InputError message={errors.payment_proof} />

                                <button
                                    type="submit"
                                    disabled={processing || !data.payment_proof}
                                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? (
                                        <Spinner />
                                    ) : (
                                        <Upload className="size-4" />
                                    )}
                                    <span>Kirim Bukti Pembayaran</span>
                                </button>
                            </form>

                            <div className="border-t border-[#E5E7EB] pt-4">
                                <a
                                    href={order.whatsapp_confirm_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#111827] bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black"
                                >
                                    <MessageCircle className="size-4 text-[#16A34A]" />
                                    <span>Konfirmasi ke WhatsApp Admin</span>
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* Order Progress / Tracking Banner for Paid Orders */}
                {order.order_status !== 'menunggu_pembayaran' && (
                    <div className="mb-6 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <div className="flex size-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                                    {order.order_status ===
                                    'dalam_pengiriman' ? (
                                        <Truck className="size-5" />
                                    ) : (
                                        <Package className="size-5" />
                                    )}
                                </div>
                                <div>
                                    <h2 className="font-heading text-base font-bold text-[#111827]">
                                        Status: {statusMeta.label}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-[#374151]">
                                        {order.order_status ===
                                            'sedang_dikemas' &&
                                            'Pembayaran QRIS Anda telah disetujui admin. Pesanan sedang disiapkan.'}
                                        {order.order_status ===
                                            'dalam_pengiriman' &&
                                            'Paket telah diserahkan ke kurir / siap diambil.'}
                                        {order.order_status === 'selesai' &&
                                            'Pesanan selesai. Terima kasih telah berbelanja di USDA Manahan!'}
                                        {order.order_status === 'dibatalkan' &&
                                            'Pesanan ini dibatalkan dan stok produk telah dikembalikan.'}
                                    </p>
                                </div>
                            </div>

                            {order.tracking_number && (
                                <div className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5">
                                    <div>
                                        <p className="text-[11px] font-medium text-[#374151]">
                                            Nomor Resi Pengiriman
                                        </p>
                                        <p className="font-mono text-sm font-bold text-[#111827]">
                                            {order.tracking_number}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyText(
                                                order.tracking_number!,
                                                'Nomor resi',
                                            )
                                        }
                                        className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white p-2 text-xs hover:border-[#16A34A]"
                                    >
                                        <Copy className="size-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Order Details & Items */}
                <div className="grid gap-6 md:grid-cols-12">
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 md:col-span-7">
                        <h2 className="mb-4 font-heading text-base font-bold text-[#111827]">
                            Item Pesanan
                        </h2>
                        <div className="space-y-3">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] p-3"
                                >
                                    <div className="flex items-center gap-3">
                                        {item.product && (
                                            <img
                                                src={
                                                    item.product.image_front_url
                                                }
                                                alt={item.product.name}
                                                className="size-14 rounded-lg border border-[#E5E7EB] object-cover"
                                            />
                                        )}
                                        <div>
                                            <p className="font-mono text-[11px] text-gray-500">
                                                {item.product?.sku ?? '-'}
                                            </p>
                                            {item.product ? (
                                                <Link
                                                    href={productShow(
                                                        item.product.slug,
                                                    )}
                                                    className="font-heading text-sm font-bold text-[#111827] hover:text-[#16A34A]"
                                                >
                                                    {item.product.name}
                                                </Link>
                                            ) : (
                                                <p className="text-sm font-bold">
                                                    Produk Thrift
                                                </p>
                                            )}
                                            <p className="font-mono text-xs text-[#374151]">
                                                Size {item.product?.size_label}{' '}
                                                · 1 pcs
                                            </p>
                                        </div>
                                    </div>
                                    <span className="font-heading text-sm font-bold text-[#111827]">
                                        {formatRupiah(item.price_at_purchase)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 md:col-span-5">
                        <h2 className="font-heading text-base font-bold text-[#111827]">
                            Pengiriman &amp; Rincian Biaya
                        </h2>
                        <div className="space-y-2 border-b border-[#E5E7EB] pb-4 text-xs text-[#374151]">
                            <p>
                                <span className="font-semibold text-[#111827]">
                                    Penerima:
                                </span>{' '}
                                {order.recipient_name} (
                                <span className="font-mono">
                                    {order.recipient_whatsapp}
                                </span>
                                )
                            </p>
                            <p>
                                <span className="font-semibold text-[#111827]">
                                    Metode:
                                </span>{' '}
                                {order.shipping_method_label}
                            </p>
                            <p>
                                <span className="font-semibold text-[#111827]">
                                    Alamat:
                                </span>{' '}
                                {order.shipping_address}
                            </p>
                        </div>

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-[#374151]">
                                <span>Subtotal</span>
                                <span className="font-mono font-semibold text-[#111827]">
                                    {formatRupiah(order.subtotal)}
                                </span>
                            </div>
                            <div className="flex justify-between text-[#374151]">
                                <span>Ongkos Kirim</span>
                                <span className="font-mono font-semibold text-[#111827]">
                                    {formatRupiah(order.shipping_cost)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-[#E5E7EB] pt-2 font-heading text-base font-extrabold text-[#16A34A]">
                                <span>Total QRIS</span>
                                <span>{formatRupiah(order.total_amount)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
