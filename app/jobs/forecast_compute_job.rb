class ForecastComputeJob < ApplicationJob
  queue_as :default

  def perform(goal_id, rate)
    goal = Goal.find_by(id: goal_id)
    return unless goal

    ForecastCalculator.refresh(goal, rate)
  end
end