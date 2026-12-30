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
    Schema::create('sellers', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->unique()->constrained('users');
        $table->string('store_name', 150);
        $table->string('approval_status', 30);
        $table->string('stripe_account_id', 255)->nullable()->unique();
        $table->string('stripe_onboarding_status', 30)->nullable();
        $table->boolean('stripe_charges_enabled')->default(false);
        $table->boolean('stripe_payouts_enabled')->default(false);
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sellers');
    }
};
