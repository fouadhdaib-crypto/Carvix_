<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\SimulatedPaymentService;
use App\Services\CheckoutProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class PaymentController extends Controller
{
    #[OA\Post(
        path: '/api/customer/payments/simulate',
        operationId: 'simulateCustomerPayment',
        summary: 'Place a simulated order from the current cart',
        description: 'Requires the authenticated browser checkout session to have completed Address, Delivery and Review.',
        tags: ['Customer payments'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['address_id', 'idempotency_key'],
            properties: [
                new OA\Property(property: 'address_id', type: 'integer', example: 1),
                new OA\Property(property: 'idempotency_key', type: 'string', format: 'uuid'),
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Simulated payment and order returned'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required or simulation disabled'),
            new OA\Response(response: 404, description: 'Address not found for customer'),
            new OA\Response(response: 409, description: 'Checkout steps or address need to be reviewed'),
            new OA\Response(response: 422, description: 'Invalid request or unavailable cart'),
        ]
    )]
    public function simulate(Request $request, SimulatedPaymentService $payments, CheckoutProgressService $progress): JsonResponse
    {
        $data = $request->validate([
            'address_id' => ['required', 'integer', 'min:1'],
            'idempotency_key' => ['required', 'uuid'],
        ]);

        $payment = $progress->pay($request, $data['idempotency_key'], $payments, (int) $data['address_id']);

        return response()->json([
            'data' => $this->paymentData($payment),
            'message' => 'Payment simulated successfully. No real money was charged.',
        ]);
    }

    #[OA\Get(
        path: '/api/customer/payments/{payment}',
        operationId: 'getCustomerPayment',
        summary: 'Get a payment belonging to the signed-in customer',
        tags: ['Customer payments'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'payment', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Payment details'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Payment not found for customer'),
        ]
    )]
    public function show(Request $request, int $payment): JsonResponse
    {
        $record = Payment::query()->whereHas('order', fn ($query) => $query->where('user_id', $request->user()->id))
            ->with('order')->findOrFail($payment);

        return response()->json(['data' => $this->paymentData($record)]);
    }

    private function paymentData(Payment $payment): array
    {
        return [
            'id' => $payment->id,
            'order_id' => $payment->order_id,
            'order_number' => $payment->order->order_number,
            'amount_minor' => $payment->amount_minor,
            'currency' => $payment->currency,
            'status' => $payment->status,
            'is_simulated' => $payment->is_simulated,
            'paid_at' => $payment->paid_at?->toISOString(),
        ];
    }
}
