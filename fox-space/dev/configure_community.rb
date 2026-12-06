# frozen_string_literal: true
# Owner-approved development data only. Never imports themes, deletes content or edits users.
abort "Isolated development required" unless Rails.env.development? && SiteSetting.login_required &&
  SiteSetting.invite_only && SiteSetting.must_approve_users && !SiteSetting.allow_new_registrations &&
  SiteSetting.disable_emails == "yes"
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
admin = User.find(state.fetch("admin_id"))
raise "Existing administrator required" unless admin.admin?
manifest = JSON.parse(File.read(File.join(__dir__, "categories.json")))
raise "Latest homepage required; no implicit homepage change" unless SiteSetting.default_homepage == "latest"
created = 0
Category.transaction do
  resolved = {}
  manifest.each do |entry|
    parent = entry["parent"] && resolved.fetch(entry["parent"])
    matches = Category.where(name: entry.fetch("name"))
    raise "Ambiguous category name" if matches.count > 1
    category = matches.first
    if category
      raise "Existing hierarchy conflict" unless category.parent_category_id == parent&.id
    else
      category = Category.new(name: entry.fetch("name"), parent_category_id: parent&.id,
        user: admin, description: entry.fetch("description"))
      created += 1
    end
    category.color = entry.fetch("color")
    category.text_color = "000000"
    category.description = entry.fetch("description") if category.plain_text_description.to_s != entry.fetch("description")
    permissions_changed = entry["admins_only"] && category.permissions_params != { "admins" => CategoryGroup.permission_types[:full] }
    category.set_permissions("admins" => :full) if permissions_changed
    category.save! if category.new_record? || category.changed? || permissions_changed
    resolved[entry.fetch("name")] = category
  end
end
# Stable fixture ID, never the mutable display name. Explicit member choices remain untouched.
theme = Theme.find(state.fetch("theme_id"))
raise "Fox Space default not selectable" unless theme.user_selectable
SiteSetting.default_theme_id = theme.id unless SiteSetting.default_theme_id == theme.id
SiteSetting.desktop_category_page_style = "categories_only" unless SiteSetting.desktop_category_page_style == "categories_only"
SiteSetting.mobile_category_page_style = "categories_only" unless SiteSetting.mobile_category_page_style == "categories_only"
puts "Approved categories configured: #{manifest.size}; new: #{created}. Latest retained; OLED Tangerine default and native category rows selected."
load File.join(__dir__, "verify_community.rb")
