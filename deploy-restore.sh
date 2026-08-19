#!/bin/bash
# Rollback: restore the 8 package lib dirs from the pre-deploy backup.
set -e
D="/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/node_modules/@deepseek-ai"
B=/Users/zhaoxs/Documents/4dsh/deploy-backup
PACKAGES="dsh dsh-session-title dsh-session-title-llm dsh-session-title-first-prompt-llm dsh-host-apiproxy dsh-client-connection dsh-client-runtime dsh-client-ui-workspace dsh-client-ui-model-selection"
missing=0
for p in $PACKAGES; do
  if [ ! -d "$B/$p/lib" ]; then
    echo "ERROR: backup missing: $B/$p/lib" >&2
    missing=1
  fi
done
if [ "$missing" -ne 0 ]; then
  echo "ABORT - restore cancelled, no file was modified" >&2
  exit 1
fi
for p in $PACKAGES; do
  rm -rf "$D/$p/lib"
  cp -R "$B/$p/lib" "$D/$p/lib"
done
echo "RESTORED — restart DSH Desktop to apply"
