class ForecastCalculator
  # Basic example: sum contributions + apply naive annualized rate
  def self.calculate(goal, rate)
    principal_cents = goal.contributions.sum(:amount_cents)
    years = 1.0 # pretend a 1-year horizon for demo
    future_cents = (principal_cents * (1 + rate) ** years).to_i

    {
      goal_id: goal.id,
      principal_cents: principal_cents,
      rate: rate,
      horizon_years: years,
      forecast_cents: future_cents,
      computed_at: Time.current
    }
  end

  def self.cache_key(goal, rate)
    ["forecast", goal.id, goal.updated_at.to_i, rate].join(":")
  end

  def self.cached_for(goal, rate)
    key = cache_key(goal, rate)
    Rails.cache.fetch(key, expires_in: 5.minutes) do
      calculate(goal, rate)
    end
  end

  def self.refresh(goal, rate)
    key = cache_key(goal, rate)
    Rails.cache.write(key, calculate(goal, rate), expires_in: 5.minutes)
  end
end