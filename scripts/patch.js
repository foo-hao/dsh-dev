const fs = require('fs');
const src = '/Users/zhaoxs/Documents/dsh-do_smth/work/model-selection.client.js.orig';
const dst = '/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/node_modules/@deepseek-ai/dsh-client-ui-model-selection/lib/client.js';
const txt = fs.readFileSync(src, 'utf8');
const lines = txt.split('\n');
if (lines[lines.length - 1] === '') lines.pop();
const T = (n) => '\t'.repeat(n);

const orig234 = lines[233];
if (!orig234.endsWith('";') || !orig234.includes('cellChevron')) {
  console.error('PRECHECK FAIL line234 len=' + orig234.length + ' ends=' + orig234.endsWith('";'));
  process.exit(1);
}

const SLIDER_CSS =
  "._7KE1Ra_effortSlider{display:flex;align-items:center;gap:6px;flex:0 0 auto}" +
  "._7KE1Ra_slider{position:relative;width:84px;height:20px;margin:0 7px;touch-action:none;cursor:pointer;display:flex;align-items:center;outline:none}" +
  "._7KE1Ra_sliderTrack{position:relative;width:100%;height:2px;border-radius:2px;background:var(--dsw-alias-border-l2)}" +
  "._7KE1Ra_sliderFill{position:absolute;left:0;top:0;height:100%;border-radius:2px;background:var(--dsw-alias-label-secondary)}" +
  "._7KE1Ra_sliderStop{position:absolute;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--dsw-specific-menu);border:1px solid var(--dsw-alias-border-l2)}" +
  "._7KE1Ra_sliderThumb{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--dsw-alias-label-secondary);border:2px solid var(--dsw-specific-menu);box-shadow:var(--dsw-shadow-lv1)}" +
  "._7KE1Ra_slider:focus-visible ._7KE1Ra_sliderThumb{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}" +
  "._7KE1Ra_effortValue{flex:0 0 auto;max-width:52px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;color:var(--dsw-alias-label-caption);font-size:12px;line-height:18px}";

let cssLine = lines[233];
cssLine = cssLine.replace('max-width:220px', 'max-width:160px');
cssLine = cssLine.replace('._7KE1Ra_root{min-width:0;position:relative}', '._7KE1Ra_root{min-width:0;position:relative;display:flex;align-items:center;gap:6px}');
cssLine = cssLine.replace('._7KE1Ra_cellChevron{color:var(--dsw-alias-label-tertiary);flex:none}";', '._7KE1Ra_cellChevron{color:var(--dsw-alias-label-tertiary);flex:none}' + SLIDER_CSS + '";');
if (!cssLine.includes('effortSlider') || !cssLine.endsWith('";')) {
  console.error('CSS PATCH FAIL effortSlider=' + cssLine.includes('effortSlider') + ' ends=' + cssLine.endsWith('";'));
  process.exit(1);
}
lines[233] = cssLine;

