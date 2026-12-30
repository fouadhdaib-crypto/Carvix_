<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('subcategory', 120)->nullable();
            $table->string('position_axle', 20)->nullable();
            $table->string('position_side', 20)->nullable();
            $table->string('part_type', 20)->nullable();
            $table->string('condition', 20)->nullable();
            $table->string('oem_number', 100)->nullable()->index();
        });

        Schema::table('product_fitments', function (Blueprint $table) {
            // Existing seeders create illustrative links, not verified fitments.
            $table->boolean('is_verified')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('product_fitments', function (Blueprint $table) {
            $table->dropColumn('is_verified');
        });
        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['oem_number']);
            $table->dropColumn(['subcategory', 'position_axle', 'position_side', 'part_type', 'condition', 'oem_number']);
        });
    }
};
