<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('products', 'manufacturer_id')) {
            Schema::table('products', function (Blueprint $table): void {
                $table->unsignedBigInteger('manufacturer_id')->nullable();
            });
        }

        $indexExists = collect(DB::select('SHOW INDEX FROM `products`'))
            ->contains(fn (object $index): bool => $index->Column_name === 'manufacturer_id');

        if (! $indexExists) {
            Schema::table('products', function (Blueprint $table): void {
                $table->index('manufacturer_id', 'products_manufacturer_id_index');
            });
        }

        $database = DB::connection()->getDatabaseName();
        $foreignKeyExists = DB::table('information_schema.KEY_COLUMN_USAGE')
            ->where('TABLE_SCHEMA', $database)
            ->where('TABLE_NAME', 'products')
            ->where('COLUMN_NAME', 'manufacturer_id')
            ->where('REFERENCED_TABLE_NAME', 'manufacturers')
            ->exists();

        if (! $foreignKeyExists) {
            Schema::table('products', function (Blueprint $table): void {
                $table->foreign('manufacturer_id', 'products_manufacturer_id_foreign')
                    ->references('id')
                    ->on('manufacturers')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('products', 'manufacturer_id')) {
            return;
        }

        $database = DB::connection()->getDatabaseName();
        $foreignKey = DB::table('information_schema.KEY_COLUMN_USAGE')
            ->where('TABLE_SCHEMA', $database)
            ->where('TABLE_NAME', 'products')
            ->where('COLUMN_NAME', 'manufacturer_id')
            ->where('REFERENCED_TABLE_NAME', 'manufacturers')
            ->value('CONSTRAINT_NAME');

        if ($foreignKey) {
            Schema::table('products', fn (Blueprint $table) => $table->dropForeign($foreignKey));
        }

        $indexes = collect(DB::select('SHOW INDEX FROM `products`'))
            ->where('Column_name', 'manufacturer_id')
            ->pluck('Key_name')
            ->unique()
            ->reject(fn (string $name): bool => $name === 'PRIMARY');

        foreach ($indexes as $index) {
            Schema::table('products', fn (Blueprint $table) => $table->dropIndex($index));
        }

        Schema::table('products', fn (Blueprint $table) => $table->dropColumn('manufacturer_id'));
    }
};
