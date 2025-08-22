<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class AuthenticationModel extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $table = 'users'; // table name

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone_number',
        'avatar_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
}
