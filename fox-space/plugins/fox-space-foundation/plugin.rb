# frozen_string_literal: true
# name: fox-space-foundation
# about: Isolated Fox Space extension entry point; no PSS behavior
# version: 0.1.0
# authors: Phoxel
# url: https://github.com/Haru3S/phoxy-web
# SPDX-License-Identifier: GPL-2.0-only

after_initialize do
  if Rails.env.development?
    Rails.logger.info("[fox-space-foundation] development extension loaded")
  end
end
