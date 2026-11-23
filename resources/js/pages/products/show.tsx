import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Ruler,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import ProductCard from '@/components/store/product-card';
import { conditionGradeLabel, formatRupiah } from '@/lib/format';
import { index as catalogIndex } from '@/routes/catalog';
import {
    destroy as cartDestroy,
    index as cartIndex,
    store as cartStore,
} from '@/routes/cart';
import type { CartShared, Product } from '@/types';

type Props = {
    product: Product;
    relatedProducts: Product[];
};

export default function ProductShow({ product, relatedProducts }: Props) {
    const { cart } = usePage<{ cart: CartShared }>().props;
    const isSoldOut = product.status === 'sold' || product.stock <= 0;
    const isReserved = product.status === 'reserved';
    const isAvailable = product.status === 'available' && product.stock > 0;
    const inCart = cart.productIds.includes(product.id);

    const gallery = [
        { key: 'front', label: 'Depan', url: product.image_front_url },
        ...(product.image_back_url
            ? [{ key: 'back', label: 'Belakang', url: product.image_back_url }]
            : []),
        ...(product.image_tag_url
            ? [
                  {
                      key: 'tag',
                      label: 'Neck / Wash Tag',
                      url: product.image_tag_url,
                  },
              ]
            : []),
    ];

    const [activeImage, setActiveImage] = useState(
        gallery[0]?.url ?? product.image_front_url,
    );

    function handleAddToCart() {
        if (!isAvailable || inCart) {
            return;
        }

        router.post(
            cartStore.url(),
            { product_id: product.id },
            { preserveScroll: true },
        );
    }

    function handleRemoveFromCart() {
        router.delete(cartDestroy.url(product.id), { preserveScroll: true });
    }

    return (
        <>
            <Head title={`${product.brand} — ${product.name}`} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
                <div className="mb-6 flex items-center gap-2 text-sm text-[#374151]">
                    <Link
                        href={catalogIndex()}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-[#16A34A]"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Katalog</span>
                    </Link>
                    {product.category && (
                        <>
                            <span>/</span>
                            <Link
                                href={catalogIndex.url({
                                    query: { kategori: product.category.slug },
                                })}
                                className="hover:text-[#16A34A]"
                            >
                                {product.category.name}
                            </Link>
                        </>
                    )}
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                    {/* Multi-Angle Photo Gallery */}
                    <div className="space-y-3 lg:col-span-6">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                            <img
                                src={activeImage}
                                alt={product.name}
                                className={`size-full object-cover ${
                                    isSoldOut
                                        ? 'opacity-75 grayscale-[25%]'
                                        : ''
                                }`}
                            />
                            {isSoldOut && (
                                <div className="absolute top-4 right-4 rounded-lg bg-[#DC2626] px-3 py-1.5 font-heading text-xs font-extrabold text-white uppercase">
                                    SOLD OUT
                                </div>
                            )}
                            {isReserved && (
                                <div className="absolute top-4 right-4 rounded-lg bg-amber-500 px-3 py-1.5 font-heading text-xs font-extrabold text-white uppercase">
                                    DALAM TRANSAKSI
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {gallery.map((item) => {
                                const selected = activeImage === item.url;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => setActiveImage(item.url)}
                                        className={`cursor-pointer overflow-hidden rounded-xl border bg-white text-left transition ${
                                            selected
                                                ? 'border-[#16A34A] ring-2 ring-[#16A34A]/30'
                                                : 'border-[#E5E7EB] hover:border-[#111827]'
                                        }`}
                                    >
                                        <div className="aspect-square overflow-hidden bg-[#F9FAFB]">
                                            <img
                                                src={item.url}
                                                alt={item.label}
                                                className="size-full object-cover"
                                            />
                                        </div>
                                        <p className="truncate px-2.5 py-1.5 text-center text-[11px] font-semibold text-[#111827]">
                                            {item.label}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Product Details & Honest Spec */}
                    <div className="space-y-6 lg:col-span-6">
                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                {isAvailable ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D]">
                                        <span className="size-2 rounded-full bg-[#16A34A]" />
                                        Stok Tersedia · 1 pcs
                                    </span>
                                ) : isReserved ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                                        Sedang Dipesan (Menunggu Verifikasi)
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-[#DC2626]">
                                        Sold Out · 0 pcs
                                    </span>
                                )}

                                <span className="rounded-md bg-[#F9FAFB] px-2.5 py-1 font-mono text-xs font-semibold text-[#374151]">
                                    SKU: {product.sku}
                                </span>
                            </div>

                            <p className="mt-4 text-xs font-bold tracking-wider text-[#374151] uppercase">
                                {product.brand}
                                {product.category
                                    ? ` · ${product.category.name}`
                                    : ''}
                            </p>

                            <h1 className="mt-1 font-heading text-2xl leading-tight font-extrabold text-[#111827] sm:text-3xl">
                                {product.name}
                            </h1>

                            <p className="mt-3 font-heading text-3xl font-extrabold text-[#16A34A]">
                                {formatRupiah(product.price)}
                            </p>

                            {/* Flat Measurement Box */}
                            <div className="mt-6 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#111827] uppercase">
                                    <Ruler className="size-4 text-[#16A34A]" />
                                    <span>
                                        Ukuran Aktual (Flat Measurement)
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-3">
                                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                                        <span className="text-[11px] font-medium text-[#374151]">
                                            Panjang (P)
                                        </span>
                                        <p className="mt-0.5 font-mono text-lg font-bold text-[#111827]">
                                            {product.length_cm} cm
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                                        <span className="text-[11px] font-medium text-[#374151]">
                                            Lebar Dada / Pinggang (L)
                                        </span>
                                        <p className="mt-0.5 font-mono text-lg font-bold text-[#111827]">
                                            {product.width_cm} cm
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Technical Attributes */}
                            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-2">
                                <div className="rounded-xl border border-[#E5E7EB] p-3">
                                    <dt className="text-xs text-[#374151]">
                                        Ukuran Label
                                    </dt>
                                    <dd className="mt-0.5 font-mono font-bold text-[#111827]">
                                        {product.size_label}
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-[#E5E7EB] p-3">
                                    <dt className="text-xs text-[#374151]">
                                        Skor Kondisi
                                    </dt>
                                    <dd className="mt-0.5 font-semibold text-[#111827]">
                                        {conditionGradeLabel(
                                            product.condition_grade,
                                        )}
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-[#E5E7EB] p-3">
                                    <dt className="text-xs text-[#374151]">
                                        Bahan
                                    </dt>
                                    <dd className="mt-0.5 font-semibold text-[#111827]">
                                        {product.material}
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-[#E5E7EB] p-3">
                                    <dt className="text-xs text-[#374151]">
                                        Ketebalan
                                    </dt>
                                    <dd className="mt-0.5 font-semibold text-[#111827]">
                                        {product.thickness}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl border border-[#E5E7EB] p-3">
                                    <dt className="text-xs text-[#374151]">
                                        Warna Aktual
                                    </dt>
                                    <dd className="mt-0.5 font-semibold text-[#111827]">
                                        {product.actual_color}
                                    </dd>
                                </div>
                            </dl>

                            {/* Seller's Note ("Jujur apa adanya") */}
                            <div className="mt-5 rounded-xl border border-[#16A34A]/25 bg-[#DCFCE7]/50 p-4">
                                <div className="flex items-center gap-2 font-heading text-xs font-bold tracking-wide text-[#14532D] uppercase">
                                    <ShieldCheck className="size-4 text-[#16A34A]" />
                                    <span>
                                        Seller&apos;s Note (&ldquo;Jujur Apa
                                        Adanya&rdquo;)
                                    </span>
                                </div>
                                <p className="mt-2 text-sm leading-relaxed text-[#111827]">
                                    {product.sellers_note}
                                </p>
                                <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                                    <Sparkles className="size-3.5 text-[#16A34A]" />
                                    <span>
                                        Sudah dicuci antibakteri &amp; di-steam
                                        higienis siap pakai.
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons (NO quantity +/- controls, single-stock 1 pcs rule) */}
                            <div className="mt-6 space-y-2.5">
                                {isSoldOut ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="w-full cursor-not-allowed rounded-xl border border-[#E5E7EB] bg-gray-100 px-6 py-3.5 font-heading text-sm font-extrabold text-gray-500 uppercase"
                                    >
                                        TERJUAL / SOLD
                                    </button>
                                ) : isReserved ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="w-full cursor-not-allowed rounded-xl border border-amber-200 bg-amber-50 px-6 py-3.5 font-heading text-sm font-extrabold text-amber-800 uppercase"
                                    >
                                        SEDANG DALAM TRANSAKSI PEMBELI LAIN
                                    </button>
                                ) : inCart ? (
                                    <div className="flex flex-col gap-2.5 sm:flex-row">
                                        <Link
                                            href={cartIndex()}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-heading text-sm font-bold text-white transition hover:bg-[#14532D]"
                                        >
                                            <Check className="size-4" />
                                            <span>
                                                Sudah di Keranjang · Lihat
                                                Keranjang
                                            </span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleRemoveFromCart}
                                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] px-4 py-3.5 text-sm font-semibold text-[#DC2626] transition hover:bg-red-50"
                                        >
                                            <Trash2 className="size-4" />
                                            <span>Hapus</span>
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleAddToCart}
                                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111827] px-6 py-3.5 font-heading text-sm font-bold text-white transition hover:bg-[#16A34A]"
                                    >
                                        <ShoppingBag className="size-4" />
                                        <span>Tambah ke Keranjang</span>
                                    </button>
                                )}
                                <p className="text-center text-xs text-[#374151]">
                                    Item thrift bersifat unik (maksimal 1 pcs).
                                    Pembayaran via QRIS diverifikasi manual oleh
                                    admin.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <section className="mt-14 border-t border-[#E5E7EB] pt-10">
                        <h2 className="mb-5 font-heading text-xl font-extrabold text-[#111827]">
                            Produk Serupa Lainnya
                        </h2>
                        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
                            {relatedProducts.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}
