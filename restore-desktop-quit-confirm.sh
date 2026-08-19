#!/bin/bash
# Rollback the Cmd+Q confirmation patch in the DSH Desktop plugin main.js.
set -e
F="/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js"

python3 - "$F" <<'PY'
import sys
path = sys.argv[1]
src = open(path, encoding='utf-8').read()
src = src.replace('import { app, dialog } from "electron";', 'import { app } from "electron";')
old = '''	const beforeQuit = (event) => {
		event.preventDefault();
		const choice = dialog.showMessageBoxSync({
			type: "question",
			buttons: ["退出", "取消"],
			defaultId: 1,
			cancelId: 1,
			message: "确定要退出 DSH Desktop 吗？",
			detail: "退出会停止正在运行的全部会话，未完成的工作将中断。"
		});
		if (choice !== 0) return;
		requestQuit(0);
	};'''
new = '''	const beforeQuit = (event) => {
		event.preventDefault();
		requestQuit(0);
	};'''
assert old in src, 'patch block not found (already restored?)'
open(path, 'w', encoding='utf-8').write(src.replace(old, new))
print('main.js restored — restart DSH Desktop to apply')
PY
