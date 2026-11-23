import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    index as productsIndex,
    store as productsStore,
    update as productsUpdate,
} from '@/routes/admin/products';
import type { Category, Product } from '@/types';

type Props = {
    product: Product | null;
    categories: Category[];
    sizeOptions: string[];
    conditionOptions: { value: string; label: string }[];
    suggestedSku: string;
};

export default function AdminProductForm({
    product,
    categories,
    sizeOptions,
    conditionOptions,
    suggestedSku,
}: Props) {
    const isEdit = product !== null;

    const { data, setData, post, processing, errors } = useForm<{
        _method?: string;
        category_id: string;
        sku: string;
        brand: string;
        name: string;
        price: string;
        stock: string;
        size_label: string;
        length_cm: string;
        width_cm: string;
        condition_grade: string;
        material: string;
        thickness: string;
        actual_color: string;
        sellers_note: string;
        image_front: File | null;
        image_back: File | null;
        image_tag: File | null;
    }>({
        ...(isEdit ? { _method: 'PUT' } : {}),
        category_id: String(product?.category_id ?? categories[0]?.id ?? ''),
        sku: product?.sku ?? suggestedSku,
        brand: product?.brand ?? '',
        name: product?.name ?? '',
        price: product ? String(product.price) : '',
        stock: product ? String(product.stock) : '1',
        size_label: product?.size_label ?? sizeOptions[2] ?? 'L',
        length_cm: product ? String(product.length_cm) : '',
        width_cm: product ? String(product.width_cm) : '',
        condition_grade: product?.condition_grade ?? '9/10',
        material: product?.material ?? '',
        thickness: product?.thickness ?? 'Sedang / Midweight',
        actual_color: product?.actual_color ?? '',
        sellers_note: product?.sellers_note ?? '',
        image_front: null,
        image_back: null,
        image_tag: null,
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const targetUrl = isEdit
            ? productsUpdate.url(product.id)
            : productsStore.url();

        post(targetUrl, {
            forceFormData: true,
        });
    }

    return (
        <>
            <Head
                title={isEdit ? `Edit ${product.name}` : 'Tambah Produk Baru'}
            />

            <div className="mx-auto max-w-4xl space-y-6">
                <div>
                    <Link
                        href={productsIndex()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#374151] hover:text-[#16A34A]"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Daftar Produk</span>
                    </Link>
                    <h1 className="mt-2 font-heading text-2xl font-extrabold text-[#111827]">
                        {isEdit
                            ? `Edit Produk: ${product.name}`
                            : 'Tambah Produk Thrift Baru'}
                    </h1>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-6"
                >
                    {/* Basic Info */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5 sm:col-span-2">
                            <Label htmlFor="name">Nama Produk *</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                required
                                placeholder="Contoh: Carhartt J97 Detroit Duck Work Jacket Olive"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="category_id">Kategori *</Label>
                            <select
                                id="category_id"
                                value={data.category_id}
                                onChange={(e) =>
                                    setData('category_id', e.target.value)
                                }
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={String(cat.id)}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.category_id} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="brand">Brand / Merek *</Label>
                            <Input
                                id="brand"
                                value={data.brand}
                                onChange={(e) =>
                                    setData('brand', e.target.value)
                                }
                                required
                                placeholder="Contoh: Carhartt, Champion, Nike"
                            />
                            <InputError message={errors.brand} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="sku">Kode SKU *</Label>
                            <Input
                                id="sku"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                required
                                className="font-mono uppercase"
                                placeholder="USDA-JKT-001"
                            />
                            <InputError message={errors.sku} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="price">Harga (Rp) *</Label>
                            <Input
                                id="price"
                                type="number"
                                min={1000}
                                value={data.price}
                                onChange={(e) =>
                                    setData('price', e.target.value)
                                }
                                required
                                placeholder="250000"
                            />
                            <InputError message={errors.price} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="stock">
                                Stok Tunggal (1 pcs / 0 Sold Out) *
                            </Label>
                            <select
                                id="stock"
                                value={data.stock}
                                onChange={(e) =>
                                    setData('stock', e.target.value)
                                }
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                            >
                                <option value="1">1 pcs (Tersedia)</option>
                                <option value="0">0 pcs (Sold Out)</option>
                            </select>
                            <InputError message={errors.stock} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="condition_grade">
                                Skor Kondisi *
                            </Label>
                            <select
                                id="condition_grade"
                                value={data.condition_grade}
                                onChange={(e) =>
                                    setData('condition_grade', e.target.value)
                                }
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                            >
                                {conditionOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.condition_grade} />
                        </div>
                    </div>

                    {/* Sizing & Technical */}
                    <div className="border-t border-[#E5E7EB] pt-5">
                        <h2 className="mb-3 font-heading text-sm font-bold text-[#111827] uppercase">
                            Pengukuran Aktual &amp; Spesifikasi Teknis
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="size_label">
                                    Ukuran Label *
                                </Label>
                                <select
                                    id="size_label"
                                    value={data.size_label}
                                    onChange={(e) =>
                                        setData('size_label', e.target.value)
                                    }
                                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                >
                                    {sizeOptions.map((sz) => (
                                        <option key={sz} value={sz}>
                                            {sz}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.size_label} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="length_cm">
                                    Panjang (cm) *
                                </Label>
                                <Input
                                    id="length_cm"
                                    type="number"
                                    min={20}
                                    max={200}
                                    value={data.length_cm}
                                    onChange={(e) =>
                                        setData('length_cm', e.target.value)
                                    }
                                    required
                                    placeholder="70"
                                />
                                <InputError message={errors.length_cm} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="width_cm">Lebar (cm) *</Label>
                                <Input
                                    id="width_cm"
                                    type="number"
                                    min={20}
                                    max={200}
                                    value={data.width_cm}
                                    onChange={(e) =>
                                        setData('width_cm', e.target.value)
                                    }
                                    required
                                    placeholder="58"
                                />
                                <InputError message={errors.width_cm} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="material">Bahan *</Label>
                                <Input
                                    id="material"
                                    value={data.material}
                                    onChange={(e) =>
                                        setData('material', e.target.value)
                                    }
                                    required
                                    placeholder="100% Cotton Fleece"
                                />
                                <InputError message={errors.material} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="thickness">Ketebalan *</Label>
                                <Input
                                    id="thickness"
                                    value={data.thickness}
                                    onChange={(e) =>
                                        setData('thickness', e.target.value)
                                    }
                                    required
                                    placeholder="Tebal / Heavyweight"
                                />
                                <InputError message={errors.thickness} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="actual_color">
                                    Warna Aktual *
                                </Label>
                                <Input
                                    id="actual_color"
                                    value={data.actual_color}
                                    onChange={(e) =>
                                        setData('actual_color', e.target.value)
                                    }
                                    required
                                    placeholder="Washed Charcoal"
                                />
                                <InputError message={errors.actual_color} />
                            </div>
                        </div>
                    </div>

                    {/* Seller's Note */}
                    <div className="grid gap-1.5">
                        <Label htmlFor="sellers_note">
                            Seller&apos;s Note (&ldquo;Jujur apa adanya&rdquo;)
                            *
                        </Label>
                        <textarea
                            id="sellers_note"
                            rows={4}
                            value={data.sellers_note}
                            onChange={(e) =>
                                setData('sellers_note', e.target.value)
                            }
                            required
                            placeholder="Jelaskan kondisi kain, fading, resleting/kancing, minus/defect (jika ada), serta status laundry & steam."
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <InputError message={errors.sellers_note} />
                    </div>

                    {/* Photos */}
                    <div className="border-t border-[#E5E7EB] pt-5">
                        <h2 className="mb-3 font-heading text-sm font-bold text-[#111827] uppercase">
                            Foto Produk Multi-Sudut
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2 rounded-xl border border-[#E5E7EB] p-3">
                                <Label htmlFor="image_front">
                                    Foto Depan {isEdit ? '(Opsional)' : '*'}
                                </Label>
                                {product?.image_front_url && (
                                    <img
                                        src={product.image_front_url}
                                        alt="Preview Depan"
                                        className="h-32 w-full rounded-lg bg-[#F9FAFB] object-cover"
                                    />
                                )}
                                <input
                                    id="image_front"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    required={!isEdit}
                                    onChange={(e) =>
                                        setData(
                                            'image_front',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="block w-full text-xs"
                                />
                                <InputError message={errors.image_front} />
                            </div>

                            <div className="space-y-2 rounded-xl border border-[#E5E7EB] p-3">
                                <Label htmlFor="image_back">
                                    Foto Belakang (Opsional)
                                </Label>
                                {product?.image_back_url && (
                                    <img
                                        src={product.image_back_url}
                                        alt="Preview Belakang"
                                        className="h-32 w-full rounded-lg bg-[#F9FAFB] object-cover"
                                    />
                                )}
                                <input
                                    id="image_back"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setData(
                                            'image_back',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="block w-full text-xs"
                                />
                                <InputError message={errors.image_back} />
                            </div>

                            <div className="space-y-2 rounded-xl border border-[#E5E7EB] p-3">
                                <Label htmlFor="image_tag">
                                    Foto Neck / Wash Tag (Opsional)
                                </Label>
                                {product?.image_tag_url && (
                                    <img
                                        src={product.image_tag_url}
                                        alt="Preview Tag"
                                        className="h-32 w-full rounded-lg bg-[#F9FAFB] object-cover"
                                    />
                                )}
                                <input
                                    id="image_tag"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        setData(
                                            'image_tag',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="block w-full text-xs"
                                />
                                <InputError message={errors.image_tag} />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#E5E7EB] pt-5">
                        <Link
                            href={productsIndex()}
                            className="rounded-xl border border-[#E5E7EB] px-5 py-2.5 text-sm font-semibold text-[#374151] hover:bg-gray-50"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#14532D] disabled:opacity-60"
                        >
                            {processing ? (
                                <Spinner />
                            ) : (
                                <Save className="size-4" />
                            )}
                            <span>
                                {isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
