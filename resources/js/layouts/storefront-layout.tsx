import { Link, router, usePage } from '@inertiajs/react';
import {
    Grid2X2,
    Home,
    LogOut,
    MapPin,
    Search,
    ShoppingBag,
    User as UserIcon,
} from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { home, login, logout, register } from '@/routes';
import { index as accountIndex } from '@/routes/account';
import { index as cartIndex } from '@/routes/cart';
import { index as catalogIndex } from '@/routes/catalog';
import type { Auth, CartShared, StoreInfo } from '@/types';

type Props = {
    children: ReactNode;
};

type SharedPageProps = {
    auth: Auth;
    cart: CartShared;
    store: StoreInfo;
};

export default function StorefrontLayout({ children }: Props) {
    const { auth, cart, store } = usePage<SharedPageProps>().props;
    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '/';
    const [searchQuery, setSearchQuery] = useState('');

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        router.get(catalogIndex.url(), searchQuery ? { q: searchQuery } : {});
    }

    const isActive = (path: string) =>
        path === '/' ? currentPath === '/' : currentPath.startsWith(path);

    return (
        <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#111827]">
            {/* Top Desktop & Mobile Header */}
            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111827] text-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href={home()}
                        className="flex shrink-0 items-center gap-2.5"
                    >
                        <div className="flex size-9 items-center justify-center rounded-lg bg-[#16A34A] font-heading text-sm font-extrabold tracking-tight text-white">
                            UM
                        </div>
                        <div className="flex flex-col">
                            <span className="font-heading text-sm leading-none font-extrabold tracking-tight sm:text-base">
                                {store.name}
                            </span>
                            <span className="mt-0.5 text-[11px] font-medium text-gray-300">
                                Curated Thrift · Solo
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Search */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden max-w-md flex-1 md:block"
                    >
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari jaket, crewneck, brand, ukuran..."
                                className="h-9 w-full rounded-lg border border-white/15 bg-white/10 pr-3 pl-9 text-sm text-white placeholder:text-gray-400 focus:border-[#16A34A] focus:bg-white/15 focus:outline-none"
                            />
                        </div>
                    </form>

                    {/* Desktop Navigation */}
                    <nav className="flex items-center gap-2 sm:gap-4">
                        <Link
                            href={home()}
                            className={`hidden rounded-md px-3 py-1.5 text-sm font-medium transition md:inline-flex ${
                                isActive('/')
                                    ? 'bg-white/10 text-white'
                                    : 'text-gray-300 hover:text-white'
                            }`}
                        >
                            Beranda
                        </Link>
                        <Link
                            href={catalogIndex()}
                            className={`hidden rounded-md px-3 py-1.5 text-sm font-medium transition md:inline-flex ${
                                isActive('/katalog')
                                    ? 'bg-white/10 text-white'
                                    : 'text-gray-300 hover:text-white'
                            }`}
                        >
                            Katalog
                        </Link>

                        <Link
                            href={cartIndex()}
                            className="relative inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-white transition hover:border-[#16A34A] hover:bg-white/10"
                        >
                            <ShoppingBag className="size-4" />
                            <span className="hidden sm:inline">Keranjang</span>
                            <span
                                data-testid="cart-badge"
                                className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#16A34A] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white"
                            >
                                {cart.count}
                            </span>
                        </Link>

                        {auth.user ? (
                            <div className="hidden items-center gap-2 md:flex">
                                <Link
                                    href={accountIndex()}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        isActive('/akun')
                                            ? 'bg-[#16A34A] text-white'
                                            : 'bg-white/10 text-white hover:bg-white/20'
                                    }`}
                                >
                                    <UserIcon className="size-4" />
                                    <span className="max-w-28 truncate">
                                        {auth.user.name}
                                    </span>
                                </Link>
                                <Link
                                    href={logout()}
                                    method="post"
                                    as="button"
                                    onClick={() => router.flushAll()}
                                    title="Keluar"
                                    className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 text-gray-300 transition hover:border-red-400 hover:text-white"
                                >
                                    <LogOut className="size-4" />
                                </Link>
                            </div>
                        ) : (
                            <div className="hidden items-center gap-2 md:flex">
                                <Link
                                    href={login()}
                                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-200 transition hover:text-white"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-lg bg-[#16A34A] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#14532D]"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 pb-20 md:pb-0">{children}</main>

            {/* Public Footer (strictly NO admin links) */}
            <footer className="border-t border-white/10 bg-[#111827] text-gray-300">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-md bg-[#16A34A] font-heading text-xs font-extrabold text-white">
                                UM
                            </div>
                            <span className="font-heading text-base font-extrabold text-white">
                                {store.name}
                            </span>
                        </div>
                        <p className="text-sm leading-relaxed text-gray-400">
                            Curated Thrift &amp; Vintage Apparel di Manahan,
                            Surakarta. Setiap item dikurasi ketat, dicuci
                            antibakteri &amp; di-steam, dengan transparansi
                            ukuran aktual dan kondisi jujur.
                        </p>
                    </div>

                    <div className="space-y-2.5 text-sm">
                        <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
                            Toko Offline Manahan
                        </h3>
                        <p className="flex items-start gap-2 text-gray-400">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-[#16A34A]" />
                            <span>{store.location}</span>
                        </p>
                        <p className="text-gray-400">
                            Jam Buka:{' '}
                            <span className="text-white">{store.hours}</span>
                        </p>
                        <p className="text-gray-400">
                            WhatsApp:{' '}
                            <span className="font-mono text-white">
                                {store.whatsapp_display}
                            </span>
                        </p>
                    </div>

                    <div className="space-y-2.5 text-sm">
                        <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
                            Navigasi Pelanggan
                        </h3>
                        <ul className="space-y-2 text-gray-400">
                            <li>
                                <Link
                                    href={home()}
                                    className="hover:text-white"
                                >
                                    Beranda
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={catalogIndex()}
                                    className="hover:text-white"
                                >
                                    Katalog Produk
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={cartIndex()}
                                    className="hover:text-white"
                                >
                                    Keranjang Belanja
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={auth.user ? accountIndex() : login()}
                                    className="hover:text-white"
                                >
                                    {auth.user
                                        ? 'Akun & Pesanan Kamu'
                                        : 'Masuk / Daftar Pelanggan'}
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10 py-4 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} {store.name} · Curated Thrift
                    &amp; Vintage Apparel, Surakarta.
                </div>
            </footer>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#E5E7EB] bg-white/95 backdrop-blur md:hidden">
                <Link
                    href={home()}
                    className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium ${
                        isActive('/') ? 'text-[#16A34A]' : 'text-[#374151]'
                    }`}
                >
                    <Home className="size-5" />
                    <span>Home</span>
                </Link>
                <Link
                    href={catalogIndex()}
                    className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium ${
                        isActive('/katalog')
                            ? 'text-[#16A34A]'
                            : 'text-[#374151]'
                    }`}
                >
                    <Grid2X2 className="size-5" />
                    <span>Katalog</span>
                </Link>
                <Link
                    href={cartIndex()}
                    className={`relative flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium ${
                        isActive('/keranjang')
                            ? 'text-[#16A34A]'
                            : 'text-[#374151]'
                    }`}
                >
                    <div className="relative">
                        <ShoppingBag className="size-5" />
                        {cart.count > 0 && (
                            <span className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-[#16A34A] px-1 font-mono text-[10px] font-bold text-white">
                                {cart.count}
                            </span>
                        )}
                    </div>
                    <span>Keranjang</span>
                </Link>
                <Link
                    href={auth.user ? accountIndex() : login()}
                    className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium ${
                        isActive('/akun') || isActive('/login')
                            ? 'text-[#16A34A]'
                            : 'text-[#374151]'
                    }`}
                >
                    <UserIcon className="size-5" />
                    <span>Akun</span>
                </Link>
            </nav>
        </div>
    );
}
