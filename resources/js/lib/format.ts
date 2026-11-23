import type { ConditionGrade, OrderStatus } from '@/types/store';

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDateTimeId(
    dateString: string | null | undefined,
): string {
    if (!dateString) {
        return '-';
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function formatDateId(dateString: string | null | undefined): string {
    if (!dateString) {
        return '-';
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export function conditionGradeLabel(grade: ConditionGrade): string {
    switch (grade) {
        case '9.5/10':
            return 'Like New (9.5/10)';
        case '9/10':
            return 'Very Good (9/10)';
        case '8/10':
            return 'Good with Minor Defect (8/10)';
    }
}

export function orderStatusMeta(status: OrderStatus): {
    label: string;
    badgeClass: string;
} {
    switch (status) {
        case 'menunggu_pembayaran':
            return {
                label: 'Menunggu Pembayaran',
                badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
            };
        case 'sedang_dikemas':
            return {
                label: 'Sedang Dikemas',
                badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
            };
        case 'dalam_pengiriman':
            return {
                label: 'Dalam Pengiriman',
                badgeClass: 'bg-[#DCFCE7] text-[#14532D] border-[#16A34A]/30',
            };
        case 'selesai':
            return {
                label: 'Selesai',
                badgeClass: 'bg-[#111827] text-white border-[#111827]',
            };
        case 'dibatalkan':
            return {
                label: 'Dibatalkan',
                badgeClass: 'bg-red-100 text-[#DC2626] border-red-300',
            };
    }
}
