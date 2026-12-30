<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('is_active')->default(true);
        });
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_active')->default(true);
        });
          Schema::table('sellers', function (Blueprint $table) {
            $table->boolean('is_active')->default(true);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
{
    Schema::table('orders', function (Blueprint $table) {
        $table->dropColumn('is_active');
    });

    Schema::table('users', function (Blueprint $table) {
        $table->dropColumn('is_active');
    });

    Schema::table('sellers', function (Blueprint $table) {
        $table->dropColumn('is_active');
    });
}
};
