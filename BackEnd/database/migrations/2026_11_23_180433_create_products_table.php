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
    Schema::create('products', function (Blueprint $table) {
        $table->id();
        $table->foreignId('seller_id')->constrained('sellers');
        $table->string('name', 255);
        $table->string('sku', 100);
        $table->text('description')->nullable();
        $table->decimal('price', 12, 3);
        $table->char('currency', 3);
        $table->integer('stock_quantity');
        $table->string('status', 30);
        $table->timestamps();

        $table->unique(['seller_id', 'sku']);
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
