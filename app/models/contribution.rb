class Contribution < ApplicationRecord
  belongs_to :goal
  validates :amount_cents, numericality: { greater_than: 0 }
  validates :occurred_on, presence: true
end
