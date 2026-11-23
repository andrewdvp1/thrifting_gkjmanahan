import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { formatRupiah } from '@/lib/format';
import { index as catalogIndex } from '@/routes/catalog';
import { destroy as cartDestroy } from '@/routes/cart';
import { index as checkoutIndex } from '@/routes/checkout';
import { show as productShow } from '@/routes/products';
import type { Auth, Product } from '@/types';

type Props = {
    items: Product[];
    availableCount: number;
    unavailableCount: number;
    subtotal: number;
};

export default function CartIndex({
    items,
    availableCount,
    unavailableCount,
    subtotal,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;

    function handleRemove(productId: number) {
        router.delete(cartDestroy.url(productId), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title="Keranjang Belanja" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            Single-Stock Cart · 1 item = 1 pcs
                        </p>
                        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827] sm:text-3xl">
                            Keranjang Belanja
                        </h1>
                    </div>
                    <Link
                        href={catalogIndex()}
                        className="text-sm font-semibold text-[#16A34A] hover:underline"
                    >
                        + Tambah Produk Lain
                    </Link>
                </div>

                {unavailableCount > 0 && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                        <div>
                            <p className="font-bold">
                                Ada {unavailableCount} item yang sudah dipesan
                                atau terjual oleh pembeli lain.
                            </p>
                            <p className="mt-0.5 text-xs text-red-700">
                                Silakan hapus item yang bertanda SOLD OUT /
                                RESERVED agar dapat melanjutkan ke checkout.
                            </p>
                        </div>
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-16 text-center">
                        <div className="flex size-14 items-center justify-center rounded-full bg-[#F9FAFB] text-gray-400">
                            <ShoppingBag className="size-7" />
                        </div>
                        <h2 className="mt-4 font-heading text-lg font-bold text-[#111827]">
                            Keranjang belanja Anda masih kosong
                        </h2>
                        <p className="mt-1 max-w-sm text-sm text-[#374151]">
                            Jelajahi katalog thrift kurasi kami — setiap item
                            hanya tersedia 1 pcs!
                        </p>
                        <Link
                            href={catalogIndex()}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                        >
                            <span>Eksplor Katalog</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-12">
                        {/* Cart Items */}
                        <div className="space-y-4 lg:col-span-8">
                            {items.map((item) => {
                                const isAvailable =
                                    item.status === 'available' &&
                                    item.stock > 0;
                                return (
                                    <div
                                        key={item.id}
                                        className={`flex gap-4 rounded-2xl border bg-white p-4 ${
                                            isAvailable
                                                ? 'border-[#E5E7EB]'
                                                : 'border-red-200 bg-red-50/40'
                                        }`}
                                    >
                                        <Link
                                            href={productShow(item.slug)}
                                            className="size-24 shrink-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] sm:size-28"
                                        >
                                            <img
                                                src={item.image_front_url}
                                                alt={item.name}
                                                className={`size-full object-cover ${
                                                    !isAvailable
                                                        ? 'opacity-60 grayscale'
                                                        : ''
                                                }`}
                                            />
                                        </Link>

                                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-[11px] font-bold tracking-wider text-[#374151] uppercase">
                                                            {item.brand}
                                                        </span>
                                                        <span className="font-mono text-[11px] text-gray-500">
                                                            {item.sku}
                                                        </span>
                                                        {!isAvailable && (
                                                            <span className="rounded bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                                                {item.status ===
                                                                'reserved'
                                                                    ? 'Sedang Dipesan'
                                                                    : 'Sold Out'}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <Link
                                                        href={productShow(
                                                            item.slug,
                                                        )}
                                                        className="mt-1 line-clamp-1 block font-heading text-sm font-bold text-[#111827] hover:text-[#16A34A] sm:text-base"
                                                    >
                                                        {item.name}
                                                    </Link>

                                                    <p className="mt-1 font-mono text-xs text-[#374151]">
                                                        Size {item.size_label} ·
                                                        P: {item.length_cm} cm ×
                                                        L: {item.width_cm} cm
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemove(item.id)
                                                    }
                                                    aria-label={`Hapus ${item.name}`}
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] transition hover:bg-red-50"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    <span className="hidden sm:inline">
                                                        Hapus
                                                    </span>
                                                </button>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-2.5">
                                                <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#14532D]">
                                                    Qty: 1 pcs (Unik)
                                                </span>
                                                <span className="font-heading text-base font-extrabold text-[#16A34A]">
                                                    {formatRupiah(item.price)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Summary Card */}
                        <aside className="lg:col-span-4">
                            <div className="sticky top-24 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                <h2 className="font-heading text-lg font-bold text-[#111827]">
                                    Ringkasan Belanja
                                </h2>

                                <div className="mt-4 space-y-3 border-b border-[#E5E7EB] pb-4 text-sm">
                                    <div className="flex justify-between text-[#374151]">
                                        <span>Item Tersedia</span>
                                        <span className="font-mono font-semibold text-[#111827]">
                                            {availableCount} pcs
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-[#374151]">
                                        <span>Subtotal Produk</span>
                                        <span className="font-heading font-bold text-[#111827]">
                                            {formatRupiah(subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>Biaya Pengiriman</span>
                                        <span>Dihitung saat checkout</span>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-sm font-semibold text-[#111827]">
                                        Estimasi Subtotal
                                    </span>
                                    <span className="font-heading text-xl font-extrabold text-[#16A34A]">
                                        {formatRupiah(subtotal)}
                                    </span>
                                </div>

                                {unavailableCount > 0 ||
                                availableCount === 0 ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="mt-5 w-full cursor-not-allowed rounded-xl bg-gray-200 px-5 py-3.5 text-sm font-bold text-gray-500"
                                    >
                                        Hapus Item Tidak Tersedia Dahulu
                                    </button>
                                ) : (
                                    <Link
                                        href={checkoutIndex()}
                                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 font-heading text-sm font-bold text-white transition hover:bg-[#14532D]"
                                    >
                                        <span>Proses Checkout</span>
                                        <ArrowRight className="size-4" />
                                    </Link>
                                )}

                                {!auth.user && (
                                    <p className="mt-3 rounded-lg bg-[#F9FAFB] p-3 text-center text-xs text-[#374151]">
                                        Anda belum masuk. Klik{' '}
                                        <strong>Proses Checkout</strong> untuk
                                        login — keranjang Anda akan tersimpan
                                        otomatis.
                                    </p>
                                )}
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </>
    );
}
