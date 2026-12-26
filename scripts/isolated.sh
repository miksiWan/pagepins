#!/bin/bash
# From project root: npm run isolated [-- tests/example.spec.ts]
set -eu -o pipefail
ulimit -c 0
version=$(node -p "require('./package.json').version")
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
target="reports/v$version"
if [[ $# != 0 ]]; then target=".qa/v$version"; fi
browser_dir=$(node --input-type=module -e 'import {chromium} from "@playwright/test"; import path from "node:path"; console.log(path.dirname(path.dirname(path.dirname(chromium.executablePath()))))')
node_bin=$(node -p 'process.execPath')
out=$(mktemp -d)
# Retain screenshots and test diagnostics for failed runs as well.
trap 'cp -r "$out/." "$target/"; rm -r -- "$out"' EXIT
mkdir -p "$target"
mounts=()
for f in src demo tests scripts package.json playwright.config.ts tsconfig.json dist release; do
  mounts+=(--ro-bind "$PWD/$f" "/input/$f")
done

{
date -Iseconds
echo "Host network namespace $(readlink /proc/self/ns/net)"
bwrap --unshare-all --die-with-parent --new-session --clearenv \
  --ro-bind /usr /usr --symlink /usr/bin/mawk /etc/alternatives/awk --dir /var/lib/xkb --ro-bind /etc/X11 /etc/X11 --symlink usr/bin /bin --symlink usr/sbin /sbin --symlink usr/lib /lib --symlink usr/lib64 /lib64 \
  --ro-bind /etc/fonts /etc/fonts --ro-bind /etc/hosts /etc/hosts --ro-bind /etc/localtime /etc/localtime \
  --ro-bind /etc/ld.so.cache /etc/ld.so.cache --ro-bind /etc/nsswitch.conf /etc/nsswitch.conf \
  --ro-bind "$node_bin" /opt/node/bin/node --ro-bind "$browser_dir" /opt/pw \
  --tmpfs /home --tmpfs /run --tmpfs /tmp --tmpfs /work --dev /dev --proc /proc \
  "${mounts[@]}" --ro-bind "$PWD/node_modules" /work/node_modules --bind "$out" /work/reports \
  --setenv PATH /opt/node/bin:/usr/local/bin:/usr/bin:/usr/sbin:/bin --setenv LANG C.UTF-8 \
  --setenv __EGL_VENDOR_LIBRARY_FILENAMES /usr/share/glvnd/egl_vendor.d/50_mesa.json --setenv LIBGL_ALWAYS_SOFTWARE 1 \
  --setenv HOME /home/tester --setenv TMPDIR /tmp --setenv PLAYWRIGHT_BROWSERS_PATH /opt/pw \
  --setenv PAGEPINS_BUILD /work/from-zip --chdir /work /bin/bash -eu -c '
  echo "Test network namespace $(readlink /proc/self/ns/net)"
  ip -br addr
  [[ $(ls -A /home) == "" ]] && [[ ! -e /tmp/.X11-unix ]] || exit 5
  test "$(ip -o link show | wc -l)" -eq 1
  test -z "$(ip route show default)"
  test -z "$(ip -6 route show default)"
  echo "Empty /home, private /tmp, only loopback, no default route, no host display."
  mkdir -p "$HOME" reports/screenshots
  mkdir -m 1777 /tmp/.X11-unix
  cp -r /input/* .
  sha256sum -c release/*.sha256
  unzip -q "release/pagepins-v$1.zip" -d "$PAGEPINS_BUILD"
  shift
  diff -qr dist "$PAGEPINS_BUILD"
  echo "Package identical to dist. Testing $PAGEPINS_BUILD"
  node --version
  /opt/pw/chromium-*/chrome-linux64/chrome --version
  xvfb-run -a -e /dev/stderr xdpyinfo | grep -E "name of display|dimensions:" || exit 7
  if [[ $# == 0 ]]; then node --import tsx --test tests/*.test.ts; fi
  sh scripts/e2e.sh "$@"
  test -z "$(find /tmp -maxdepth 1 -name "pagepins-test-*" -print -quit)"
  echo "No leftover PagePins browser profiles."
  ' -- "$version" "$@" || exit $?
date -Iseconds
} 2>&1 | tee "$target/run.log"
