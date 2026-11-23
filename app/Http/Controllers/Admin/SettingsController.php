<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminPasswordUpdateRequest;
use App\Models\Admin;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(): Response
    {
        /** @var Admin|null $admin */
        $admin = Auth::guard('admin')->user();
        abort_if($admin === null, 403);

        return Inertia::render('admin/settings', [
            'admin' => $admin,
        ]);
    }

    public function updatePassword(AdminPasswordUpdateRequest $request): RedirectResponse
    {
        /** @var Admin|null $admin */
        $admin = Auth::guard('admin')->user();
        abort_if($admin === null, 403);

        $admin->update([
            'password' => $request->validated('password'),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Password administrator berhasil diperbarui.',
        ]);

        return back();
    }
}
