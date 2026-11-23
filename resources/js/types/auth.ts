export type User = {
    id: number;
    name: string;
    email: string;
    whatsapp?: string | null;
    google_id?: string | null;
    address?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Admin = {
    id: number;
    name: string;
    username: string;
    email: string;
    created_at: string;
    updated_at: string;
};

export type Auth = {
    user: User | null;
    admin?: Admin | null;
};
