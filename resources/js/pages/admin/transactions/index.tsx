import { Head, router } from '@inertiajs/react';
import { Download, Printer, ReceiptText, Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { formatDateId, formatRupiah, orderStatusMeta } from '@/lib/format';
import {
    exportMethod as transactionsExport,
    index as transactionsIndex,
} from '@/routes/admin/transactions';
import type { Order } from '@/types';

type Props = {
    transactions: Order[];
    summary: {
        totalRevenue: number;
        totalOrders: number;
        totalItemsSold: number;
    };
    filters: {
        date_from: string;
        date_to: string;
        q: string;
        status: string;
    };
};

export default function AdminTransactionsIndex({
    transactions,
    summary,
    filters,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);
    const [q, setQ] = useState(filters.q);
    const [status, setStatus] = useState(filters.status);

    function buildQuery() {
        const params: Record<string, string> = {};
        if (dateFrom) params.date_from = dateFrom;
        if (dateTo) params.date_to = dateTo;
        if (q) params.q = q;
        if (status) params.status = status;
        return params;
    }

    function handleFilter(e: FormEvent) {
        e.preventDefault();
        router.get(transactionsIndex.url(), buildQuery(), {
            preserveState: true,
            replace: true,
        });
    }

    const exportHref = transactionsExport.url({ query: buildQuery() });

    return (
        <>
            <Head title="Riwayat Transaksi Terjual" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            Laporan Penjualan Terverifikasi
                        </p>
                        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827]">
                            Riwayat Transaksi Produk Terjual
                        </h1>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                        <a
                            href={exportHref}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D]"
                        >
                            <Download className="size-4" />
                            <span>Ekspor CSV</span>
                        </a>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-bold text-[#111827] hover:border-[#111827]"
                        >
                            <Printer className="size-4" />
                            <span>Cetak Laporan</span>
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#16A34A]/30 bg-[#DCFCE7]/50 p-5">
                        <span className="text-xs font-bold text-[#14532D] uppercase">
                            Total Pemasukan QRIS
                        </span>
                        <p className="mt-2 font-heading text-2xl font-extrabold text-[#16A34A]">
                            {formatRupiah(summary.totalRevenue)}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                        <span className="text-xs font-bold text-[#374151] uppercase">
                            Jumlah Transaksi Disetujui
                        </span>
                        <p className="mt-2 font-heading text-2xl font-extrabold text-[#111827]">
                            {summary.totalOrders}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                        <span className="text-xs font-bold text-[#374151] uppercase">
                            Total Item Terjual
                        </span>
                        <p className="mt-2 font-heading text-2xl font-extrabold text-[#111827]">
                            {summary.totalItemsSold} pcs
                        </p>
                    </div>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={handleFilter}
                    className="grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-5 print:hidden"
                >
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari nomor invoice atau pembeli..."
                            className="h-10 w-full rounded-xl border border-[#E5E7EB] pr-3 pl-9 text-sm focus:border-[#16A34A] focus:outline-none"
                        />
                    </div>

                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        aria-label="Dari tanggal"
                        className="h-10 rounded-xl border border-[#E5E7EB] px-3 text-sm focus:border-[#16A34A] focus:outline-none"
                    />

                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        aria-label="Sampai tanggal"
                        className="h-10 rounded-xl border border-[#E5E7EB] px-3 text-sm focus:border-[#16A34A] focus:outline-none"
                    />

                    <div className="flex gap-2">
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="h-10 flex-1 rounded-xl border border-[#E5E7EB] px-2.5 text-sm focus:border-[#16A34A] focus:outline-none"
                        >
                            <option value="">Semua Status</option>
                            <option value="sedang_dikemas">
                                Sedang Dikemas
                            </option>
                            <option value="dalam_pengiriman">
                                Dalam Pengiriman
                            </option>
                            <option value="selesai">Selesai</option>
                        </select>
                        <button
                            type="submit"
                            className="h-10 cursor-pointer rounded-xl bg-[#111827] px-4 text-xs font-bold text-white hover:bg-[#16A34A]"
                        >
                            Filter
                        </button>
                    </div>
                </form>

                {/* Report Table */}
                <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-bold text-[#374151] uppercase">
                                <tr>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3">Invoice</th>
                                    <th className="px-4 py-3">Pembeli</th>
                                    <th className="px-4 py-3">Item Terjual</th>
                                    <th className="px-4 py-3">Pengiriman</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Total Pemasukan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB]">
                                {transactions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-12 text-center text-sm text-[#374151]"
                                        >
                                            <ReceiptText className="mx-auto mb-2 size-6 text-gray-400" />
                                            Belum ada transaksi terjual sesuai
                                            filter.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((trx) => {
                                        const meta = orderStatusMeta(
                                            trx.order_status,
                                        );
                                        return (
                                            <tr key={trx.id}>
                                                <td className="px-4 py-3 text-xs text-[#374151]">
                                                    {formatDateId(
                                                        trx.approved_at ??
                                                            trx.created_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-bold text-[#111827]">
                                                    {trx.order_code}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-[#111827]">
                                                        {trx.recipient_name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-gray-500">
                                                        {trx.recipient_whatsapp}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-[#374151]">
                                                    {trx.items.map((item) => (
                                                        <p key={item.id}>
                                                            <span className="font-mono font-semibold text-[#111827]">
                                                                {
                                                                    item.product
                                                                        ?.sku
                                                                }
                                                            </span>{' '}
                                                            ·{' '}
                                                            {item.product?.name}
                                                        </p>
                                                    ))}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-[#374151]">
                                                    {trx.shipping_method_label}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right font-heading font-extrabold text-[#16A34A]">
                                                    {formatRupiah(
                                                        trx.total_amount,
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
