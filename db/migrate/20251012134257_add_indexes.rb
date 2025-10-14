class AddIndexes < ActiveRecord::Migration[8.0]
  def change
    add_index :goals, :archived_at
    add_index :contributions, [:goal_id, :occurred_on]
    add_index :goal_categories, :name, unique: true
    add_index :goal_categorizations, [:goal_id, :goal_category_id], unique: true
    add_index :transactions, :external_id, unique: true
  end
end
# Critical for idempotency: prevents duplicate imports or double-processing.
# Why This Matters
# These indexes are tightly aligned with:
# Query performance: faster lookups, sorting, and joins.
# Data integrity: enforcing uniqueness where needed.
# Scalability: especially important for financial apps with large datasets.