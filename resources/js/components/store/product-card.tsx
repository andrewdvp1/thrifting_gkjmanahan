import { Link, router, usePage } from '@inertiajs/react';
import { Check, ShoppingBag } from 'lucide-react';
import { formatRupiah } from '@/lib/format';
import { index as cartIndex, store as cartStore } from '@/routes/cart';
import { show as productShow } from '@/routes/products';
import type { CartShared, Product } from '@/types';

type Props = {
    product: Product;
};

export default function ProductCard({ product }: Props) {
    const { cart } = usePage<{ cart: CartShared }>().props;
    const isSoldOut = product.status === 'sold' || product.stock <= 0;
    const isReserved = product.status === 'reserved';
    const isAvailable = product.status === 'available' && product.stock > 0;
    const inCart = cart.productIds.includes(product.id);

    const hoverImage =
        product.image_back_url ||
        product.image_tag_url ||
        product.image_front_url;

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

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition hover:border-[#111827]/30 hover:shadow-sm">
            <Link
                href={productShow(product.slug)}
                className="relative block aspect-[4/5] overflow-hidden bg-[#F9FAFB]"
            >
                <img
                    src={product.image_front_url}
                    alt={product.name}
                    className={`size-full object-cover transition duration-300 ${
                        hoverImage !== product.image_front_url
                            ? 'group-hover:opacity-0'
                            : 'group-hover:scale-[1.03]'
                    } ${isSoldOut ? 'opacity-65 grayscale-[30%]' : ''}`}
                />
                {hoverImage !== product.image_front_url && (
                    <img
                        src={hoverImage}
                        alt={`${product.name} tampak belakang`}
                        className={`absolute inset-0 size-full object-cover opacity-0 transition duration-300 group-hover:opacity-100 ${
                            isSoldOut ? 'grayscale-[30%]' : ''
                        }`}
                    />
                )}

                {/* Top Left Badges: Size & Condition */}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-[#111827]/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {product.size_label}
                    </span>
                    <span className="rounded-md border border-[#E5E7EB] bg-white/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111827]">
                        {product.condition_grade}
                    </span>
                </div>

                {/* Status Overlay Badges */}
                {isSoldOut && (
                    <div className="absolute top-2.5 right-2.5 rounded-md bg-[#DC2626] px-2.5 py-1 font-heading text-[11px] font-extrabold tracking-wide text-white uppercase shadow-xs">
                        SOLD OUT
                    </div>
                )}
                {isReserved && (
                    <div className="absolute top-2.5 right-2.5 rounded-md bg-amber-500 px-2.5 py-1 font-heading text-[11px] font-extrabold tracking-wide text-white uppercase shadow-xs">
                        RESERVED
                    </div>
                )}
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-bold tracking-wider text-[#374151] uppercase">
                            {product.brand}
                        </span>
                        <span className="font-mono text-[10px] text-gray-500">
                            {product.sku}
                        </span>
                    </div>

                    <Link
                        href={productShow(product.slug)}
                        className="line-clamp-2 block font-heading text-sm leading-snug font-bold text-[#111827] transition hover:text-[#16A34A] sm:text-base"
                    >
                        {product.name}
                    </Link>

                    <p className="font-mono text-xs text-[#374151]">
                        P: {product.length_cm} cm × L: {product.width_cm} cm
                    </p>
                </div>

                <div className="space-y-2.5 pt-1">
                    <p className="font-heading text-base font-extrabold text-[#16A34A] sm:text-lg">
                        {formatRupiah(product.price)}
                    </p>

                    {isSoldOut ? (
                        <button
                            type="button"
                            disabled
                            className="w-full cursor-not-allowed rounded-lg border border-[#E5E7EB] bg-gray-100 px-3 py-2 text-xs font-bold tracking-wide text-gray-500 uppercase"
                        >
                            TERJUAL / SOLD
                        </button>
                    ) : isReserved ? (
                        <button
                            type="button"
                            disabled
                            className="w-full cursor-not-allowed rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold tracking-wide text-amber-800 uppercase"
                        >
                            SEDANG DIPROSES
                        </button>
                    ) : inCart ? (
                        <Link
                            href={cartIndex()}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#16A34A] bg-[#DCFCE7] px-3 py-2 text-xs font-bold text-[#14532D] transition hover:bg-[#16A34A] hover:text-white"
                        >
                            <Check className="size-3.5" />
                            <span>Sudah di Keranjang</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#16A34A]"
                        >
                            <ShoppingBag className="size-3.5" />
                            <span>Tambah ke Keranjang</span>
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
