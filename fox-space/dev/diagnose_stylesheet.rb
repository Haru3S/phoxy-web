# frozen_string_literal: true
# Read-only diagnosis: source digests and public CSS cache metadata only.
abort "Development only" unless Rails.env.development?
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
component = Theme.find(state.fetch("component_id"))
field = component.theme_fields.find_by!(target_id: Theme.targets[:common], name: "scss")
authored = File.read("/fs-themes/fox-space-component/common/common.scss")
puts JSON.pretty_generate({
  source_matches: authored == field.value,
  source_sha256: Digest::SHA256.hexdigest(authored),
  stored_sha256: Digest::SHA256.hexdigest(field.value),
  stored_important: field.value.include?("border-radius: 0 !important"),
  field_updated_at: field.updated_at,
  theme_updated_at: component.updated_at,
  baked: field.value_baked,
  error: field.error,
  stylesheets: Stylesheet::Manager.new(theme_id: state.fetch("theme_id")).stylesheet_data(:common_theme)
})
