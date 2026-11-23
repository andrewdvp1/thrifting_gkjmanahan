<?php

namespace App\Http\Requests;

use App\Enums\ShippingMethod;
use App\Support\PhoneHelper;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCheckoutRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('recipient_whatsapp'))) {
            $this->merge([
                'recipient_whatsapp' => PhoneHelper::normalize($this->input('recipient_whatsapp')),
            ]);
        }

        if ($this->input('shipping_method') === ShippingMethod::Pickup->value && trim((string) $this->input('shipping_address')) === '') {
            $this->merge([
                'shipping_address' => 'Ambil di Toko — '.config('store.location'),
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'recipient_name' => ['required', 'string', 'max:255'],
            'recipient_whatsapp' => ['required', 'string', 'min:9', 'max:20'],
            'shipping_method' => ['required', Rule::enum(ShippingMethod::class)],
            'shipping_address' => ['required', 'string', 'min:5', 'max:1000'],
            'save_address' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'recipient_name.required' => 'Nama penerima wajib diisi.',
            'recipient_whatsapp.required' => 'Nomor WhatsApp aktif penerima wajib diisi.',
            'recipient_whatsapp.min' => 'Nomor WhatsApp minimal 9 digit.',
            'shipping_method.required' => 'Pilih metode pengiriman.',
            'shipping_address.required' => 'Alamat pengiriman lengkap wajib diisi.',
            'shipping_address.min' => 'Alamat pengiriman minimal 5 karakter.',
        ];
    }
}
