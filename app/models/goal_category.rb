class GoalCategory < ApplicationRecord
    has_many :goal_categorizations, dependent: :destroy
    has_many :goals, through: :goal_categorizations
    # Ensures every goal category has a unique name.
    validates :name, presence: true, uniqueness: true
end
