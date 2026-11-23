<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminAuthenticated
{
    /**
     * Ensure only authenticated administrators can access protected admin routes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::guard('admin')->check()) {
            if (Auth::guard('web')->check()) {
                abort(403, 'Akses ditolak. Halaman ini khusus untuk Administrator.');
            }

            return redirect()->route('admin.login');
        }

        return $next($request);
    }
}
