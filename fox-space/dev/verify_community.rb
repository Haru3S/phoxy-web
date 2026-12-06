# frozen_string_literal: true
abort "Development only" unless Rails.env.development?
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
admin = User.find(state.fetch("admin_id"))
manifest = JSON.parse(File.read(File.join(__dir__, "categories.json")))
manifest.each do |entry|
  matches = Category.where(name: entry.fetch("name"))
  raise "Missing/duplicate category: #{entry['name']}" unless matches.size == 1
  category = matches.first
  raise "Incorrect parent" unless category.parent_category&.name == entry["parent"]
  raise "Canonical color changed" unless category.color == entry.fetch("color")
  raise "Description changed: #{entry['name']}" unless category.plain_text_description.to_s == entry.fetch("description")
  raise "Native About topic missing" unless category.topic&.first_post
  raise "About text differs" unless category.topic.first_post.raw.to_s == entry.fetch("description")
  raise "About topic must be category-local" unless category.topic.category_id == category.id &&
    category.topic.pinned_at && !category.topic.pinned_globally
  if entry["admins_only"]
    raise "After Hours has children" if Category.where(parent_category_id: category.id).exists?
    groups = category.category_groups.joins(:group).pluck("groups.name", :permission_type)
    raise "After Hours ACL changed" unless groups == [["admins", CategoryGroup.permission_types[:full]]]
    raise "After Hours must be secure" unless category.read_restricted
    raise "Anonymous access leaked" if Guardian.new.can_see_category?(category)
    raise "Admin access broken" unless Guardian.new(admin).can_see_category?(category)
    ordinary = User.new(id: User.maximum(:id) + 1000, trust_level: 1, admin: false, moderator: false)
    raise "Member access leaked" if Guardian.new(ordinary).can_see_category?(category)
  end
end
raise "Homepage changed" unless SiteSetting.default_homepage == "latest"
raise "Default changed" unless SiteSetting.default_theme_id == state.fetch("theme_id")
raise "Rows not selected" unless SiteSetting.desktop_category_page_style == "categories_only" && SiteSetting.mobile_category_page_style == "categories_only"
puts "Native hierarchy, exact introductions, canonical colors, local About pins and admin-only After Hours verified (member Guardian uses an unpersisted role fixture)."
