<?php

namespace App\Http\Controllers;

use App\Http\Requests\AccountPasswordUpdateRequest;
use App\Http\Requests\AccountProfileUpdateRequest;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user('web');
        abort_if($user === null, 403);

        $orders = $user->orders()
            ->with(['items.product.category'])
            ->latest('created_at')
            ->get()
            ->map(fn (Order $order): array => [
                ...$order->toArray(),
                'shipping_method_label' => $order->shipping_method->shortLabel(),
                'order_status_label' => $order->order_status->label(),
                'payment_status_label' => $order->payment_status->label(),
            ]);

        return Inertia::render('account/index', [
            'orders' => $orders,
            'hasPassword' => $user->password !== null,
            'activeTab' => (string) $request->query('tab', 'pesanan'),
        ]);
    }

    public function updateProfile(AccountProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user('web');
        abort_if($user === null, 403);

        $user->fill($request->validated());

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Profil & alamat pengiriman berhasil diperbarui.',
        ]);

        return back();
    }

    public function updatePassword(AccountPasswordUpdateRequest $request): RedirectResponse
    {
        $user = $request->user('web');
        abort_if($user === null, 403);

        $user->update([
            'password' => $request->validated('password'),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Password akun berhasil diperbarui.',
        ]);

        return back();
    }
}
