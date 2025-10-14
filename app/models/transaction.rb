class Transaction < ApplicationRecord
  # external_id is unique (DB constraint)
  validates :external_id, presence: true, uniqueness: true
  validates :amount_cents, numericality: true
  validates :posted_on, presence: true
end

# Ensures every transaction has a unique external identifier.
# This is critical for idempotency—you can safely retry imports
#  or API calls without duplicating records.
# The uniqueness is enforced both at the application level and 
# via a DB constraint (as noted in the comment).
