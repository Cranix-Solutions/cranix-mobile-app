#!/usr/bin/env bash
#
# Reports Ionic usage outside the mobile boundary (src/app/mobile).
#
# Usage:
#   tools/check-ionic-boundary.sh          # report only
#   tools/check-ionic-boundary.sh --strict # exit 1 when violations remain
#
# The goal is that only src/app/mobile and files guarded by PlatformService /
# AuthenticationService.isMD() contain Ionic. This script is the progress gate
# while the remaining feature slices are migrated to Angular Material.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

STRICT=0
if [[ "${1:-}" == "--strict" ]]; then
  STRICT=1
fi

collect_ts_imports() {
  grep -RInE --include='*.ts' "from ['\"]@ionic/|import\(['\"]@ionic/" src/app \
    | grep -v '^src/app/mobile/' || true
}

collect_markup() {
  grep -RInE --include='*.html' --include='*.ts' '<ion-[a-z]' src/app \
    | grep -v '^src/app/mobile/' || true
}

collect_controllers() {
  grep -RInE --include='*.ts' \
    '\b(AlertController|ToastController|ModalController|PopoverController|LoadingController)\b' src/app \
    | grep -v '^src/app/mobile/' || true
}

mapfile -t imports < <(collect_ts_imports)
mapfile -t markup < <(collect_markup)
mapfile -t controllers < <(collect_controllers)

echo "Ionic imports outside src/app/mobile : ${#imports[@]}"
echo "Ionic markup outside src/app/mobile  : ${#markup[@]}"
echo "Ionic overlay controllers (files)    : ${#controllers[@]}"

if [[ "${#imports[@]}" -gt 0 ]]; then
  echo
  echo "Ionic imports:"
  printf '  %s\n' "${imports[@]}"
fi

if [[ "${#markup[@]}" -gt 0 ]]; then
  echo
  echo "Ionic markup (first 80):"
  printf '  %s\n' "${markup[@]:0:80}"
fi

if [[ "${#controllers[@]}" -gt 0 ]]; then
  echo
  echo "Ionic overlay controllers:"
  printf '  %s\n' "${controllers[@]}"
fi

if [[ "$STRICT" -eq 1 && $(( ${#imports[@]} + ${#markup[@]} + ${#controllers[@]} )) -gt 0 ]]; then
  exit 1
fi
