import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Copy,
    KeyRound,
    LogOut,
    MapPin,
    Package,
    Truck,
    User as UserIcon,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTimeId, formatRupiah, orderStatusMeta } from '@/lib/format';
import { logout } from '@/routes';
import { update as updatePassword } from '@/routes/account/password';
import { update as updateProfile } from '@/routes/account/profile';
import { index as catalogIndex } from '@/routes/catalog';
import { show as orderShow } from '@/routes/orders';
import type { Auth, Order, OrderStatus } from '@/types';

type Props = {
    orders: Order[];
    hasPassword: boolean;
    activeTab: string;
};

export default function AccountIndex({
    orders,
    hasPassword,
    activeTab: initialTab,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const user = auth.user!;

    const [tab, setTab] = useState<'pesanan' | 'profil' | 'password'>(
        initialTab === 'profil' || initialTab === 'password'
            ? initialTab
            : 'pesanan',
    );
    const [statusFilter, setStatusFilter] = useState<'semua' | OrderStatus>(
        'semua',
    );
    const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);

    const initials = user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const profileForm = useForm({
        name: user.name,
        email: user.email,
        whatsapp: user.whatsapp ?? '',
        address: user.address ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function handleProfileSubmit(e: FormEvent) {
        e.preventDefault();
        profileForm.patch(updateProfile.url(), { preserveScroll: true });
    }

    function handlePasswordSubmit(e: FormEvent) {
        e.preventDefault();
        passwordForm.put(updatePassword.url(), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    }

    const filteredOrders =
        statusFilter === 'semua'
            ? orders
            : orders.filter((o) => o.order_status === statusFilter);

    const statusTabs: { value: 'semua' | OrderStatus; label: string }[] = [
        { value: 'semua', label: 'Semua' },
        { value: 'menunggu_pembayaran', label: 'Menunggu Pembayaran' },
        { value: 'sedang_dikemas', label: 'Sedang Dikemas' },
        { value: 'dalam_pengiriman', label: 'Dalam Pengiriman' },
        { value: 'selesai', label: 'Selesai' },
        { value: 'dibatalkan', label: 'Dibatalkan' },
    ];

    return (
        <>
            <Head title="Akun & Pesanan Kamu" />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                {/* User Identity Header */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                    <div className="flex items-center gap-4">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#16A34A] font-heading text-lg font-extrabold text-white">
                            {initials}
                        </div>
                        <div>
                            <h1 className="font-heading text-xl font-extrabold text-[#111827]">
                                {user.name}
                            </h1>
                            <p className="text-sm text-[#374151]">
                                {user.email}
                                {user.whatsapp ? (
                                    <span className="ml-2 font-mono text-xs text-[#16A34A]">
                                        · {user.whatsapp}
                                    </span>
                                ) : null}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        onClick={() => router.flushAll()}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#DC2626] transition hover:bg-red-50"
                    >
                        <LogOut className="size-4" />
                        <span>Logout</span>
                    </Link>
                </div>

                {/* Main Navigation Tabs */}
                <div className="mb-6 flex gap-2 overflow-x-auto border-b border-[#E5E7EB] pb-3">
                    <button
                        type="button"
                        onClick={() => setTab('pesanan')}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === 'pesanan'
                                ? 'bg-[#111827] text-white'
                                : 'bg-white text-[#374151] hover:bg-gray-100'
                        }`}
                    >
                        <Package className="size-4" />
                        <span>Pesanan Kamu ({orders.length})</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('profil')}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === 'profil'
                                ? 'bg-[#111827] text-white'
                                : 'bg-white text-[#374151] hover:bg-gray-100'
                        }`}
                    >
                        <UserIcon className="size-4" />
                        <span>Profil &amp; Buku Alamat</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('password')}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === 'password'
                                ? 'bg-[#111827] text-white'
                                : 'bg-white text-[#374151] hover:bg-gray-100'
                        }`}
                    >
                        <KeyRound className="size-4" />
                        <span>Ubah Password</span>
                    </button>
                </div>

                {/* Tab 1: Orders History */}
                {tab === 'pesanan' && (
                    <div className="space-y-5">
                        <div className="flex flex-wrap gap-2">
                            {statusTabs.map((st) => (
                                <button
                                    key={st.value}
                                    type="button"
                                    onClick={() => setStatusFilter(st.value)}
                                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                        statusFilter === st.value
                                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                                            : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]'
                                    }`}
                                >
                                    {st.label}
                                </button>
                            ))}
                        </div>

                        {filteredOrders.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-14 text-center">
                                <p className="font-heading text-base font-bold text-[#111827]">
                                    Belum ada pesanan pada kategori ini
                                </p>
                                <Link
                                    href={catalogIndex()}
                                    className="mt-4 inline-flex rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
                                >
                                    Belanja Sekarang
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredOrders.map((order) => {
                                    const meta = orderStatusMeta(
                                        order.order_status,
                                    );
                                    return (
                                        <div
                                            key={order.id}
                                            className="rounded-2xl border border-[#E5E7EB] bg-white p-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <span className="font-mono text-sm font-bold text-[#111827]">
                                                        {order.order_code}
                                                    </span>
                                                    <span
                                                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-[#374151]">
                                                    {formatDateTimeId(
                                                        order.created_at,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="mt-4 space-y-2.5">
                                                {order.items.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="flex items-center justify-between gap-3"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            {item.product && (
                                                                <img
                                                                    src={
                                                                        item
                                                                            .product
                                                                            .image_front_url
                                                                    }
                                                                    alt={
                                                                        item
                                                                            .product
                                                                            .name
                                                                    }
                                                                    className="size-12 rounded-lg border border-[#E5E7EB] object-cover"
                                                                />
                                                            )}
                                                            <div>
                                                                <p className="text-sm font-bold text-[#111827]">
                                                                    {item
                                                                        .product
                                                                        ?.name ??
                                                                        'Produk Thrift'}
                                                                </p>
                                                                <p className="font-mono text-xs text-gray-500">
                                                                    {item
                                                                        .product
                                                                        ?.sku ??
                                                                        '-'}{' '}
                                                                    · Size{' '}
                                                                    {
                                                                        item
                                                                            .product
                                                                            ?.size_label
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className="font-mono text-xs font-bold text-[#111827]">
                                                            {formatRupiah(
                                                                item.price_at_purchase,
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7EB] pt-3">
                                                <div>
                                                    <span className="text-xs text-[#374151]">
                                                        Total QRIS (
                                                        {
                                                            order.shipping_method_label
                                                        }
                                                        )
                                                    </span>
                                                    <p className="font-heading text-lg font-extrabold text-[#16A34A]">
                                                        {formatRupiah(
                                                            order.total_amount,
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    {order.order_status ===
                                                        'menunggu_pembayaran' && (
                                                        <Link
                                                            href={orderShow(
                                                                order.order_code,
                                                            )}
                                                            className="rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#14532D]"
                                                        >
                                                            Lihat Pembayaran
                                                        </Link>
                                                    )}

                                                    {order.order_status ===
                                                        'dalam_pengiriman' &&
                                                        order.tracking_number && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setTrackingOrder(
                                                                        order,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#DCFCE7] px-4 py-2 text-xs font-bold text-[#14532D] transition hover:bg-[#16A34A] hover:text-white"
                                                            >
                                                                <Truck className="size-3.5" />
                                                                <span>
                                                                    Lacak Resi
                                                                </span>
                                                            </button>
                                                        )}

                                                    {order.order_status !==
                                                        'menunggu_pembayaran' && (
                                                        <Link
                                                            href={orderShow(
                                                                order.order_code,
                                                            )}
                                                            className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#111827] transition hover:border-[#111827]"
                                                        >
                                                            Detail Pesanan
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 2: Profile & Address Book */}
                {tab === 'profil' && (
                    <form
                        onSubmit={handleProfileSubmit}
                        className="max-w-2xl space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6"
                    >
                        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
                            <MapPin className="size-4 text-[#16A34A]" />
                            <h2 className="font-heading text-base font-bold text-[#111827]">
                                Edit Profil &amp; Buku Alamat Pengiriman
                            </h2>
                        </div>

                        <div className="grid gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama Lengkap</Label>
                                <Input
                                    id="name"
                                    value={profileForm.data.name}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={profileForm.errors.name} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="email">Alamat Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'email',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={profileForm.errors.email}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="whatsapp">
                                    Nomor WhatsApp Aktif
                                </Label>
                                <Input
                                    id="whatsapp"
                                    type="tel"
                                    value={profileForm.data.whatsapp}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'whatsapp',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={profileForm.errors.whatsapp}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="address">
                                    Buku Alamat Utama (Otomatis Terisi saat
                                    Checkout)
                                </Label>
                                <textarea
                                    id="address"
                                    rows={3}
                                    value={profileForm.data.address}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'address',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jalan, No. Rumah, Kecamatan, Kota, Kode Pos"
                                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                />
                                <InputError
                                    message={profileForm.errors.address}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D] disabled:opacity-60"
                        >
                            {profileForm.processing && <Spinner />}
                            <span>Simpan Perubahan</span>
                        </button>
                    </form>
                )}

                {/* Tab 3: Change Password */}
                {tab === 'password' && (
                    <form
                        onSubmit={handlePasswordSubmit}
                        className="max-w-xl space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6"
                    >
                        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
                            <KeyRound className="size-4 text-[#16A34A]" />
                            <h2 className="font-heading text-base font-bold text-[#111827]">
                                {hasPassword
                                    ? 'Ubah Password Akun'
                                    : 'Atur Password Login'}
                            </h2>
                        </div>

                        <div className="grid gap-4">
                            {hasPassword && (
                                <div className="grid gap-1.5">
                                    <Label htmlFor="current_password">
                                        Password Lama
                                    </Label>
                                    <PasswordInput
                                        id="current_password"
                                        value={
                                            passwordForm.data.current_password
                                        }
                                        onChange={(e) =>
                                            passwordForm.setData(
                                                'current_password',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={
                                            passwordForm.errors.current_password
                                        }
                                    />
                                </div>
                            )}

                            <div className="grid gap-1.5">
                                <Label htmlFor="new_password">
                                    Password Baru (Min. 8 karakter)
                                </Label>
                                <PasswordInput
                                    id="new_password"
                                    value={passwordForm.data.password}
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={passwordForm.errors.password}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="password_confirmation">
                                    Konfirmasi Password Baru
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    value={
                                        passwordForm.data.password_confirmation
                                    }
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={
                                        passwordForm.errors
                                            .password_confirmation
                                    }
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D] disabled:opacity-60"
                        >
                            {passwordForm.processing && <Spinner />}
                            <span>Perbarui Password</span>
                        </button>
                    </form>
                )}
            </div>

            {/* Tracking Number Dialog */}
            <Dialog
                open={trackingOrder !== null}
                onOpenChange={(open) => !open && setTrackingOrder(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Informasi Resi Pengiriman</DialogTitle>
                        <DialogDescription>
                            Pesanan{' '}
                            <span className="font-mono font-bold">
                                {trackingOrder?.order_code}
                            </span>{' '}
                            telah diserahkan ke kurir.
                        </DialogDescription>
                    </DialogHeader>
                    {trackingOrder && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                                <div>
                                    <p className="text-xs text-[#374151]">
                                        Nomor Resi
                                    </p>
                                    <p className="font-mono text-lg font-bold text-[#111827]">
                                        {trackingOrder.tracking_number}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        void navigator.clipboard?.writeText(
                                            trackingOrder.tracking_number ?? '',
                                        );
                                        toast.success('Nomor resi disalin.');
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold hover:border-[#16A34A]"
                                >
                                    <Copy className="size-3.5" />
                                    <span>Salin</span>
                                </button>
                            </div>
                            <p className="text-xs text-[#374151]">
                                Metode:{' '}
                                <strong>
                                    {trackingOrder.shipping_method_label}
                                </strong>
                                <br />
                                Tujuan: {trackingOrder.shipping_address}
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
