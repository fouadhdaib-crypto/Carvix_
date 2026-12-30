<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Archived stores already have is_active = false. Preserve their history.
        Schema::table('sellers', function (Blueprint $table) {
            $table->renameColumn('archived_at', 'deactivated_at');
            $table->renameColumn('archived_by', 'deactivated_by');
            $table->renameColumn('archive_reason', 'deactivation_reason');
        });
    }

    public function down(): void
    {
        Schema::table('sellers', function (Blueprint $table) {
            $table->renameColumn('deactivated_at', 'archived_at');
            $table->renameColumn('deactivated_by', 'archived_by');
            $table->renameColumn('deactivation_reason', 'archive_reason');
        });
    }
};