const moduleNew = [
  T(3)+'"empty": "_7KE1Ra_empty",',
  T(3)+'"effortSlider": "_7KE1Ra_effortSlider",',
  T(3)+'"slider": "_7KE1Ra_slider",',
  T(3)+'"sliderTrack": "_7KE1Ra_sliderTrack",',
  T(3)+'"sliderFill": "_7KE1Ra_sliderFill",',
  T(3)+'"sliderStop": "_7KE1Ra_sliderStop",',
  T(3)+'"sliderThumb": "_7KE1Ra_sliderThumb",',
  T(3)+'"effortValue": "_7KE1Ra_effortValue"',
];
const m1New = [
  T(3)+'const [dragIndex, setDragIndex] = (0, react.useState)(null);',
  T(3)+'const draggingRef = (0, react.useRef)(false);',
];
const m2New = [
  T(3)+'const sliderTrackRef = (0, react.useRef)(null);',
  T(3)+'const itemRefs = (0, react.useRef)([]);',
];
const m3New = [
  T(3)+'const activeIndex = Math.max(0, effortChoices.findIndex((c) => c.effort === effectiveEffort));',
  T(3)+'const thumbIndex = dragIndex ?? activeIndex;',
  T(3)+'const thumbChoice = effortChoices[thumbIndex];',
  T(3)+'const busy = state.status === "selecting";',
];
const m4New = [
  T(3)+'const show = () => {',
  T(4)+'setOpen(true);',
  T(4)+'reload();',
  T(3)+'};',
  T(3)+'const close = (restoreFocus = false) => {',
  T(4)+'setOpen(false);',
  T(4)+'if (restoreFocus) queueMicrotask(() => {',
  T(5)+'triggerRef.current?.focus();',
  T(4)+'});',
  T(3)+'};',
];
const m5New = [
  T(4)+'if (event.key === "Escape" && open) {',
  T(5)+'event.preventDefault();',
  T(5)+'close(true);',
  T(5)+'return;',
  T(4)+'}',
];
const m6New = [
  T(3)+'const selectEffort = (effort) => {',
  T(4)+'if (state.current === null || effectiveEffort === effort) return;',
  T(4)+'const selection = {',
  T(5)+'provider: state.current.provider,',
  T(5)+'model: state.current.model,',
  T(5)+'...effort === void 0 ? {} : { reasoningEffort: effort }',
  T(4)+'};',
  T(4)+'lastActionRef.current = "select";',
  T(4)+'select(selection).then((accepted) => {',
  T(5)+'if (accepted) return;',
  T(5)+'const message = directory.getSnapshot().error;',
  T(5)+'if (message !== null) {',
  T(6)+'toastSeq.current += 1;',
  T(6)+'setToast({',
  T(7)+'seq: toastSeq.current,',
  T(7)+'text: t("error.action", { message })',
  T(6)+'});',
  T(5)+'}',
  T(4)+'});',
  T(3)+'};',
  T(3)+'const sliderIndexFromEvent = (event) => {',
  T(4)+'const rect = sliderTrackRef.current?.getBoundingClientRect();',
  T(4)+'const count = effortChoices.length;',
  T(4)+'if (rect === void 0 || count < 2) return 0;',
  T(4)+'const ratio = (event.clientX - rect.left) / rect.width;',
  T(4)+'return Math.max(0, Math.min(count - 1, Math.round(ratio * (count - 1))));',
  T(3)+'};',
  T(3)+'const onSliderPointerDown = (event) => {',
  T(4)+'if (locked || busy || effortChoices.length < 2) return;',
  T(4)+'draggingRef.current = true;',
  T(4)+'sliderTrackRef.current?.setPointerCapture?.(event.pointerId);',
  T(4)+'setDragIndex(sliderIndexFromEvent(event));',
  T(3)+'};',
  T(3)+'const onSliderPointerMove = (event) => {',
  T(4)+'if (!draggingRef.current) return;',
  T(4)+'setDragIndex(sliderIndexFromEvent(event));',
  T(3)+'};',
  T(3)+'const onSliderPointerUp = (event) => {',
  T(4)+'if (!draggingRef.current) return;',
  T(4)+'draggingRef.current = false;',
  T(4)+'const choice = effortChoices[sliderIndexFromEvent(event)];',
  T(4)+'setDragIndex(null);',
  T(4)+'if (choice !== void 0) selectEffort(choice.effort);',
  T(3)+'};',
  T(3)+'const onSliderPointerCancel = () => {',
  T(4)+'draggingRef.current = false;',
  T(4)+'setDragIndex(null);',
  T(3)+'};',
  T(3)+'const onSliderKeyDown = (event) => {',
  T(4)+'if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;',
  T(4)+'event.preventDefault();',
  T(4)+'event.stopPropagation();',
  T(4)+'if (effortChoices.length < 2) return;',
  T(4)+'const next = Math.max(0, Math.min(effortChoices.length - 1, activeIndex + (event.key === "ArrowRight" ? 1 : -1)));',
  T(4)+'const choice = effortChoices[next];',
  T(4)+'if (choice !== void 0) selectEffort(choice.effort);',
  T(3)+'};',
];
const m7New = [
  T(3)+'const triggerLabel = modelLabel;',
  T(3)+'const triggerAria = currentChoice === void 0 ? t("trigger.selectAria") : t("trigger.aria", { model: modelLabel });',
];
const sliderNew = [
  T(5)+'reasoning !== void 0 && effortChoices.length > 0 && (0, react_jsx_runtime.jsxs)("div", {',
  T(6)+'className: ModelSelect_module_css_default.effortSlider,',
  T(6)+'children: [',
  T(7)+'(0, react_jsx_runtime.jsxs)("div", {',
  T(8)+'ref: sliderTrackRef,',
  T(8)+'className: ModelSelect_module_css_default.slider,',
  T(8)+'role: "slider",',
  T(8)+'tabIndex: locked || effortChoices.length < 2 ? void 0 : 0,',
  T(8)+'"aria-label": t("menu.effort"),',
  T(8)+'"aria-valuemin": 0,',
  T(8)+'"aria-valuemax": effortChoices.length - 1,',
  T(8)+'"aria-valuenow": thumbIndex,',
  T(8)+'"aria-valuetext": thumbChoice?.label,',
  T(8)+'title: thumbChoice?.label,',
  T(8)+'onPointerDown: onSliderPointerDown,',
  T(8)+'onPointerMove: onSliderPointerMove,',
  T(8)+'onPointerUp: onSliderPointerUp,',
  T(8)+'onPointerCancel: onSliderPointerCancel,',
  T(8)+'onKeyDown: onSliderKeyDown,',
  T(8)+'children: [',
  T(9)+'(0, react_jsx_runtime.jsx)("div", {',
  T(10)+'className: ModelSelect_module_css_default.sliderTrack,',
  T(10)+'children: (0, react_jsx_runtime.jsx)("div", {',
  T(11)+'className: ModelSelect_module_css_default.sliderFill,',
  T(11)+'style: { width: (thumbIndex * 100 / Math.max(1, effortChoices.length - 1)) + "%" }',
  T(10)+'})',
  T(9)+'}),',
  T(9)+'effortChoices.map((choice, index) => (0, react_jsx_runtime.jsx)("span", {',
  T(10)+'className: ModelSelect_module_css_default.sliderStop,',
  T(10)+'style: { left: (index * 100 / Math.max(1, effortChoices.length - 1)) + "%" }',
  T(9)+'}, "stop:" + choice.key)),',
  T(9)+'(0, react_jsx_runtime.jsx)("div", {',
  T(10)+'className: ModelSelect_module_css_default.sliderThumb,',
  T(10)+'style: { left: (thumbIndex * 100 / Math.max(1, effortChoices.length - 1)) + "%" }',
  T(9)+'})',
  T(8)+']',
  T(7)+'}),',
  T(7)+'thumbChoice !== void 0 && (0, react_jsx_runtime.jsx)("span", {',
  T(8)+'className: ModelSelect_module_css_default.effortValue,',
  T(8)+'children: thumbChoice.label',
  T(7)+'})',
  T(6)+']',
  T(5)+'}),',
];

lines.splice(585, 621 - 586 + 1);
lines.splice(470, 510 - 471 + 1);
lines.splice(463, 0, ...sliderNew);
lines.splice(456, 4);
lines.splice(418, 5, ...m7New);
lines.splice(403, 14, ...m6New);
lines.splice(365, 6, ...m5New);
lines.splice(346, 12, ...m4New);
lines.splice(324, 1, ...m3New);
lines.splice(313, 1);
lines.splice(299, 1, ...m2New);
lines.splice(293, 1, ...m1New);
lines.splice(267, 1, ...moduleNew);
lines.splice(233, 1, cssLine);

fs.writeFileSync(dst, lines.join('\n') + '\n');
console.log('PATCHED ' + lines.length + ' lines');
