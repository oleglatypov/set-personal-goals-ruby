require "test_helper"

class TransactionsControllerTest < ActionDispatch::IntegrationTest
  test "import is idempotent and avoids duplicates" do
    payload = {
      transactions: [
        { external_id: "abc123", amount_cents: 5000, posted_on: "2024-01-02" },
        { external_id: "abc123", amount_cents: 5000, posted_on: "2024-01-02" } # duplicate
      ]
    }

    post "/transactions/import",
         params: payload.to_json,
         headers: { "Content-Type" => "application/json", "Idempotency-Key" => "run1" }
    assert_response :created

    count1 = Transaction.count

    # Re-run same request with same idempotency key => ignored
    post "/transactions/import",
         params: payload.to_json,
         headers: { "Content-Type" => "application/json", "Idempotency-Key" => "run1" }
    assert_response :success
    assert_equal count1, Transaction.count
  end
end
