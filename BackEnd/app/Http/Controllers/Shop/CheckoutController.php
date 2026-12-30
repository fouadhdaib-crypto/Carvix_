<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Services\CheckoutProgressService;
use App\Services\CheckoutQuoteService;
use App\Services\SimulatedPaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CheckoutController extends Controller
{
    public function state(Request $request, CheckoutProgressService $progress, CheckoutQuoteService $quotes): JsonResponse
    {
        $data = $request->validate(['step' => ['sometimes', 'string', Rule::in(CheckoutProgressService::STEPS)]]);
        $quote = $quotes->quote($request->user());
        $state = $progress->load($request, $quote);
        $requested = array_search($data['step'] ?? CheckoutProgressService::STEPS[$state['completed']], CheckoutProgressService::STEPS, true);
        $step = CheckoutProgressService::STEPS[min($requested, $state['completed'])];

        return $this->stateResponse($request, $state, $quote, $step, $quotes);
    }

    public function advance(Request $request, CheckoutProgressService $progress, CheckoutQuoteService $quotes): JsonResponse
    {
        $data = $request->validate([
            'step' => ['required', Rule::in(['address', 'delivery', 'review'])],
            'address_id' => ['required_if:step,address', 'nullable', 'integer', 'min:1'],
            'delivery' => ['required_if:step,delivery', 'nullable', 'string', Rule::in(CheckoutQuoteService::DELIVERY_OPTIONS)],
        ]);
        [$state, $quote, $step] = $progress->advance($request, $data);

        return $this->stateResponse($request, $state, $quote, $step, $quotes);
    }

    public function pay(Request $request, CheckoutProgressService $progress, SimulatedPaymentService $payments): JsonResponse
    {
        $data = $request->validate(['idempotency_key' => ['required', 'uuid']]);
        $payment = $progress->pay($request, $data['idempotency_key'], $payments);

        return response()->json(['data' => ['payment_id' => $payment->id]]);
    }

    private function stateResponse(Request $request, array $state, array $quote, string $step, CheckoutQuoteService $quotes): JsonResponse
    {
        $addresses = $request->user()->addresses()->orderByDesc('is_default')->orderBy('id')->get();

        return response()->json(['data' => [
            'step' => $step, 'completed' => $state['completed'], 'address_id' => $state['address_id'],
            'delivery' => $state['delivery'], 'addresses' => $addresses,
            'quote' => $quotes->display($quote),
        ]])->header('Cache-Control', 'no-store');
    }
}
