<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminLoginRequest;
use App\Models\Admin;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::guard('admin')->check()) {
            return to_route('admin.dashboard');
        }

        return Inertia::render('admin/login');
    }

    public function login(AdminLoginRequest $request): RedirectResponse
    {
        $login = trim((string) $request->validated('login'));
        $password = (string) $request->validated('password');
        $remember = $request->boolean('remember');

        $admin = Admin::query()
            ->where('username', $login)
            ->orWhereRaw('LOWER(email) = ?', [Str::lower($login)])
            ->first();

        if ($admin === null || ! Hash::check($password, $admin->password)) {
            throw ValidationException::withMessages([
                'login' => 'Username/Email atau password administrator tidak sesuai.',
            ]);
        }

        Auth::guard('admin')->login($admin, $remember);
        $request->session()->regenerate();

        return to_route('admin.dashboard');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('admin')->logout();
        $request->session()->regenerateToken();

        return to_route('admin.login');
    }
}
