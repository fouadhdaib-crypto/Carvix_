<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->boolean('is_simulated')->default(false);
        });
        Schema::table('seller_transfers', function (Blueprint $table) {
            $table->bigInteger('gross_amount_minor')->nullable();
            $table->bigInteger('commission_minor')->nullable();
            $table->unsignedInteger('commission_bps')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('seller_transfers', function (Blueprint $table) {
            $table->dropColumn(['gross_amount_minor', 'commission_minor', 'commission_bps']);
        });
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn('is_simulated');
        });
    }
};
