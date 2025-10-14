require "test_helper"

class GoalsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @goal = Goal.create!(name: "Trip", target_cents: 200_00)
    @cat  = GoalCategory.create!(name: "travel")
    GoalCategorization.create!(goal: @goal, goal_category: @cat)
  end

  test "index includes metadata and avoids N+1 via includes (smoke)" do
    get "/goals?status=active&sort=created_at&page=1&per_page=5&tag=travel"
    assert_response :success
    body = JSON.parse(response.body)
    assert body["meta"]["total"] >= 1
    assert_equal 1, body["data"].length
    assert_equal "Trip", body["data"].first["name"]
  end

  test "archive/unarchive" do
    post "/goals/#{@goal.id}/archive"
    assert_response :success
    post "/goals/#{@goal.id}/unarchive"
    assert_response :success
  end

  test "forecast returns cached structure" do
    get "/goals/#{@goal.id}/forecast?rate=0.05"
    assert_response :success
    body = JSON.parse(response.body)
    assert_equal @goal.id, body["goal_id"]
    assert body["forecast_cents"]
  end

    test "update rating" do
    g = Goal.create!(name: "X", target_cents: 1000, rating: 0)
    patch goal_path(g), params: { rating: 3 }, as: :json
    assert_response :success
    assert_equal 3, g.reload.rating
  end

  test "reject invalid rating" do
    g = Goal.create!(name: "Y", target_cents: 1000, rating: 0)
    patch goal_path(g), params: { rating: 9 }, as: :json
    assert_response :unprocessable_entity
  end

end
