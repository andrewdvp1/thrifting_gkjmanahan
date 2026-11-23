import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[#F9FAFB] p-6 text-[#111827] md:p-10">
            <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-3">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex size-11 items-center justify-center rounded-xl bg-[#16A34A] font-heading text-base font-extrabold text-white">
                                UM
                            </div>
                            <span className="font-heading text-sm font-bold tracking-wide text-[#111827] uppercase">
                                USDA Manahan
                            </span>
                        </Link>

                        <div className="space-y-1.5 text-center">
                            <h1 className="font-heading text-xl font-extrabold text-[#111827]">
                                {title}
                            </h1>
                            <p className="text-center text-sm text-[#374151]">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
