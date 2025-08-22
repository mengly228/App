<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WishlistModel extends Model
{
    use HasFactory;

    protected $table = 'wishlist'; // make sure your DB table is called 'wishlists'

    protected $fillable = [
        'user_id',
        'product_id',
    ];
    public $timestamps = false;

    // Relationship: Wishlist belongs to a User
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Relationship: Wishlist belongs to a Product
    public function product()
    {
        return $this->belongsTo(ProductModel::class, 'product_id');
    }
}
