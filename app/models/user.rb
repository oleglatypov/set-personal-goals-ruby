class User < ApplicationRecord
    has_secure_password

    before_validation {self.email = email.to_s.strip.downcase}

    validates :first_name, presence: true
    validates :last_name, presence: true
    validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }, uniqueness: { case_sensitive: false }
    validates :password, presence: true, length: { minimum: 4 }, if: -> { password.present? }
end
