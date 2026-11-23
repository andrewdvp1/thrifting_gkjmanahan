import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Clock,
    MapPin,
    MessageCircle,
    ShieldCheck,
    Sparkles,
    Tag,
} from 'lucide-react';
import ProductCard from '@/components/store/product-card';
import { index as catalogIndex } from '@/routes/catalog';
import { show as productShow } from '@/routes/products';
import type { Category, Product, StoreInfo } from '@/types';

type Props = {
    newDrops: Product[];
    categories: Category[];
};

export default function Home({ newDrops, categories }: Props) {
    const { store } = usePage<{ store: StoreInfo }>().props;
    const featuredDrop = newDrops[0] ?? null;

    const curationPillars = [
        {
            title: 'Kurasi Ketat',
            desc: 'Seleksi langsung item vintage & workwear original berkualitas.',
        },
        {
            title: 'Dicuci & Di-Steam',
            desc: 'Pembersihan antibakteri dan steam higienis sebelum dipajang.',
        },
        {
            title: 'Kondisi Transparan',
            desc: 'Ukuran P × L aktual dan catatan defect jujur tanpa ditutup-tutupi.',
        },
        {
            title: 'Satu Barang Satu Pemilik',
            desc: 'Stok tunggal 1 pcs per item — tidak ada duplikat atau restock massal.',
        },
    ];

    const advantageCards = [
        {
            icon: Award,
            title: 'Authentic & Curated',
            desc: 'Setiap jaket, crewneck, kemeja flannel, hingga denim melewati pengecekan jahitan, tag, dan material.',
        },
        {
            icon: Sparkles,
            title: 'Hygienic Standard',
            desc: 'Seluruh pakaian telah melewati proses laundry antibakteri dan uap panas sehingga wangi dan langsung siap pakai.',
        },
        {
            icon: ShieldCheck,
            title: 'Honest Condition',
            desc: 'Grading objektif (9.5/10, 9/10, 8/10) lengkap dengan foto 3 sudut dan pengukuran manual dalam sentimeter.',
        },
    ];

    return (
        <>
            <Head title="Curated Thrift & Vintage Apparel di Manahan, Solo" />

            {/* Hero Section */}
            <section className="border-b border-[#E5E7EB] bg-white">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:px-8">
                    <div className="space-y-6 lg:col-span-7">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#16A34A]/25 bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-bold text-[#14532D]">
                            <CheckCircle2 className="size-4 text-[#16A34A]" />
                            <span>
                                Ready to Wear · Higienis &amp; Terkurasi
                            </span>
                        </div>

                        <h1 className="font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-[#111827] sm:text-5xl">
                            Curated Thrift &amp; Vintage Apparel di Jantung
                            Manahan
                        </h1>

                        <p className="max-w-2xl text-base leading-relaxed text-[#374151] sm:text-lg">
                            Temukan koleksi pakaian vintage dan workwear pilihan
                            dengan stok tunggal{' '}
                            <span className="font-mono font-semibold text-[#111827]">
                                1 item = 1 pcs
                            </span>
                            , transparansi ukuran aktual{' '}
                            <span className="font-mono font-semibold text-[#111827]">
                                P × L (cm)
                            </span>
                            , serta jaminan kondisi jujur apa adanya.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href={catalogIndex()}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-heading text-sm font-bold text-white shadow-xs transition hover:bg-[#14532D]"
                            >
                                <span>Eksplor Katalog Sekarang</span>
                                <ArrowRight className="size-4" />
                            </Link>
                            <a
                                href="#lokasi-toko"
                                className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-5 py-3.5 text-sm font-semibold text-[#111827] transition hover:bg-[#F9FAFB]"
                            >
                                <MapPin className="size-4 text-[#16A34A]" />
                                <span>Kunjungi Toko Manahan</span>
                            </a>
                        </div>
                    </div>

                    {/* Editorial Featured Showcase */}
                    <div className="lg:col-span-5">
                        {featuredDrop ? (
                            <Link
                                href={productShow(featuredDrop.slug)}
                                className="group block overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 transition hover:border-[#16A34A]"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
                                    <img
                                        src={featuredDrop.image_front_url}
                                        alt={featuredDrop.name}
                                        className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
                                    />
                                    <span className="absolute top-3 left-3 rounded-md bg-[#111827] px-2.5 py-1 font-mono text-xs font-bold text-white">
                                        NEW DROP · {featuredDrop.size_label}
                                    </span>
                                    <span className="absolute top-3 right-3 rounded-md bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                                        1 pcs Ready
                                    </span>
                                </div>
                                <div className="mt-4 flex items-end justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-wider text-[#374151] uppercase">
                                            {featuredDrop.brand} ·{' '}
                                            {featuredDrop.sku}
                                        </p>
                                        <h2 className="mt-0.5 font-heading text-base font-bold text-[#111827]">
                                            {featuredDrop.name}
                                        </h2>
                                        <p className="mt-1 font-mono text-xs text-[#374151]">
                                            P: {featuredDrop.length_cm} cm × L:{' '}
                                            {featuredDrop.width_cm} cm
                                        </p>
                                    </div>
                                    <span className="shrink-0 font-heading text-lg font-extrabold text-[#16A34A]">
                                        Rp{' '}
                                        {featuredDrop.price.toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                </div>
                            </Link>
                        ) : null}
                    </div>
                </div>
            </section>

            {/* Value Proposition Bar: 4 Pilar Kurasi */}
            <section className="border-b border-[#E5E7EB] bg-[#111827] text-white">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    {curationPillars.map((pillar, idx) => (
                        <div key={pillar.title} className="flex gap-3">
                            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#16A34A] font-mono text-xs font-bold text-white">
                                0{idx + 1}
                            </span>
                            <div>
                                <h3 className="font-heading text-sm font-bold text-white">
                                    {pillar.title}
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-gray-300">
                                    {pillar.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Section New Drops (4 Latest Products) */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                            <Tag className="size-3.5" />
                            <span>New Drops Terbaru</span>
                        </span>
                        <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#111827] sm:text-3xl">
                            Koleksi Baru Masuk Kurasi
                        </h2>
                    </div>
                    <Link
                        href={catalogIndex()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#111827] transition hover:border-[#16A34A] hover:text-[#16A34A]"
                    >
                        <span>Lihat Semua Produk</span>
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
                    {newDrops.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {/* Category Quick Explorer */}
            <section className="border-y border-[#E5E7EB] bg-white">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <h2 className="mb-5 font-heading text-xl font-extrabold text-[#111827]">
                        Telusuri Berdasarkan Kategori
                    </h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={catalogIndex.url({
                                    query: { kategori: category.slug },
                                })}
                                className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 transition hover:border-[#16A34A] hover:bg-[#DCFCE7]/40"
                            >
                                <span className="font-heading text-sm font-bold text-[#111827]">
                                    {category.name}
                                </span>
                                <span className="mt-2 font-mono text-xs font-semibold text-[#16A34A]">
                                    {category.available_products_count ?? 0}{' '}
                                    item ready →
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Brand Story & 3 Advantage Cards */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-8 max-w-2xl space-y-2">
                    <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                        Kenapa USDA Manahan?
                    </p>
                    <h2 className="font-heading text-2xl font-extrabold text-[#111827] sm:text-3xl">
                        Standar Kurasi Modern untuk Pakaian Secondhand
                        Berkualitas
                    </h2>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {advantageCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-[#E5E7EB] bg-white p-6"
                            >
                                <div className="flex size-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
                                    <Icon className="size-5 text-[#16A34A]" />
                                </div>
                                <h3 className="mt-4 font-heading text-lg font-bold text-[#111827]">
                                    {card.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                                    {card.desc}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Physical Store Info in Manahan, Solo */}
            <section
                id="lokasi-toko"
                className="border-t border-[#E5E7EB] bg-white"
            >
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-8 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 sm:p-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                            <span className="inline-flex rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D]">
                                Offline Store &amp; Self-Pickup Point
                            </span>
                            <h2 className="font-heading text-2xl font-extrabold text-[#111827]">
                                Kunjungi Toko Fisik USDA Manahan di Solo
                            </h2>
                            <p className="text-sm leading-relaxed text-[#374151]">
                                Ingin mencoba langsung atau mengambil pesanan
                                dengan opsi{' '}
                                <span className="font-semibold text-[#111827]">
                                    Self-Pickup (Rp 0)
                                </span>
                                ? Datang langsung ke workshop dan rak kurasi
                                kami di kawasan Manahan, Surakarta.
                            </p>

                            <div className="grid gap-3 pt-2 sm:grid-cols-2">
                                <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#16A34A]" />
                                    <div className="text-xs">
                                        <p className="font-bold text-[#111827]">
                                            Alamat Toko
                                        </p>
                                        <p className="mt-0.5 text-[#374151]">
                                            {store.location}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                                    <Clock className="mt-0.5 size-4 shrink-0 text-[#16A34A]" />
                                    <div className="text-xs">
                                        <p className="font-bold text-[#111827]">
                                            Jam Operasional
                                        </p>
                                        <p className="mt-0.5 text-[#374151]">
                                            {store.hours}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
                            <div className="space-y-2">
                                <h3 className="font-heading text-base font-bold text-[#111827]">
                                    Kontak Resmi Admin
                                </h3>
                                <p className="text-xs text-[#374151]">
                                    Tanyakan detail pengukuran, kondisi kain,
                                    atau konfirmasi pembayaran QRIS melalui
                                    kanal resmi:
                                </p>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between border-b border-[#E5E7EB] pb-2">
                                    <span className="text-[#374151]">
                                        WhatsApp
                                    </span>
                                    <span className="font-mono font-semibold text-[#111827]">
                                        {store.whatsapp_display}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-[#E5E7EB] pb-2">
                                    <span className="text-[#374151]">
                                        Instagram
                                    </span>
                                    <span className="font-mono font-semibold text-[#111827]">
                                        {store.instagram}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#374151]">
                                        Email
                                    </span>
                                    <span className="font-mono font-semibold text-[#111827]">
                                        {store.email}
                                    </span>
                                </div>
                            </div>
                            <a
                                href={`https://wa.me/${store.whatsapp}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                            >
                                <MessageCircle className="size-4" />
                                <span>Chat WhatsApp Admin</span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
