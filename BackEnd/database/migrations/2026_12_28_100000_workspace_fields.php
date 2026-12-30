<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('disabled_at')->nullable();
        });
        foreach (['car_brands', 'sellers'] as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->string('workspace_logo')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('disabled_at'));
        foreach (['car_brands', 'sellers'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->dropColumn('workspace_logo'));
        }
    }
};
