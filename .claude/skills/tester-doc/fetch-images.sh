#!/usr/bin/env bash
# Downloads the screenshots a Google Doc embeds, from the contentUri links the Google Docs connector's read_doc
# returns (inlineObjects.<id>.inlineObjectProperties.embeddedObject.imageProperties.contentUri).
#
# Usage: fetch-images.sh OUT_DIR URL [URL...]
#
# Saves them as image-1.png, image-2.jpg, ... in the order given (pass them in document order) and prints each saved
# path. Only https://docs.google.com/ links are fetched; a download that isn't an image is deleted and reported. The
# links carry a short-lived key, so fetch them right after reading the doc.
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "usage: $0 OUT_DIR URL [URL...]" >&2
  exit 2
fi

out_dir="$1"
shift
mkdir -p "$out_dir"

extension_for() {
  case "$1" in
    image/png) echo png ;;
    image/jpeg) echo jpg ;;
    image/gif) echo gif ;;
    image/webp) echo webp ;;
    *) echo "" ;;
  esac
}

index=0
failed=0
for url in "$@"; do
  index=$((index + 1))
  case "$url" in
    https://docs.google.com/*) ;;
    *)
      echo "image $index: skipped, not a docs.google.com link" >&2
      failed=$((failed + 1))
      continue
      ;;
  esac
  target="$out_dir/image-$index"
  if ! curl -sS -L --fail --max-time 30 -o "$target" "$url"; then
    echo "image $index: download failed (the link's key may have expired: read the doc again)" >&2
    rm -f "$target"
    failed=$((failed + 1))
    continue
  fi
  extension=$(extension_for "$(file -b --mime-type "$target")")
  if [ -z "$extension" ]; then
    echo "image $index: not an image, deleted" >&2
    rm -f "$target"
    failed=$((failed + 1))
    continue
  fi
  mv "$target" "$target.$extension"
  echo "$target.$extension"
done

[ "$failed" -eq 0 ]
