class GoalsController < ApplicationController
  before_action :set_goal, only: [:archive, :unarchive, :forecast, :update]

  # GET /goals?status=active&sort=created_at&page=2&per_page=10&tag=safety

  def index
    goals = Goal.all

    # status filter
    case params[:status]
    when 'active'   then goals = goals.active
    when 'archived' then goals = goals.archived
    end

    # tag/category filter
    if params[:tag].present?
      goals = goals.joins(:goal_categories).where(goal_categories: { name: params[:tag] })
    end

  # sort (whitelist) - always qualify columns to avoid ambiguous SQL when joins are present
  sort = %w[created_at name].include?(params[:sort]) ? params[:sort] : 'created_at'
  sort_column = sort == 'created_at' ? "goals.created_at" : "goals.#{sort}"
  goals = goals.order("#{sort_column} DESC")

    # Avoid N+1 for contributions + categories
    goals = goals.includes(:contributions, :goal_categories)

    # pagination
    page     = params[:page].to_i > 0 ? params[:page].to_i : 1
    per_page = params[:per_page].to_i > 0 ? [params[:per_page].to_i, 100].min : 10
  # If we've joined other tables (e.g. filtering by tag) the relation may contain duplicate
  # goal rows; use a distinct count on goals.id for accurate pagination totals.
  total    = goals.distinct.count(:id)
    goals    = goals.offset((page - 1) * per_page).limit(per_page)

    render json: {
      data: goals.as_json(
        only: [:id, :name, :target_cents, :rating, :archived_at, :created_at],
        include: {
          goal_categories: { only: [:id, :name] }
        }
      ),
      meta: {
        page: page,
        per_page: per_page,
        total: total,
        total_pages: (total / per_page.to_f).ceil
      }
    }
  end

  # POST /goals/:id/archive
  def archive
    return render json: { error: 'Already archived' }, status: :unprocessable_entity if @goal.archived?

    @goal.archive!
    render json: { id: @goal.id, archived_at: @goal.archived_at }
  end

  # POST /goals/:id/unarchive
  def unarchive
    return render json: { error: 'Not archived' }, status: :unprocessable_entity unless @goal.archived?

    @goal.unarchive!
    render json: { id: @goal.id, archived_at: @goal.archived_at }
  end

  # GET /goals/:id/forecast?rate=0.05
  def forecast
    rate = params[:rate].presence&.to_f || 0.05
    result = ForecastCalculator.cached_for(@goal, rate)

    # Optionally kick off an async refresh
    ForecastComputeJob.perform_later(@goal.id, rate)

    render json: result
  end

    def create
    Goal.transaction do
      @goal = Goal.create!(goal_params)

      tags = params[:tags]
      tags = params[:tags_csv].to_s.split(",") if tags.blank? && params[:tags_csv].present?
      Array(tags).map(&:strip).reject(&:blank?).uniq.each do |tag_name|
        cat = GoalCategory.find_or_create_by!(name: tag_name)
        GoalCategorization.find_or_create_by!(goal: @goal, goal_category: cat)
      end
    end

    render json: @goal.as_json(
      only: [:id, :name, :target_cents, :rating, :archived_at, :created_at],
      include: { goal_categories: { only: [:id, :name] } }
    ), status: :created
  rescue ActiveRecord::RecordInvalid => e
    render json: { error: e.record.errors.full_messages.join(", ") }, status: :unprocessable_entity
  end

    # PATCH/PUT /goals/:id
  # body: { rating: 3 }  # 0..5
  def update
    if @goal.update(goal_params)
      render json: serialize(@goal), status: :ok
    else
      render json: { error: @goal.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private




  private

  def set_goal
    @goal = Goal.find(params[:id])
  end

  def goal_params
    params.permit(:name, :target_cents, :rating)
  end

  def serialize(goal)
    goal.as_json(
      only: [:id, :name, :target_cents, :rating, :archived_at, :created_at],
      include: { goal_categories: { only: [:id, :name] } }
    )
  end
end
