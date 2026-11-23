import { Head, Link, router } from '@inertiajs/react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { formatRupiah } from '@/lib/format';
import {
    create as productsCreate,
    destroy as productsDestroy,
    edit as productsEdit,
    index as productsIndex,
} from '@/routes/admin/products';
import type { Category, Product } from '@/types';

type Props = {
    products: Product[];
    categories: Category[];
    filters: {
        q: string;
        kategori: string;
        status: string;
    };
};

export default function AdminProductsIndex({
    products,
    categories,
    filters,
}: Props) {
    const [q, setQ] = useState(filters.q);

    function applyFilter(next: Partial<Props['filters']>) {
        const merged = { ...filters, ...next };
        const params: Record<string, string> = {};
        if (merged.q) params.q = merged.q;
        if (merged.kategori) params.kategori = merged.kategori;
        if (merged.status) params.status = merged.status;

        router.get(productsIndex.url(), params, {
            preserveState: true,
            replace: true,
        });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilter({ q });
    }

    function handleDelete(product: Product) {
        if (
            !window.confirm(
                `Hapus produk "${product.name}" (${product.sku}) dari inventaris?`,
            )
        ) {
            return;
        }

        router.delete(productsDestroy.url(product.id), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title="Manajemen Produk & Stok" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            Inventaris Single-Stock
                        </p>
                        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827]">
                            Manajemen Produk &amp; Stok ({products.length})
                        </h1>
                    </div>

                    <Link
                        href={productsCreate()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D]"
                    >
                        <Plus className="size-4" />
                        <span>Tambah Produk Baru</span>
                    </Link>
                </div>

                {/* Filters */}
                <form
                    onSubmit={handleSearch}
                    className="grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-4"
                >
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari nama produk, brand, atau SKU..."
                            className="h-10 w-full rounded-xl border border-[#E5E7EB] pr-3 pl-9 text-sm focus:border-[#16A34A] focus:outline-none"
                        />
                    </div>

                    <select
                        value={filters.kategori}
                        onChange={(e) =>
                            applyFilter({ kategori: e.target.value })
                        }
                        className="h-10 rounded-xl border border-[#E5E7EB] px-3 text-sm focus:border-[#16A34A] focus:outline-none"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status}
                        onChange={(e) =>
                            applyFilter({ status: e.target.value })
                        }
                        className="h-10 rounded-xl border border-[#E5E7EB] px-3 text-sm focus:border-[#16A34A] focus:outline-none"
                    >
                        <option value="">Semua Status</option>
                        <option value="available">Available (1 pcs)</option>
                        <option value="reserved">
                            Reserved (Menunggu QRIS)
                        </option>
                        <option value="sold">Sold Out (0 pcs)</option>
                    </select>
                </form>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-bold text-[#374151] uppercase">
                                <tr>
                                    <th className="px-4 py-3">Produk</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">
                                        Ukuran &amp; P×L
                                    </th>
                                    <th className="px-4 py-3">Kondisi</th>
                                    <th className="px-4 py-3">Harga</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB]">
                                {products.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-12 text-center text-sm text-[#374151]"
                                        >
                                            Tidak ada produk yang cocok dengan
                                            filter.
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product.id}>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={
                                                            product.image_front_url
                                                        }
                                                        alt={product.name}
                                                        className="size-12 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                                                    />
                                                    <div>
                                                        <p className="font-mono text-[11px] font-bold text-gray-500">
                                                            {product.sku} ·{' '}
                                                            {product.brand}
                                                        </p>
                                                        <p className="font-heading font-bold text-[#111827]">
                                                            {product.name}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-[#374151]">
                                                {product.category?.name ?? '-'}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-[#111827]">
                                                <span className="font-bold">
                                                    {product.size_label}
                                                </span>{' '}
                                                ({product.length_cm}×
                                                {product.width_cm} cm)
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-[#374151]">
                                                {product.condition_grade}
                                            </td>
                                            <td className="px-4 py-3 font-heading font-bold text-[#16A34A]">
                                                {formatRupiah(product.price)}
                                            </td>
                                            <td className="px-4 py-3">
                                                {product.status ===
                                                    'available' && (
                                                    <span className="inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                                                        Tersedia (
                                                        {product.stock} pcs)
                                                    </span>
                                                )}
                                                {product.status ===
                                                    'reserved' && (
                                                    <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                                        Reserved
                                                    </span>
                                                )}
                                                {product.status === 'sold' && (
                                                    <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-[#DC2626]">
                                                        SOLD OUT
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        href={productsEdit(
                                                            product.id,
                                                        )}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#16A34A] hover:text-[#16A34A]"
                                                    >
                                                        <Edit3 className="size-3.5" />
                                                        <span>Edit</span>
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(
                                                                product,
                                                            )
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        <span>Hapus</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
