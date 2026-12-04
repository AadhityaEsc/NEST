<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\University;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        $universities = University::orderBy('name')->get();

        return Inertia::render('Auth/Register', [
            'universities' => $universities,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        // Validate student registration details
        $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                'unique:' . User::class,
            ],

            'university_id' => [
                'required',
                'integer',
                'exists:universities,id',
            ],

            'role' => [
                'sometimes',
                'in:student',
            ],

            'password' => [
                'required',
                'confirmed',
                Rules\Password::defaults(),
            ],
        ]);

        // Retrieve the selected university
        $university = University::findOrFail(
            $request->university_id
        );

        // Extract the student's email domain
        $emailDomain = strtolower(
            substr(strrchr($request->email, '@'), 1)
        );

        // Retrieve the approved domain from the database
        $universityDomain = strtolower(
            ltrim(trim($university->email_domain), '@')
        );

        // Verify that the email matches the selected university
        if ($emailDomain !== $universityDomain) {
            throw ValidationException::withMessages([
                'email' => "Please use your university email address ending in @{$universityDomain}.",
            ]);
        }

        // Create a student account only
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone_number' => null,
            'role' => 'student',
            'university_id' => $university->id,
            'password' => Hash::make($request->password),
            'last_app_opened_at' => now(),
        ]);

        // Trigger Laravel registration event
        event(new Registered($user));

        // Authenticate the registered student
        Auth::login($user);

        return redirect(
            route('dashboard', absolute: false)
        );
    }
}
