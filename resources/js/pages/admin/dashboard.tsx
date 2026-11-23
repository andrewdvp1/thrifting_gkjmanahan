import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Package,
    Plus,
    ReceiptText,
    Truck,
} from 'lucide-react';
import { formatDateTimeId, formatRupiah } from '@/lib/format';
import {
    index as ordersIndex,
    show as ordersShow,
} from '@/routes/admin/orders';
import { create as productsCreate } from '@/routes/admin/products';
import type { Order } from '@/types';

type Props = {
    stats: {
        availableProducts: number;
        reservedProducts: number;
        soldProducts: number;
        pendingOrders: number;
        packingOrders: number;
        shippingOrders: number;
        completedOrders: number;
        totalRevenue: number;
    };
    pendingOrders: Order[];
};

export default function AdminDashboard({ stats, pendingOrders }: Props) {
    const kpis = [
        {
            label: 'Menunggu Verifikasi QRIS',
            value: stats.pendingOrders,
            sub: 'Perlu cek bukti & approve',
            icon: Clock,
            tone: 'bg-amber-50 text-amber-700 border-amber-200',
        },
        {
            label: 'Stok Tersedia (1 pcs)',
            value: stats.availableProducts,
            sub: `${stats.reservedProducts} reserved · ${stats.soldProducts} sold out`,
            icon: Package,
            tone: 'bg-[#DCFCE7] text-[#14532D] border-[#16A34A]/30',
        },
        {
            label: 'Dikemas & Dikirim',
            value: stats.packingOrders + stats.shippingOrders,
            sub: `${stats.packingOrders} dikemas · ${stats.shippingOrders} dikirim`,
            icon: Truck,
            tone: 'bg-blue-50 text-blue-700 border-blue-200',
        },
        {
            label: 'Pemasukan Terverifikasi',
            value: formatRupiah(stats.totalRevenue),
            sub: `${stats.completedOrders} pesanan selesai`,
            icon: ReceiptText,
            tone: 'bg-white text-[#111827] border-[#E5E7EB]',
        },
    ];

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            Ringkasan Operasional
                        </p>
                        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827]">
                            Dashboard Admin USDA Manahan
                        </h1>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={productsCreate()}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D]"
                        >
                            <Plus className="size-4" />
                            <span>Tambah Produk</span>
                        </Link>
                        <Link
                            href={ordersIndex()}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-bold text-[#111827] transition hover:border-[#111827]"
                        >
                            <CheckCircle2 className="size-4 text-[#16A34A]" />
                            <span>Verifikasi Pesanan</span>
                        </Link>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {kpis.map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                            <div
                                key={kpi.label}
                                className={`rounded-2xl border p-5 ${kpi.tone}`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase opacity-80">
                                        {kpi.label}
                                    </span>
                                    <Icon className="size-4 opacity-80" />
                                </div>
                                <p className="mt-3 font-heading text-2xl font-extrabold">
                                    {kpi.value}
                                </p>
                                <p className="mt-1 text-xs opacity-75">
                                    {kpi.sub}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Pending QRIS Verification Table */}
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="font-heading text-lg font-bold text-[#111827]">
                                Antrean Verifikasi Pembayaran QRIS
                            </h2>
                            <p className="text-xs text-[#374151]">
                                Pesanan berstatus Menunggu Pembayaran terbaru.
                            </p>
                        </div>
                        <Link
                            href={ordersIndex.url({
                                query: { status: 'menunggu_pembayaran' },
                            })}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A] hover:underline"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>

                    {pendingOrders.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E5E7EB] py-10 text-center text-sm text-[#374151]">
                            Tidak ada pesanan yang menunggu verifikasi QRIS saat
                            ini.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-[#E5E7EB] text-xs font-bold text-[#374151] uppercase">
                                        <th className="py-3 pr-4">Invoice</th>
                                        <th className="py-3 pr-4">Pembeli</th>
                                        <th className="py-3 pr-4">Item</th>
                                        <th className="py-3 pr-4">
                                            Bukti QRIS
                                        </th>
                                        <th className="py-3 pr-4">Total</th>
                                        <th className="py-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E7EB]">
                                    {pendingOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td className="py-3.5 pr-4">
                                                <p className="font-mono text-xs font-bold text-[#111827]">
                                                    {order.order_code}
                                                </p>
                                                <p className="text-[11px] text-gray-500">
                                                    {formatDateTimeId(
                                                        order.created_at,
                                                    )}
                                                </p>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <p className="font-semibold text-[#111827]">
                                                    {order.recipient_name}
                                                </p>
                                                <p className="font-mono text-xs text-[#374151]">
                                                    {order.recipient_whatsapp}
                                                </p>
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs text-[#374151]">
                                                {order.items.length} item (
                                                {order.shipping_method_label})
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                {order.payment_proof_url ? (
                                                    <span className="inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                                                        Sudah Upload
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600">
                                                        Belum Upload
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 font-heading font-bold text-[#16A34A]">
                                                {formatRupiah(
                                                    order.total_amount,
                                                )}
                                            </td>
                                            <td className="py-3.5 text-right">
                                                <Link
                                                    href={ordersShow(order.id)}
                                                    className="inline-flex rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#16A34A]"
                                                >
                                                    Periksa
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
