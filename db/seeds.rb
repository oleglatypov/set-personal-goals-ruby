# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

# db/seeds.rb
safety = GoalCategory.find_or_create_by!(name: "safety")
travel = GoalCategory.find_or_create_by!(name: "travel")

# Goals (idempotent)
g1 = Goal.find_or_create_by!(name: "Emergency Fund") do |g|
  g.target_cents = 500_000
end

g2 = Goal.find_or_create_by!(name: "Summer Trip") do |g|
  g.target_cents = 300_000
end

# Categorizations (avoid duplicates)
GoalCategorization.find_or_create_by!(goal: g1, goal_category: safety)
GoalCategorization.find_or_create_by!(goal: g2, goal_category: travel)

# Contributions - use occurred_on + goal + amount to avoid duplicates
Contribution.find_or_create_by!(goal: g1, amount_cents: 50_00,  occurred_on: Date.today - 30)
Contribution.find_or_create_by!(goal: g1, amount_cents: 100_00, occurred_on: Date.today - 10)
Contribution.find_or_create_by!(goal: g2, amount_cents: 200_00, occurred_on: Date.today - 5)
Contribution.find_or_create_by!(goal: g2, amount_cents: 50_00,  occurred_on: Date.today - 1)

# Transactions - external_id is unique so find by that
Transaction.find_or_create_by!(external_id: "txn_1001") do |t|
  t.amount_cents = 150_00
  t.posted_on = Date.today - 20
end

Transaction.find_or_create_by!(external_id: "txn_1002") do |t|
  t.amount_cents = -20_00
  t.posted_on = Date.today - 15
end

Transaction.find_or_create_by!(external_id: "txn_1003") do |t|
  t.amount_cents = 300_00
  t.posted_on = Date.today - 3
end

Transaction.find_or_create_by!(external_id: "txn_1004") do |t|
  t.amount_cents = -50_00
  t.posted_on = Date.today - 2
end
# Feature flags
FeatureFlag.find_or_create_by!(key: "new_goals_sidebar") do |f|
  f.enabled = false
  f.rollout = 0
  f.description = "Show experimental goals sidebar widget"
end