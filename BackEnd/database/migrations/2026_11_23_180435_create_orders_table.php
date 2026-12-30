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
    Schema::create('orders', function (Blueprint $table) {
        $table->id();
        $table->string('order_number', 40)->unique();
        $table->foreignId('user_id')->constrained('users');
        $table->char('currency', 3);
        $table->decimal('subtotal', 12, 3);
        $table->decimal('shipping_total', 12, 3);
        $table->decimal('grand_total', 12, 3);
        $table->string('status', 30);
        $table->json('shipping_address');
        $table->timestamp('placed_at')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
