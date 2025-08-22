<?php
namespace App\Http\Controllers;
class BannersController extends Controller
{
    public function getBanners()
    {
        $banners = []; 
        return response(['data' => $banners]);
    }   
}