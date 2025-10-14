class Goal < ApplicationRecord
  has_many :contributions, dependent: :destroy
  has_many :goal_categorizations, dependent: :destroy
  has_many :goal_categories, through: :goal_categorizations
# These are query shortcuts to filter goals:
# Goal.active returns goals that are not archived.
# Goal.archived returns goals that have been archived.
  scope :active,   -> { where(archived_at: nil) }
  scope :archived, -> { where.not(archived_at: nil) }

  # Ensures every goal has a name—basic but essential for user-facing features.
  validates :name, presence: true
  validates :rating, inclusion: { in: 0..5 }

  def archived?
    archived_at.present?
  end

  def archive!
    update!(archived_at: Time.current)
  end

  def unarchive!
    update!(archived_at: nil)
  end
end
