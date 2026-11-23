<?php

namespace App\Http\Requests\Admin;

use App\Enums\ConditionGrade;
use App\Enums\SizeLabel;
use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('sku'))) {
            $this->merge(['sku' => strtoupper(trim($this->input('sku')))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Product|null $product */
        $product = $this->route('product');

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'sku' => ['required', 'string', 'max:50', Rule::unique(Product::class)->ignore($product?->id)],
            'brand' => ['required', 'string', 'max:120'],
            'name' => ['required', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:1000', 'max:100000000'],
            'stock' => ['required', 'integer', 'in:0,1'],
            'size_label' => ['required', Rule::enum(SizeLabel::class)],
            'length_cm' => ['required', 'integer', 'min:20', 'max:200'],
            'width_cm' => ['required', 'integer', 'min:20', 'max:200'],
            'condition_grade' => ['required', Rule::enum(ConditionGrade::class)],
            'material' => ['required', 'string', 'max:255'],
            'thickness' => ['required', 'string', 'max:120'],
            'actual_color' => ['required', 'string', 'max:120'],
            'sellers_note' => ['required', 'string', 'max:3000'],
            'image_front' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'image_back' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'image_tag' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }
}
