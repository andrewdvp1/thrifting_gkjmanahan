<?php

namespace App\Http\Middleware;

use App\Services\CartService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    public function __construct(private readonly CartService $cartService) {}

    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $customer = $request->user('web');
        $cartProductIds = $this->cartService->getProductIds($customer);

        return [
            ...parent::share($request),
            'name' => config('store.name', config('app.name')),
            'store' => [
                'name' => config('store.name'),
                'tagline' => config('store.tagline'),
                'location' => config('store.location'),
                'short_location' => config('store.short_location'),
                'hours' => config('store.hours'),
                'whatsapp' => config('store.whatsapp'),
                'whatsapp_display' => config('store.whatsapp_display'),
                'instagram' => config('store.instagram'),
                'email' => config('store.email'),
                'qris_image' => config('store.qris_image'),
                'qris_merchant_name' => config('store.qris_merchant_name'),
                'qris_nmid' => config('store.qris_nmid'),
            ],
            'auth' => [
                'user' => $customer,
                'admin' => Auth::guard('admin')->user(),
            ],
            'cart' => [
                'count' => count($cartProductIds),
                'productIds' => $cartProductIds,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
