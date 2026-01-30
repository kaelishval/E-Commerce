<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    const STATUS_PENDING = 'pending';
    const STATUS_PAID = 'paid';
    const STATUS_CANCELED = 'canceled';
    const STATUS_FAILED = 'failed';

    protected $fillable = [
        'user_id', 'status', 'total_amount', 'currency',
        'stripe_session_id', 'stripe_payment_intent_id', 'payment_metadata',
    ];

    protected function casts(): array
    {
        return [
            'total_amount' => 'integer',
            'payment_metadata' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function isPaid(): bool
    {
        return $this->status === self::STATUS_PAID;
    }

    public function markAsPaid(string $paymentIntentId = null, array $metadata = []): void
    {
        $this->update([
            'status' => self::STATUS_PAID,
            'stripe_payment_intent_id' => $paymentIntentId,
            'payment_metadata' => $metadata,
        ]);
    }

    public function markAsFailed(): void
    {
        $this->update(['status' => self::STATUS_FAILED]);
    }

    public function markAsCanceled(): void
    {
        $this->update(['status' => self::STATUS_CANCELED]);
    }
}
