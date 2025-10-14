require "test_helper"

class GoalTest < ActiveSupport::TestCase
  test "archive and unarchive" do
    goal = Goal.create!(name: "Test", target_cents: 1000)
    refute goal.archived?
    goal.archive!
    assert goal.archived?
    goal.unarchive!
    refute goal.archived?
  end

  test "rating bounds" do
  g = Goal.new(name: "X", target_cents: 1000, rating: 6)
  assert_not g.valid?
  assert_includes g.errors[:rating], "is not included in the list"

  g.rating = 5
  assert g.valid?
  end

end
