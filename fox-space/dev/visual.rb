# frozen_string_literal: true
abort "Development only" unless Rails.env.development?
raise "Restrictions missing" unless SiteSetting.login_required && SiteSetting.invite_only && SiteSetting.must_approve_users && !SiteSetting.allow_new_registrations && SiteSetting.disable_emails == "yes"
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
admin = User.find(state.fetch("admin_id"))
raise "Recorded administrator missing" unless admin.admin?
SiteSetting.title = "Fox Space" if SiteSetting.title == "Discourse"
before = [User.count, Post.count, Topic.count, Category.count, admin.attributes.slice("id", "username", "password_hash", "salt")]
component = Theme.find(state.fetch("component_id"))
component = RemoteTheme.import_theme_from_directory("/fs-themes/fox-space-component", theme_id: component.id)
ids = []
Dir.glob("/fs-themes/*/about.json").sort.each do |path|
  info = JSON.parse(File.read(path))
  next if info["component"]
  existing = File.dirname(path).end_with?("/fox-space") ? Theme.find(state.fetch("theme_id")) : Theme.find_by(name: info.fetch("name"))
  theme = RemoteTheme.import_theme_from_directory(File.dirname(path), theme_id: existing&.id)
  theme.update!(user_selectable: true, color_scheme_id: theme.color_schemes.first.id, dark_color_scheme_id: theme.color_schemes.first.id)
  theme.child_themes << component unless theme.child_themes.include?(component)
  theme.set_default! if File.dirname(path).end_with?("/fox-space")
  ids << theme.id
  puts "Imported #{info.fetch('name')} (#{theme.id})"
end
after = [User.count, Post.count, Topic.count, Category.count, admin.reload.attributes.slice("id", "username", "password_hash", "salt")]
raise "Content or identity changed" unless before == after
raise "Theme count mismatch" unless ids.size == 9
puts "Nine selectable themes imported; identity, content counts and restrictions preserved"
