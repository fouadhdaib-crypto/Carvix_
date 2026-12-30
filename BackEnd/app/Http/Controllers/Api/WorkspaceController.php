<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CarBrand;
use App\Models\CarModel;
use App\Models\CarVariant;
use App\Models\Seller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class WorkspaceController extends Controller
{
    public function sessions(Request $request)
    {
        abort_unless(config('session.driver') === 'database' && $request->hasSession(), 409, 'Session listing is unavailable.');
        $rows = DB::table(config('session.table'))->where('user_id', $request->user()->id)
            ->where('last_activity', '>=', now()->subMinutes(config('session.lifetime'))->timestamp)
            ->latest('last_activity')->get(['id', 'user_agent', 'last_activity']);
        $data = [];
        foreach ($rows as $row) {
            $data[] = [
                'current' => $row->id === $request->session()->getId(),
                'agent' => $row->user_agent,
                'time' => $row->last_activity,
            ];
        }

        return response()->json(['data' => $data]);
    }

    public function revoke(Request $request)
    {
        abort_unless(config('session.driver') === 'database' && $request->hasSession(), 409);
        $request->validate(['current_password' => ['required', 'current_password:web']]);
        DB::table(config('session.table'))->where('user_id', $request->user()->id)
            ->where('id', '!=', $request->session()->getId())->delete();
        $request->user()->forceFill(['remember_token' => null])->save();

        return response()->noContent();
    }

    public function logo(Request $request, string $type, int $id)
    {
        $record = $type === 'stores' ? Seller::findOrFail($id) : CarBrand::findOrFail($id);
        $request->validate(['logo' => ['required', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048']]);
        $file = $request->file('logo')->store('workspace-logos', 'public');
        abort_unless($file, 500);
        $record->workspace_logo = Storage::disk('public')->url($file);
        $record->save();

        return response()->noContent();
    }

    public function variants(CarModel $model)
    {
        return response()->json(['data' => CarVariant::where('model_id', $model->id)->orderByDesc('year_from')->get()]);
    }

    public function saveVariant(Request $request, CarModel $model, ?CarVariant $variant = null)
    {
        $data = $request->validate([
            'trim' => 'required|string|max:120',
            'engine_code' => 'required|string|max:50',
            'year_from' => 'required|integer|between:1886,2100',
            'year_to' => 'nullable|integer|gte:year_from|max:2100',
        ]);
        if ($variant) {
            abort_unless($variant->model_id === $model->id, 404);
            abort_if($variant->userCars()->exists() || $variant->productFitments()->exists(), 422,
                'This variant is linked to cars or parts. Add a separate variant to keep existing fitments intact.');
        }
        $data['model_id'] = $model->id;
        ($variant ?? new CarVariant)->fill($data)->save();

        return response()->noContent();
    }
}
