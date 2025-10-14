# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_10_14_210631) do
  create_table "contributions", force: :cascade do |t|
    t.integer "goal_id", null: false
    t.integer "amount_cents"
    t.date "occurred_on"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["goal_id", "occurred_on"], name: "index_contributions_on_goal_id_and_occurred_on"
    t.index ["goal_id"], name: "index_contributions_on_goal_id"
  end

  create_table "feature_flags", force: :cascade do |t|
    t.string "key", null: false
    t.boolean "enabled", default: false, null: false
    t.integer "rollout", default: 100, null: false
    t.string "description"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["key"], name: "index_feature_flags_on_key", unique: true
    t.check_constraint "rollout BETWEEN 0 AND 100", name: "feature_flags_rollout_0_100"
  end

  create_table "goal_categories", force: :cascade do |t|
    t.string "name"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_goal_categories_on_name", unique: true
  end

  create_table "goal_categorizations", force: :cascade do |t|
    t.integer "goal_id", null: false
    t.integer "goal_category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["goal_category_id"], name: "index_goal_categorizations_on_goal_category_id"
    t.index ["goal_id", "goal_category_id"], name: "index_goal_categorizations_on_goal_id_and_goal_category_id", unique: true
    t.index ["goal_id"], name: "index_goal_categorizations_on_goal_id"
  end

  create_table "goals", force: :cascade do |t|
    t.string "name"
    t.integer "target_cents"
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "rating", default: 0, null: false
    t.index ["archived_at"], name: "index_goals_on_archived_at"
    t.check_constraint "rating >= 0 AND rating <= 5", name: "goals_rating_0_5"
  end

  create_table "transactions", force: :cascade do |t|
    t.string "external_id"
    t.integer "amount_cents"
    t.date "posted_on"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["external_id"], name: "index_transactions_on_external_id", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.string "first_name"
    t.string "last_name"
    t.string "email"
    t.string "password_digest"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "contributions", "goals"
  add_foreign_key "goal_categorizations", "goal_categories"
  add_foreign_key "goal_categorizations", "goals"
end
