# frozen_string_literal: true
abort "Development only" unless Rails.env.development?
raise "Restrictions missing" unless SiteSetting.login_required && SiteSetting.invite_only && SiteSetting.must_approve_users && !SiteSetting.allow_new_registrations && SiteSetting.disable_emails == "yes"
fixture_path = Rails.root.join("tmp/fox-space/fixtures.json")
fixtures = File.read(fixture_path)
state = JSON.parse(fixtures)
admin = User.find(state.fetch("admin_id"))
raise "Administrator missing" unless admin.admin?
snapshot = lambda do
  [User.count, Topic.order(:id).pluck(:id, :title, :category_id),
   Post.order(:id).pluck(:id, :raw, :topic_id, :user_id), Category.order(:id).pluck(:id, :name),
   admin.reload.attributes.slice("id", "username", "name", "password_hash", "salt"), admin.email,
   GroupUser.where(user_id: admin.id).order(:id).pluck(:id, :group_id),
   Theme.order(:id).pluck(:id, :name, :user_selectable, :color_scheme_id, :dark_color_scheme_id),
   ColorSchemeColor.order(:id).pluck(:id, :color_scheme_id, :name, :hex), File.read(fixture_path)]
end
before = snapshot.call
component = RemoteTheme.import_theme_from_directory("/fs-themes/fox-space-component", theme_id: state.fetch("component_id"))
component.theme_fields.each do |field|
  field.ensure_baked!
  raise "Theme field #{field.name}: #{field.error}" if field.error.present?
end
stylesheet = component.theme_fields.find_by!(target_id: Theme.targets[:common], name: "scss")
raise "Imported stylesheet differs from source" unless stylesheet.value == File.read("/fs-themes/fox-space-component/common/common.scss")
# Core's clear_theme_cache! filters this process's keys. A runner does not hold
# the web process's keys; clear distributed stylesheet metadata before read-back.
Stylesheet::Manager.cache.clear
raise "Preservation assertion failed" unless before == snapshot.call
puts "Shared component updated; content, administrator, fixture file, theme identities and palettes preserved"
