#!/bin/sh
set -eu
# Native permission prompts must receive key events only on a new, isolated X server.
exec xvfb-run -a -s '-screen 0 1660x1100x24 -nolisten tcp' sh -c 'export PAGEPINS_XVFB="$DISPLAY"; exec ./node_modules/.bin/playwright test "$@"' -- "$@"
