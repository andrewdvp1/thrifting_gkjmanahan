import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Eye,
    Image as ImageIcon,
    Search,
    Truck,
    XCircle,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { formatDateTimeId, formatRupiah, orderStatusMeta } from '@/lib/format';
import {
    approve as ordersApprove,
    complete as ordersComplete,
    index as ordersIndex,
    reject as ordersReject,
    ship as ordersShip,
    show as ordersShow,
} from '@/routes/admin/orders';
import type { Order } from '@/types';

type Props = {
    orders: Order[];
    counts: Record<string, number>;
    filters: {
        status: string;
        q: string;
    };
};

export default function AdminOrdersIndex({ orders, counts, filters }: Props) {
    const [q, setQ] = useState(filters.q);
    const [trackingInputs, setTrackingInputs] = useState<
        Record<number, string>
    >({});

    const statusTabs = [
        { value: 'semua', label: 'Semua' },
        { value: 'menunggu_pembayaran', label: 'Menunggu Pembayaran' },
        { value: 'sedang_dikemas', label: 'Sedang Dikemas' },
        { value: 'dalam_pengiriman', label: 'Dalam Pengiriman' },
        { value: 'selesai', label: 'Selesai' },
        { value: 'dibatalkan', label: 'Dibatalkan' },
    ];

    function applyFilter(next: Partial<Props['filters']>) {
        const merged = { ...filters, ...next };
        const params: Record<string, string> = {};
        if (merged.status && merged.status !== 'semua') {
            params.status = merged.status;
        }
        if (merged.q) {
            params.q = merged.q;
        }

        router.get(ordersIndex.url(), params, {
            preserveState: true,
            replace: true,
        });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilter({ q });
    }

    function handleApprove(order: Order) {
        if (
            !window.confirm(
                `Setujui pembayaran QRIS untuk ${order.order_code}? Status akan berubah ke Sedang Dikemas dan stok produk akan otomatis menjadi 0 (SOLD OUT).`,
            )
        ) {
            return;
        }

        router.post(ordersApprove.url(order.id), {}, { preserveScroll: true });
    }

    function handleReject(order: Order) {
        if (
            !window.confirm(
                `Tolak / batalkan pesanan ${order.order_code}? Stok produk akan dikembalikan menjadi tersedia (1 pcs).`,
            )
        ) {
            return;
        }

        router.post(ordersReject.url(order.id), {}, { preserveScroll: true });
    }

    function handleShip(order: Order) {
        const trackingNumber = trackingInputs[order.id] ?? '';
        router.post(
            ordersShip.url(order.id),
            { tracking_number: trackingNumber },
            { preserveScroll: true },
        );
    }

    function handleComplete(order: Order) {
        router.post(ordersComplete.url(order.id), {}, { preserveScroll: true });
    }

    return (
        <>
            <Head title="Verifikasi QRIS & Manajemen Pesanan" />

            <div className="space-y-6">
                <div>
                    <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                        Verifikasi QRIS &amp; Pengiriman
                    </p>
                    <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827]">
                        Pesanan &amp; Pembayaran Masuk
                    </h1>
                </div>

                {/* Status Tabs */}
                <div className="flex flex-wrap gap-2">
                    {statusTabs.map((tab) => {
                        const active = filters.status === tab.value;
                        const count = counts[tab.value] ?? 0;
                        return (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() =>
                                    applyFilter({ status: tab.value })
                                }
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                    active
                                        ? 'border-[#111827] bg-[#111827] text-white'
                                        : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                        active
                                            ? 'bg-[#16A34A] text-white'
                                            : 'bg-gray-100 text-[#111827]'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search Bar */}
                <form
                    onSubmit={handleSearch}
                    className="flex max-w-md items-center gap-2"
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari kode pesanan, nama pembeli, atau WA..."
                            className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pr-3 pl-9 text-sm focus:border-[#16A34A] focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="h-10 cursor-pointer rounded-xl bg-[#111827] px-4 text-xs font-bold text-white hover:bg-[#16A34A]"
                    >
                        Cari
                    </button>
                </form>

                {/* Orders Cards */}
                {orders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white py-14 text-center text-sm text-[#374151]">
                        Belum ada pesanan pada filter ini.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => {
                            const meta = orderStatusMeta(order.order_status);
                            return (
                                <div
                                    key={order.id}
                                    className="rounded-2xl border border-[#E5E7EB] bg-white p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span className="font-mono text-base font-bold text-[#111827]">
                                                    {order.order_code}
                                                </span>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                                                >
                                                    {meta.label}
                                                </span>
                                                {order.payment_proof_url ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                                                        <ImageIcon className="size-3" />
                                                        <span>
                                                            Ada Bukti QRIS
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
                                                        Belum Upload Bukti
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-[#374151]">
                                                {formatDateTimeId(
                                                    order.created_at,
                                                )}{' '}
                                                ·{' '}
                                                <strong>
                                                    {order.recipient_name}
                                                </strong>{' '}
                                                (
                                                <span className="font-mono">
                                                    {order.recipient_whatsapp}
                                                </span>
                                                ) ·{' '}
                                                {order.shipping_method_label}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-heading text-lg font-extrabold text-[#16A34A]">
                                                {formatRupiah(
                                                    order.total_amount,
                                                )}
                                            </p>
                                            <Link
                                                href={ordersShow(order.id)}
                                                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#111827] hover:text-[#16A34A]"
                                            >
                                                <Eye className="size-3.5" />
                                                <span>Detail &amp; Bukti</span>
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                                        <div className="space-y-1 text-xs text-[#374151]">
                                            {order.items.map((item) => (
                                                <p key={item.id}>
                                                    <span className="font-mono font-bold text-[#111827]">
                                                        {item.product?.sku ??
                                                            '-'}
                                                    </span>{' '}
                                                    —{' '}
                                                    {item.product?.name ??
                                                        'Produk'}{' '}
                                                    (
                                                    {formatRupiah(
                                                        item.price_at_purchase,
                                                    )}
                                                    )
                                                </p>
                                            ))}
                                            {order.tracking_number && (
                                                <p className="pt-1 font-mono font-bold text-[#14532D]">
                                                    Resi:{' '}
                                                    {order.tracking_number}
                                                </p>
                                            )}
                                        </div>

                                        {/* Contextual Workflow Actions */}
                                        <div className="flex flex-wrap items-center gap-2">
                                            {order.order_status ===
                                                'menunggu_pembayaran' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleApprove(order)
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#14532D]"
                                                    >
                                                        <CheckCircle2 className="size-3.5" />
                                                        <span>
                                                            Setujui Pembayaran
                                                        </span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleReject(order)
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-[#DC2626] transition hover:bg-red-50"
                                                    >
                                                        <XCircle className="size-3.5" />
                                                        <span>
                                                            Tolak / Batalkan
                                                        </span>
                                                    </button>
                                                </>
                                            )}

                                            {order.order_status ===
                                                'sedang_dikemas' && (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={
                                                            trackingInputs[
                                                                order.id
                                                            ] ?? ''
                                                        }
                                                        onChange={(e) =>
                                                            setTrackingInputs(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [order.id]:
                                                                        e.target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder={
                                                            order.shipping_method ===
                                                            'pickup'
                                                                ? 'Opsional (Self-Pickup)'
                                                                : 'Input Nomor Resi...'
                                                        }
                                                        className="h-9 rounded-lg border border-[#E5E7EB] px-3 font-mono text-xs focus:border-[#16A34A] focus:outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleShip(order)
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111827] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                                                    >
                                                        <Truck className="size-3.5" />
                                                        <span>
                                                            Kirim Pesanan
                                                        </span>
                                                    </button>
                                                </div>
                                            )}

                                            {order.order_status ===
                                                'dalam_pengiriman' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleComplete(order)
                                                    }
                                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                                                >
                                                    <CheckCircle2 className="size-3.5" />
                                                    <span>Tandai Selesai</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
