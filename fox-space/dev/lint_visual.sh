#!/usr/bin/env bash
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
upstream="${FOX_SPACE_WORKSPACE:-$HOME/.local/share/phoxy-web/fox-space}/upstream"
target="$upstream/themes/fs-qualification"
mkdir -p "$target"
cp -r "$root/fox-space/themes/fox-space-component/". "$target/"
docker exec --user discourse fox-space-dev-forum-1 bin/lint --fix themes/fs-qualification/javascripts themes/fs-qualification/test themes/fs-qualification/common/common.scss
cp -r "$target/javascripts/". "$root/fox-space/themes/fox-space-component/javascripts/"
cp "$target/common/common.scss" "$root/fox-space/themes/fox-space-component/common/common.scss"
cp -r "$target/test/". "$root/fox-space/themes/fox-space-component/test/"
