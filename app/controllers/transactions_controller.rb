# app/controllers/transactions_controller.rb
class TransactionsController < ApplicationController
  # POST /transactions/import
  # Body example:
  # {
  #   "transactions": [
  #     {"external_id":"abc123","amount_cents":5000,"posted_on":"2024-01-02"},
  #     {"external_id":"def456","amount_cents":-1200,"posted_on":"2024-01-05"}
  #   ]
  # }
  # In production you’d back 
  # Idempotency-Key with Redis or a DB table with TTL, not the in-process memory cache.
  def import
    idempotency_key = request.headers['Idempotency-Key']
    if idempotency_key.present? && seen_idempotency_key?(idempotency_key)
      return render json: { status: "duplicate_ignored" }, status: :ok
    end

    items = Array(params[:transactions])
    created = 0

    Transaction.transaction do
      items.each do |attrs|
        begin
          Transaction.create!(
            external_id:   attrs[:external_id] || attrs['external_id'],
            amount_cents:  attrs[:amount_cents] || attrs['amount_cents'],
            posted_on:     attrs[:posted_on] || attrs['posted_on']
          )
          created += 1
        rescue ActiveRecord::RecordNotUnique
          # Already imported; ignore this row
          next
        end
      end

      mark_idempotency_key!(idempotency_key) if idempotency_key.present?
    end

    render json: { created: created }, status: :created
  end

  private

  # naive in-memory cache for demo; replace with a table or Redis in real apps
  IDEMPOTENCY_CACHE = ActiveSupport::Cache::MemoryStore.new

  def seen_idempotency_key?(key)
    IDEMPOTENCY_CACHE.exist?(key)
  end

  def mark_idempotency_key!(key)
    IDEMPOTENCY_CACHE.write(key, true, expires_in: 10.minutes)
  end
end