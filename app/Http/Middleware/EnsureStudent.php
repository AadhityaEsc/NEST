<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStudent
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {
        if (!$request->user()) {
            abort(401, 'Authentication required.');
        }

        if ($request->user()->role !== 'student') {
            abort(403, 'NEST is exclusively available to students.');
        }

        return $next($request);
    }
}
