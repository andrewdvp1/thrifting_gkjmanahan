import { Head, useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { update as updateAdminPassword } from '@/routes/admin/settings/password';
import type { Admin } from '@/types';

type Props = {
    admin: Admin;
};

export default function AdminSettings({ admin }: Props) {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        put(updateAdminPassword.url(), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <>
            <Head title="Pengaturan Password Admin" />

            <div className="mx-auto max-w-2xl space-y-6">
                <div>
                    <p className="text-xs font-bold tracking-wider text-[#16A34A] uppercase">
                        Keamanan Akun Administrator
                    </p>
                    <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#111827]">
                        Pengaturan Akun Admin
                    </h1>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-[#111827] text-[#16A34A]">
                        <ShieldCheck className="size-6" />
                    </div>
                    <div>
                        <p className="font-heading text-base font-bold text-[#111827]">
                            {admin.name}
                        </p>
                        <p className="font-mono text-xs text-[#374151]">
                            @{admin.username} · {admin.email}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6"
                >
                    <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
                        <KeyRound className="size-4 text-[#16A34A]" />
                        <h2 className="font-heading text-base font-bold text-[#111827]">
                            Ubah Password Administrator
                        </h2>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="current_password">
                            Password Lama Admin
                        </Label>
                        <PasswordInput
                            id="current_password"
                            value={data.current_password}
                            onChange={(e) =>
                                setData('current_password', e.target.value)
                            }
                            required
                            placeholder="Masukkan password admin saat ini"
                        />
                        <InputError message={errors.current_password} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="password">
                            Password Baru (Minimal 8 karakter)
                        </Label>
                        <PasswordInput
                            id="password"
                            value={data.password}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            required
                            placeholder="Password baru"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="password_confirmation">
                            Konfirmasi Password Baru
                        </Label>
                        <PasswordInput
                            id="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            required
                            placeholder="Ulangi password baru"
                        />
                        <InputError message={errors.password_confirmation} />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D] disabled:opacity-60"
                    >
                        {processing && <Spinner />}
                        <span>Simpan Password Baru</span>
                    </button>
                </form>
            </div>
        </>
    );
}
