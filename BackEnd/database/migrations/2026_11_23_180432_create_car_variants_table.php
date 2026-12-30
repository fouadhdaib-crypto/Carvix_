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
    Schema::create('car_variants', function (Blueprint $table) {
        $table->id();
        $table->foreignId('model_id')->constrained('car_models');
        $table->string('trim', 120)->nullable();
        $table->smallInteger('year_from');
        $table->smallInteger('year_to')->nullable();
        $table->string('body_type', 50)->nullable();
        $table->string('drivetrain', 30)->nullable();
        $table->string('engine_code', 50)->nullable();
        $table->string('transmission', 30)->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('car_variants');
    }
};
