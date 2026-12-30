<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckAccount
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->hasSession() && $request->user()?->disabled_at) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json(['message' => 'Account disabled.'], 401);
        }

        return $next($request);
    }
}
