<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Models\User;
use App\Support\PhoneHelper;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $normalizedInput = [
            'name' => trim((string) ($input['name'] ?? '')),
            'email' => Str::lower(trim((string) ($input['email'] ?? ''))),
            'whatsapp' => PhoneHelper::normalize((string) ($input['whatsapp'] ?? '')),
            'password' => $input['password'] ?? '',
            'password_confirmation' => $input['password_confirmation'] ?? '',
        ];

        Validator::make($normalizedInput, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)],
            'whatsapp' => ['required', 'string', 'min:9', 'max:20', Rule::unique(User::class)],
            'password' => $this->passwordRules(),
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.unique' => 'Email ini sudah terdaftar.',
            'whatsapp.required' => 'Nomor WhatsApp aktif wajib diisi.',
            'whatsapp.min' => 'Nomor WhatsApp minimal 9 digit.',
            'whatsapp.unique' => 'Nomor WhatsApp ini sudah terdaftar.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ])->validate();

        return User::query()->create([
            'name' => $normalizedInput['name'],
            'email' => $normalizedInput['email'],
            'whatsapp' => $normalizedInput['whatsapp'],
            'password' => $normalizedInput['password'],
        ]);
    }
}
