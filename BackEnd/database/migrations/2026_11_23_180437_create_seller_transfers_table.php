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
    Schema::create('seller_transfers', function (Blueprint $table) {
        $table->id();
        $table->foreignId('payment_id')->constrained('payments');
        $table->foreignId('seller_order_id')->constrained('seller_orders');
        $table->string('stripe_transfer_id', 255)->nullable()->unique();
        $table->string('idempotency_key', 255)->unique();
        $table->bigInteger('amount_minor');
        $table->bigInteger('reversed_amount_minor')->default(0);
        $table->char('currency', 3);
        $table->string('status', 30);
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('seller_transfers');
    }
};
