<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Inertia;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        $clientId = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');

        if (! is_string($clientId) || $clientId === '' || ! is_string($clientSecret) || $clientSecret === '') {
            Inertia::flash('toast', [
                'type' => 'info',
                'message' => 'Login Google belum dikonfigurasi pada environment ini. Silakan login atau daftar menggunakan Email / WhatsApp.',
            ]);

            return redirect()->route('login')->with('status', 'Google OAuth belum dikonfigurasi (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET kosong). Gunakan Email / WhatsApp untuk masuk.');
        }

        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);

        $redirectUri = url((string) config('services.google.redirect', '/auth/google/callback'));

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]);

        return redirect()->away('https://accounts.google.com/o/oauth2/v2/auth?'.$query);
    }

    public function callback(Request $request, CartService $cartService): RedirectResponse
    {
        $expectedState = $request->session()->pull('google_oauth_state');
        $state = $request->query('state');
        $code = $request->query('code');

        if (! is_string($expectedState) || ! is_string($state) || ! hash_equals($expectedState, $state) || ! is_string($code) || $code === '') {
            return redirect()->route('login')->with('status', 'Autentikasi Google dibatalkan atau tidak valid.');
        }

        $redirectUri = url((string) config('services.google.redirect', '/auth/google/callback'));

        $tokenResponse = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'redirect_uri' => $redirectUri,
            'grant_type' => 'authorization_code',
        ]);

        if (! $tokenResponse->successful()) {
            return redirect()->route('login')->with('status', 'Gagal memverifikasi token Google. Silakan coba lagi.');
        }

        $accessToken = $tokenResponse->json('access_token');
        if (! is_string($accessToken) || $accessToken === '') {
            return redirect()->route('login')->with('status', 'Token akses Google tidak valid.');
        }

        $profileResponse = Http::withToken($accessToken)->get('https://openidconnect.googleapis.com/v1/userinfo');

        if (! $profileResponse->successful()) {
            return redirect()->route('login')->with('status', 'Gagal mengambil profil akun Google.');
        }

        $googleId = (string) $profileResponse->json('sub', '');
        $email = Str::lower(trim((string) $profileResponse->json('email', '')));
        $name = trim((string) $profileResponse->json('name', 'Pelanggan USDA'));

        if ($googleId === '' || $email === '') {
            return redirect()->route('login')->with('status', 'Data email Google tidak tersedia.');
        }

        $user = User::query()
            ->where('google_id', $googleId)
            ->orWhereRaw('LOWER(email) = ?', [$email])
            ->first();

        if ($user === null) {
            $user = User::query()->create([
                'name' => $name !== '' ? $name : 'Pelanggan USDA',
                'email' => $email,
                'google_id' => $googleId,
                'email_verified_at' => now(),
                'password' => null,
            ]);
        } else {
            $user->forceFill([
                'google_id' => $googleId,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        Auth::guard('web')->login($user, true);
        $request->session()->regenerate();
        $cartService->mergeSessionCartToUser($user);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Selamat datang, {$user->name}!",
        ]);

        return redirect()->intended(route('account.index'));
    }
}
