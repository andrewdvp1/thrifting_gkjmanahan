import { Head, router } from '@inertiajs/react';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ProductCard from '@/components/store/product-card';
import { index as catalogIndex } from '@/routes/catalog';
import type { Category, Product } from '@/types';

type Props = {
    products: Product[];
    categories: Category[];
    filters: {
        kategori: string;
        q: string;
        ukuran: string[];
        kondisi: string[];
        urutkan: 'terbaru' | 'harga_terendah' | 'harga_tertinggi';
        sembunyikan_terjual: boolean;
    };
    sizeOptions: string[];
    conditionOptions: { value: string; label: string }[];
};

export default function CatalogIndex({
    products,
    categories,
    filters,
    sizeOptions,
    conditionOptions,
}: Props) {
    const [searchText, setSearchText] = useState(filters.q);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const isInitialMount = useRef(true);

    function applyFilters(next: Partial<Props['filters']>) {
        const merged = {
            ...filters,
            ...next,
        };

        const params: Record<string, string | string[] | boolean> = {};
        if (merged.kategori) params.kategori = merged.kategori;
        if (merged.q) params.q = merged.q;
        if (merged.ukuran.length > 0) params.ukuran = merged.ukuran;
        if (merged.kondisi.length > 0) params.kondisi = merged.kondisi;
        if (merged.urutkan && merged.urutkan !== 'terbaru') {
            params.urutkan = merged.urutkan;
        }
        if (merged.sembunyikan_terjual) {
            params.sembunyikan_terjual = '1';
        }

        router.get(catalogIndex.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeout = setTimeout(() => {
            if (searchText !== filters.q) {
                applyFilters({ q: searchText });
            }
        }, 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchText]);

    function toggleSize(size: string) {
        const exists = filters.ukuran.includes(size);
        const nextSizes = exists
            ? filters.ukuran.filter((s) => s !== size)
            : [...filters.ukuran, size];
        applyFilters({ ukuran: nextSizes });
    }

    function toggleCondition(cond: string) {
        const exists = filters.kondisi.includes(cond);
        const nextConds = exists
            ? filters.kondisi.filter((c) => c !== cond)
            : [...filters.kondisi, cond];
        applyFilters({ kondisi: nextConds });
    }

    function resetFilters() {
        setSearchText('');
        router.get(catalogIndex.url(), {}, { preserveScroll: true });
    }

    const hasActiveFilters =
        Boolean(filters.kategori) ||
        Boolean(filters.q) ||
        filters.ukuran.length > 0 ||
        filters.kondisi.length > 0 ||
        filters.urutkan !== 'terbaru' ||
        filters.sembunyikan_terjual;

    const FilterControls = () => (
        <div className="space-y-6">
            {/* Ukuran */}
            <div>
                <h3 className="mb-2.5 font-heading text-xs font-bold tracking-wider text-[#111827] uppercase">
                    Ukuran Label
                </h3>
                <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((size) => {
                        const active = filters.ukuran.includes(size);
                        return (
                            <button
                                key={size}
                                type="button"
                                onClick={() => toggleSize(size)}
                                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                                    active
                                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                                        : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]'
                                }`}
                            >
                                {size}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Kondisi */}
            <div>
                <h3 className="mb-2.5 font-heading text-xs font-bold tracking-wider text-[#111827] uppercase">
                    Skor Kondisi
                </h3>
                <div className="space-y-2">
                    {conditionOptions.map((opt) => {
                        const checked = filters.kondisi.includes(opt.value);
                        return (
                            <label
                                key={opt.value}
                                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#374151]"
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleCondition(opt.value)}
                                    className="size-4 rounded border-[#E5E7EB] accent-[#16A34A]"
                                />
                                <span>{opt.label}</span>
                            </label>
                        );
                    })}
                </div>
            </div>

            {/* Toggle Sold Out */}
            <div className="border-t border-[#E5E7EB] pt-4">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#111827]">
                        Sembunyikan produk Sold Out
                    </span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={filters.sembunyikan_terjual}
                        onClick={() =>
                            applyFilters({
                                sembunyikan_terjual:
                                    !filters.sembunyikan_terjual,
                            })
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
                            filters.sembunyikan_terjual
                                ? 'bg-[#16A34A]'
                                : 'bg-gray-300'
                        }`}
                    >
                        <span
                            className={`inline-block size-4 transform rounded-full bg-white transition ${
                                filters.sembunyikan_terjual
                                    ? 'translate-x-6'
                                    : 'translate-x-1'
                            }`}
                        />
                    </button>
                </label>
            </div>

            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#DC2626] transition hover:bg-red-50"
                >
                    <RotateCcw className="size-3.5" />
                    <span>Reset Filter</span>
                </button>
            )}
        </div>
    );

    return (
        <>
            <Head title="Katalog Kurasi Thrift & Vintage" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Header & Search */}
                <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            Katalog Produk · Stok Tunggal (1 pcs)
                        </p>
                        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827] sm:text-3xl">
                            Eksplor Koleksi Terkurasi
                        </h1>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="search"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Cari produk, brand, SKU, ukuran..."
                                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pr-3 pl-9 text-sm text-[#111827] placeholder:text-gray-400 focus:border-[#16A34A] focus:outline-none"
                            />
                        </div>

                        <select
                            aria-label="Urutkan produk"
                            value={filters.urutkan}
                            onChange={(e) =>
                                applyFilters({
                                    urutkan: e.target
                                        .value as Props['filters']['urutkan'],
                                })
                            }
                            className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
                        >
                            <option value="terbaru">Terbaru (New Drop)</option>
                            <option value="harga_terendah">
                                Harga Terendah
                            </option>
                            <option value="harga_tertinggi">
                                Harga Tertinggi
                            </option>
                        </select>
                    </div>
                </div>

                {/* Category Pills */}
                <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
                    <button
                        type="button"
                        onClick={() => applyFilters({ kategori: '' })}
                        className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                            !filters.kategori
                                ? 'border-[#111827] bg-[#111827] text-white'
                                : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]'
                        }`}
                    >
                        Semua
                    </button>
                    {categories.map((cat) => {
                        const active = filters.kategori === cat.slug;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() =>
                                    applyFilters({ kategori: cat.slug })
                                }
                                className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                                    active
                                        ? 'border-[#16A34A] bg-[#16A34A] text-white'
                                        : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#16A34A]'
                                }`}
                            >
                                {cat.name}
                            </button>
                        );
                    })}
                </div>

                {/* Mobile Filter Trigger */}
                <div className="mb-4 flex items-center justify-between lg:hidden">
                    <span className="text-xs font-medium text-[#374151]">
                        Menampilkan{' '}
                        <strong className="font-mono text-[#111827]">
                            {products.length}
                        </strong>{' '}
                        produk
                    </span>
                    <button
                        type="button"
                        onClick={() => setMobileFiltersOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827]"
                    >
                        <SlidersHorizontal className="size-3.5 text-[#16A34A]" />
                        <span>Filter</span>
                    </button>
                </div>

                {mobileFiltersOpen && (
                    <div className="mb-6 rounded-2xl border border-[#E5E7EB] bg-white p-4 lg:hidden">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="font-heading text-sm font-bold">
                                Filter Katalog
                            </span>
                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(false)}
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <FilterControls />
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Desktop Sidebar Filter */}
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-24 rounded-2xl border border-[#E5E7EB] bg-white p-5">
                            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                                <div className="flex items-center gap-2 font-heading text-sm font-bold text-[#111827]">
                                    <Filter className="size-4 text-[#16A34A]" />
                                    <span>Filter &amp; Ketersediaan</span>
                                </div>
                                <span className="font-mono text-xs text-gray-500">
                                    {products.length} item
                                </span>
                            </div>
                            <FilterControls />
                        </div>
                    </aside>

                    {/* Product Grid */}
                    <div className="lg:col-span-9">
                        {products.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-16 text-center">
                                <p className="font-heading text-lg font-bold text-[#111827]">
                                    Produk tidak ditemukan
                                </p>
                                <p className="mt-1 max-w-md text-sm text-[#374151]">
                                    Coba ubah kata kunci pencarian atau reset
                                    filter ukuran/kondisi yang aktif.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
                                >
                                    <RotateCcw className="size-4" />
                                    <span>Reset Semua Filter</span>
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 md:gap-5 xl:grid-cols-3">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
