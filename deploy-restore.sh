#!/bin/bash
# Rollback: restore the 8 package lib dirs from the pre-deploy backup.
set -e
D="/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/node_modules/@deepseek-ai"
B=/Users/zhaoxs/Documents/4dsh/deploy-backup
for p in dsh dsh-session-title dsh-session-title-llm dsh-session-title-first-prompt-llm dsh-host-apiproxy dsh-client-connection dsh-client-runtime dsh-client-ui-workspace; do
  rm -rf "$D/$p/lib"
  cp -R "$B/$p/lib" "$D/$p/lib"
done
echo "RESTORED — restart DSH Desktop to apply"
