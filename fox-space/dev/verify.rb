abort "Development only" unless Rails.env.development?
raise "Registration enabled" if SiteSetting.allow_new_registrations
raise "Login not required" unless SiteSetting.login_required
raise "Database unavailable" unless ActiveRecord::Base.connection.select_value("SELECT 1").to_i == 1
raise "Redis unavailable" unless Discourse.redis.ping == "PONG"
raise "Plugin not loaded" unless Discourse.plugins.any? { |plugin| plugin.name == "fox-space-foundation" }
raise "No worker registered" unless Sidekiq::ProcessSet.new.size.positive?
puts "Local settings, database, Redis, plugin and worker checks passed"
