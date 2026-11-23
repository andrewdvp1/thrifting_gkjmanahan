import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Image as ImageIcon,
    Truck,
    XCircle,
} from 'lucide-react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { formatDateTimeId, formatRupiah, orderStatusMeta } from '@/lib/format';
import {
    approve as ordersApprove,
    complete as ordersComplete,
    index as ordersIndex,
    reject as ordersReject,
    ship as ordersShip,
} from '@/routes/admin/orders';
import type { Order } from '@/types';

type Props = {
    order: Order;
};

export default function AdminOrderShow({ order }: Props) {
    const meta = orderStatusMeta(order.order_status);

    const shipForm = useForm({
        tracking_number: order.tracking_number ?? '',
    });

    function handleApprove() {
        if (
            !window.confirm(
                `Setujui pembayaran QRIS untuk ${order.order_code}? Stok produk akan menjadi 0 (SOLD OUT).`,
            )
        ) {
            return;
        }
        router.post(ordersApprove.url(order.id), {}, { preserveScroll: true });
    }

    function handleReject() {
        if (
            !window.confirm(
                `Tolak / batalkan pesanan ${order.order_code}? Stok produk akan dikembalikan ke 1 pcs (Available).`,
            )
        ) {
            return;
        }
        router.post(ordersReject.url(order.id), {}, { preserveScroll: true });
    }

    function handleShip(e: FormEvent) {
        e.preventDefault();
        shipForm.post(ordersShip.url(order.id), { preserveScroll: true });
    }

    function handleComplete() {
        router.post(ordersComplete.url(order.id), {}, { preserveScroll: true });
    }

    return (
        <>
            <Head title={`Detail Pesanan ${order.order_code}`} />

            <div className="mx-auto max-w-5xl space-y-6">
                <div>
                    <Link
                        href={ordersIndex()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#374151] hover:text-[#16A34A]"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Daftar Pesanan</span>
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="font-heading text-2xl font-extrabold text-[#111827]">
                                Pesanan{' '}
                                <span className="font-mono">
                                    {order.order_code}
                                </span>
                            </h1>
                            <span
                                className={`rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeClass}`}
                            >
                                {meta.label}
                            </span>
                        </div>
                        <span className="font-heading text-2xl font-extrabold text-[#16A34A]">
                            {formatRupiah(order.total_amount)}
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left: Items & Buyer Info */}
                    <div className="space-y-6 lg:col-span-7">
                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <h2 className="mb-4 font-heading text-base font-bold text-[#111827]">
                                Daftar Item ({order.items.length})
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
                                                        item.product
                                                            .image_front_url
                                                    }
                                                    alt={item.product.name}
                                                    className="size-14 rounded-lg border border-[#E5E7EB] object-cover"
                                                />
                                            )}
                                            <div>
                                                <p className="font-mono text-xs font-bold text-gray-500">
                                                    {item.product?.sku ?? '-'}
                                                </p>
                                                <p className="font-heading text-sm font-bold text-[#111827]">
                                                    {item.product?.name ??
                                                        'Produk'}
                                                </p>
                                                <p className="font-mono text-xs text-[#374151]">
                                                    Size{' '}
                                                    {item.product?.size_label} ·
                                                    Status produk:{' '}
                                                    {item.product?.status}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="font-heading text-sm font-bold text-[#111827]">
                                            {formatRupiah(
                                                item.price_at_purchase,
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-4 text-sm">
                                <div className="flex justify-between text-[#374151]">
                                    <span>Subtotal</span>
                                    <span className="font-mono">
                                        {formatRupiah(order.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-[#374151]">
                                    <span>Ongkos Kirim</span>
                                    <span className="font-mono">
                                        {formatRupiah(order.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex justify-between font-heading text-base font-extrabold text-[#16A34A]">
                                    <span>Total Tagihan QRIS</span>
                                    <span>
                                        {formatRupiah(order.total_amount)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <h2 className="mb-3 font-heading text-base font-bold text-[#111827]">
                                Informasi Penerima &amp; Pengiriman
                            </h2>
                            <dl className="space-y-2 text-sm text-[#374151]">
                                <div>
                                    <dt className="text-xs text-gray-500">
                                        Nama Penerima
                                    </dt>
                                    <dd className="font-semibold text-[#111827]">
                                        {order.recipient_name}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-gray-500">
                                        WhatsApp
                                    </dt>
                                    <dd className="font-mono font-semibold text-[#111827]">
                                        {order.recipient_whatsapp}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-gray-500">
                                        Metode Pengiriman
                                    </dt>
                                    <dd className="font-semibold text-[#111827]">
                                        {order.shipping_method_label}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-gray-500">
                                        Alamat
                                    </dt>
                                    <dd className="text-[#111827]">
                                        {order.shipping_address}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-gray-500">
                                        Waktu Pesan
                                    </dt>
                                    <dd>
                                        {formatDateTimeId(order.created_at)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {/* Right: Payment Proof & Admin Actions */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <h2 className="mb-3 flex items-center gap-2 font-heading text-base font-bold text-[#111827]">
                                <ImageIcon className="size-4 text-[#16A34A]" />
                                <span>Bukti Pembayaran QRIS</span>
                            </h2>

                            {order.payment_proof_url ? (
                                <a
                                    href={order.payment_proof_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]"
                                >
                                    <img
                                        src={order.payment_proof_url}
                                        alt="Bukti pembayaran QRIS"
                                        className="max-h-80 w-full object-contain"
                                    />
                                </a>
                            ) : (
                                <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-6 text-center text-xs text-[#374151]">
                                    Pelanggan belum mengunggah file bukti
                                    pembayaran. Pastikan mutasi QRIS masuk
                                    sebelum menyetujui.
                                </div>
                            )}

                            {/* Action Controls */}
                            <div className="mt-5 space-y-3 border-t border-[#E5E7EB] pt-5">
                                {order.order_status ===
                                    'menunggu_pembayaran' && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleApprove}
                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#14532D]"
                                        >
                                            <CheckCircle2 className="size-4" />
                                            <span>Setujui Pembayaran</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleReject}
                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-[#DC2626] transition hover:bg-red-50"
                                        >
                                            <XCircle className="size-4" />
                                            <span>
                                                Tolak / Batalkan Pesanan
                                            </span>
                                        </button>
                                    </>
                                )}

                                {order.order_status === 'sedang_dikemas' && (
                                    <form
                                        onSubmit={handleShip}
                                        className="space-y-3"
                                    >
                                        <label className="block text-xs font-bold text-[#111827]">
                                            Input Nomor Resi Kurir
                                        </label>
                                        <Input
                                            value={
                                                shipForm.data.tracking_number
                                            }
                                            onChange={(e) =>
                                                shipForm.setData(
                                                    'tracking_number',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={
                                                order.shipping_method ===
                                                'pickup'
                                                    ? 'Opsional (Self-Pickup)'
                                                    : 'Contoh: JNE-SOC-1234567'
                                            }
                                            className="font-mono"
                                        />
                                        <InputError
                                            message={
                                                shipForm.errors.tracking_number
                                            }
                                        />
                                        <button
                                            type="submit"
                                            disabled={shipForm.processing}
                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111827] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#16A34A]"
                                        >
                                            <Truck className="size-4" />
                                            <span>Tandai Dalam Pengiriman</span>
                                        </button>
                                    </form>
                                )}

                                {order.order_status === 'dalam_pengiriman' && (
                                    <div className="space-y-3">
                                        <div className="rounded-xl bg-[#F9FAFB] p-3 text-xs">
                                            <span className="text-gray-500">
                                                Nomor Resi:
                                            </span>
                                            <p className="font-mono text-sm font-bold text-[#111827]">
                                                {order.tracking_number}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleComplete}
                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#14532D]"
                                        >
                                            <CheckCircle2 className="size-4" />
                                            <span>Tandai Pesanan Selesai</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
