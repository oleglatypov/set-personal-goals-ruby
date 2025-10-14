class GoalCategorization < ApplicationRecord
  belongs_to :goal
  belongs_to :goal_category
  # Ensures a goal can't be categorized under the same category more than once.
  validates :goal_id, uniqueness: { scope: :goal_category_id }
end
