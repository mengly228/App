<?php

namespace App\Http\Controllers;

use App\Models\AuthenticationModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthenticationController extends Controller
{
    // Register
    public function register(Request $request)
    {
        $request->validate([
            'name'         => 'required|string|max:100',
            'email'        => 'required|email|unique:users,email',
            'password'     => 'required|string|min:6',
            'phone_number' => 'nullable|string',
            'avatar_url'   => 'nullable|string',
        ]);

        $user = AuthenticationModel::create([
            'name'         => $request->name,
            'email'        => $request->email,
            'password'     => Hash::make($request->password),
            'phone_number' => $request->phone_number,
            'avatar_url'   => $request->avatar_url,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status'  => true,
            'message' => 'User registered successfully',
            'token'   => $token,
            'user'    => $user
        ]);
    }

    // Login
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = AuthenticationModel::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['status' => false, 'message' => 'Invalid login credentials'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status'  => true,
            'message' => 'Login successful',
            'token'   => $token,
            'user'    => $user
        ]);
    }

    // Logout
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'status'  => true,
            'message' => 'Logged out successfully'
        ]);
    }

    // Get Current User Profile
    public function getCurrentUserProfile(Request $request)
    {
        return response()->json([
            'status' => true,
            'user'   => $request->user()
        ]);
    }

    // Update Profile
    public function updateUserProfile(Request $request)
    {
        $request->validate([
            'name'         => 'string|max:100',
            'email'        => 'email|unique:users,email,' . $request->user()->id,
            'phone_number' => 'nullable|string',
            'avatar_url'   => 'nullable|string',
            'password'     => 'nullable|string|min:6',
        ]);

        $user = $request->user();

        $user->update([
            'name'         => $request->name ?? $user->name,
            'email'        => $request->email ?? $user->email,
            'phone_number' => $request->phone_number ?? $user->phone_number,
            'avatar_url'   => $request->avatar_url ?? $user->avatar_url,
            'password'     => $request->password ? Hash::make($request->password) : $user->password,
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Profile updated successfully',
            'user'    => $user
        ]);
    }
}
