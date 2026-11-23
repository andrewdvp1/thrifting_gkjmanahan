import { Form, Head } from '@inertiajs/react';
import { Lock, ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store as adminLoginStore } from '@/routes/admin/login';

export default function AdminLogin() {
    return (
        <>
            <Head title="Administrator Login" />

            <div className="flex min-h-svh flex-col items-center justify-center bg-[#111827] p-6 text-white">
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 text-[#111827] shadow-xl">
                    <div className="mb-6 flex flex-col items-center text-center">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-[#111827] text-[#16A34A]">
                            <ShieldCheck className="size-6" />
                        </div>
                        <h1 className="mt-4 font-heading text-xl font-extrabold text-[#111827]">
                            Portal Administrator
                        </h1>
                        <p className="mt-1 text-sm text-[#374151]">
                            USDA Manahan · Akses Terisolasi Khusus Pengelola
                        </p>
                    </div>

                    <Form
                        {...adminLoginStore.form()}
                        resetOnSuccess={['password']}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="login">
                                        Username atau Email Admin
                                    </Label>
                                    <Input
                                        id="login"
                                        type="text"
                                        name="login"
                                        required
                                        autoFocus
                                        autoComplete="username"
                                        placeholder="admin atau admin@usdamanahan.id"
                                    />
                                    <InputError message={errors.login} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="password">
                                        Password Admin
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoComplete="current-password"
                                        placeholder="Masukkan password admin"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="flex items-center space-x-2.5">
                                    <Checkbox id="remember" name="remember" />
                                    <Label
                                        htmlFor="remember"
                                        className="text-sm font-normal text-[#374151]"
                                    >
                                        Pertahankan sesi admin
                                    </Label>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-2 h-10 w-full bg-[#111827] font-semibold text-white hover:bg-[#16A34A]"
                                >
                                    {processing ? (
                                        <Spinner />
                                    ) : (
                                        <Lock className="size-4" />
                                    )}
                                    <span>Masuk Panel Admin</span>
                                </Button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </>
    );
}
