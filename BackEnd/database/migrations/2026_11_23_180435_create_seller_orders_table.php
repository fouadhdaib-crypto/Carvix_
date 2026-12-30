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
    Schema::create('seller_orders', function (Blueprint $table) {
        $table->id();
        $table->foreignId('order_id')->constrained('orders');
        $table->foreignId('seller_id')->constrained('sellers');
        $table->char('currency', 3);
        $table->decimal('subtotal', 12, 3);
        $table->decimal('shipping_total', 12, 3);
        $table->decimal('grand_total', 12, 3);
        $table->string('fulfillment_status', 30);
        $table->string('shipping_carrier', 80)->nullable();
        $table->string('tracking_number', 120)->nullable();
        $table->timestamp('shipped_at')->nullable();
        $table->timestamp('delivered_at')->nullable();
        $table->timestamps();

        $table->unique(['order_id', 'seller_id']);
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('seller_orders');
    }
};
