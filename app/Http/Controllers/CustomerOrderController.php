<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Requests\UploadPaymentProofRequest;
use App\Models\Order;
use App\Support\PhoneHelper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CustomerOrderController extends Controller
{
    public function show(Request $request, Order $order): Response
    {
        abort_unless($order->user_id === $request->user('web')?->id, 403);

        $order->load(['items.product.category']);

        $storeWhatsapp = PhoneHelper::toWhatsappInternational((string) config('store.whatsapp'));
        $formattedTotal = number_format($order->total_amount, 0, ',', '.');
        $waText = rawurlencode("Halo Admin USDA Manahan, saya ingin konfirmasi pembayaran QRIS untuk pesanan {$order->order_code} sejumlah Rp {$formattedTotal}. Terima kasih.");

        return Inertia::render('orders/show', [
            'order' => [
                ...$order->toArray(),
                'shipping_method_label' => $order->shipping_method->label(),
                'order_status_label' => $order->order_status->label(),
                'payment_status_label' => $order->payment_status->label(),
                'payment_proof_url' => $order->payment_proof !== null
                    ? route('orders.proof', ['order' => $order->order_code])
                    : null,
                'whatsapp_confirm_url' => "https://wa.me/{$storeWhatsapp}?text={$waText}",
            ],
        ]);
    }

    public function uploadProof(UploadPaymentProofRequest $request, Order $order): RedirectResponse
    {
        abort_unless($order->user_id === $request->user('web')?->id, 403);

        if ($order->order_status !== OrderStatus::MenungguPembayaran) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Bukti pembayaran hanya dapat diunggah saat pesanan menunggu pembayaran.',
            ]);

            return back();
        }

        if ($order->payment_proof !== null && Storage::disk('local')->exists($order->payment_proof)) {
            Storage::disk('local')->delete($order->payment_proof);
        }

        $path = $request->file('payment_proof')->store('payment-proofs', 'local');

        $order->update([
            'payment_proof' => $path,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi Admin.',
        ]);

        return back();
    }

    public function proof(Request $request, Order $order): StreamedResponse
    {
        abort_unless($order->user_id === $request->user('web')?->id, 403);
        abort_if($order->payment_proof === null || ! Storage::disk('local')->exists($order->payment_proof), 404);

        return Storage::disk('local')->response($order->payment_proof);
    }
}
