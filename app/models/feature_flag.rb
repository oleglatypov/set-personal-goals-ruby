class FeatureFlag < ApplicationRecord
  validates :key, presence: true, uniqueness: true
  validates :rollout, inclusion: { in: 0..100 }
end
