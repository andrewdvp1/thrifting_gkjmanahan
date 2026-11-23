export type Category = {
    id: number;
    name: string;
    slug: string;
    available_products_count?: number;
};

export type ProductStatus = 'available' | 'reserved' | 'sold';
export type ConditionGrade = '9.5/10' | '9/10' | '8/10';
export type SizeLabel = 'S' | 'M' | 'L' | 'XL' | 'Oversize';
export type ShippingMethod = 'regular' | 'instant' | 'pickup';
export type PaymentStatus = 'unpaid' | 'approved' | 'rejected';
export type OrderStatus =
    | 'menunggu_pembayaran'
    | 'sedang_dikemas'
    | 'dalam_pengiriman'
    | 'selesai'
    | 'dibatalkan';

export type Product = {
    id: number;
    category_id: number;
    category?: Category;
    sku: string;
    brand: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    size_label: SizeLabel;
    length_cm: number;
    width_cm: number;
    condition_grade: ConditionGrade;
    condition_label?: string;
    material: string;
    thickness: string;
    actual_color: string;
    sellers_note: string;
    image_front: string;
    image_back: string | null;
    image_tag: string | null;
    image_front_url: string;
    image_back_url: string | null;
    image_tag_url: string | null;
    status: ProductStatus;
    status_label?: string;
    created_at: string;
    updated_at: string;
};

export type OrderItem = {
    id: number;
    order_id: number;
    product_id: number;
    price_at_purchase: number;
    product?: Product;
};

export type Order = {
    id: number;
    order_code: string;
    user_id: number;
    user?: {
        id: number;
        name: string;
        email: string;
        whatsapp?: string | null;
    };
    recipient_name: string;
    recipient_whatsapp: string;
    shipping_address: string;
    shipping_method: ShippingMethod;
    shipping_method_label?: string;
    shipping_cost: number;
    subtotal: number;
    total_amount: number;
    payment_method: string;
    payment_proof: string | null;
    payment_proof_url?: string | null;
    payment_status: PaymentStatus;
    payment_status_label?: string;
    order_status: OrderStatus;
    order_status_label?: string;
    tracking_number: string | null;
    approved_by: number | null;
    approved_at: string | null;
    expires_at: string | null;
    created_at: string;
    updated_at: string;
    items: OrderItem[];
    whatsapp_confirm_url?: string;
};

export type StoreInfo = {
    name: string;
    tagline: string;
    location: string;
    short_location: string;
    hours: string;
    whatsapp: string;
    whatsapp_display: string;
    instagram: string;
    email: string;
    qris_image: string;
    qris_merchant_name: string;
    qris_nmid: string;
};

export type CartShared = {
    count: number;
    productIds: number[];
};
