import { Link, router, usePage } from '@inertiajs/react';
import {
    ClipboardCheck,
    ExternalLink,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    ReceiptText,
    ShieldCheck,
    X,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { home } from '@/routes';
import { dashboard, logout } from '@/routes/admin';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as productsIndex } from '@/routes/admin/products';
import { edit as settingsEdit } from '@/routes/admin/settings';
import { index as transactionsIndex } from '@/routes/admin/transactions';
import type { Auth } from '@/types';

type Props = {
    children: ReactNode;
};

export default function AdminLayout({ children }: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const currentPath =
        typeof window !== 'undefined'
            ? window.location.pathname
            : '/admin/dashboard';

    const navItems = [
        {
            label: 'Dashboard',
            href: dashboard(),
            active: currentPath === '/admin/dashboard',
            icon: LayoutDashboard,
        },
        {
            label: 'Produk & Stok',
            href: productsIndex(),
            active: currentPath.startsWith('/admin/produk'),
            icon: Package,
        },
        {
            label: 'Verifikasi & Pesanan',
            href: ordersIndex(),
            active: currentPath.startsWith('/admin/pesanan'),
            icon: ClipboardCheck,
        },
        {
            label: 'Transaksi Terjual',
            href: transactionsIndex(),
            active: currentPath.startsWith('/admin/transaksi'),
            icon: ReceiptText,
        },
        {
            label: 'Pengaturan Password',
            href: settingsEdit(),
            active: currentPath.startsWith('/admin/pengaturan'),
            icon: KeyRound,
        },
    ];

    const SidebarContent = () => (
        <div className="flex h-full flex-col justify-between bg-[#111827] text-white">
            <div>
                <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-[#16A34A] text-white">
                        <ShieldCheck className="size-5" />
                    </div>
                    <div>
                        <p className="font-heading text-sm font-extrabold">
                            USDA Manahan
                        </p>
                        <p className="text-[11px] text-gray-400">
                            Panel Administrator
                        </p>
                    </div>
                </div>

                <nav className="space-y-1 p-3">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                    item.active
                                        ? 'bg-[#16A34A] text-white'
                                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="space-y-2 border-t border-white/10 p-4">
                {auth.admin && (
                    <div className="rounded-lg bg-white/5 px-3 py-2 text-xs">
                        <p className="font-semibold text-white">
                            {auth.admin.name}
                        </p>
                        <p className="font-mono text-gray-400">
                            @{auth.admin.username}
                        </p>
                    </div>
                )}

                <Link
                    href={home()}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/10 hover:text-white"
                >
                    <ExternalLink className="size-3.5" />
                    <span>Lihat Storefront Publik</span>
                </Link>

                <Link
                    href={logout()}
                    method="post"
                    as="button"
                    onClick={() => router.flushAll()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/15 hover:text-red-200"
                >
                    <LogOut className="size-3.5" />
                    <span>Keluar Admin</span>
                </Link>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#F9FAFB] text-[#111827]">
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 md:block print:hidden">
                <div className="sticky top-0 h-screen">
                    <SidebarContent />
                </div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden print:hidden">
                    <div
                        className="fixed inset-0 bg-black/60"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 w-64 max-w-[80vw]">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="absolute top-4 right-3 rounded-md p-1 text-gray-300 hover:text-white"
                        >
                            <X className="size-5" />
                        </button>
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 md:hidden print:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm font-medium"
                    >
                        <Menu className="size-4" />
                        <span>Menu Admin</span>
                    </button>
                    <span className="font-heading text-sm font-bold">
                        USDA Manahan Admin
                    </span>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
