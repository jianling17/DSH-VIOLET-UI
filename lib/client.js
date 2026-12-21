(()=>{
"use strict";
const LETTER_ASSETS={"personal":false,"seal":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNDggNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ29sZCIgeTI9IjEiIHgyPSIuNDUiPjxzdG9wIHN0b3AtY29sb3I9IiNiNzgyMzgiLz48c3RvcCBvZmZzZXQ9Ii40NSIgc3RvcC1jb2xvcj0iI2VmZDA5NyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzllNzEzOSIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0iZ2VtIiB4Mj0iLjY2IiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzhiZWFjYiIvPjxzdG9wIG9mZnNldD0iLjQiIHN0b3AtY29sb3I9IiMxMzdiNzkiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxNTM0NWIiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KPHBhdGggZD0iTTE4IDM2IDcgNTZsMTAtNCA0IDcgNC0yMCA2IDE5IDQtOCA4IDQtMTMtMjAiIGZpbGw9IiM3NjU1OWQiLz4KPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2dvbGQpIiBzdHJva2Utd2lkdGg9IjEuNiI+CjxwYXRoIGQ9Ik0yNCAxYzQgOSAxNSA1IDE0IDE2IDcgMiA3IDggMyAxMiAyIDgtNiA5LTkgMTJsLTggNi04LTZjLTMtMy0xMS00LTktMTItNC00LTQtMTAgMy0xMkM5IDYgMjAgMTAgMjQgMVoiLz4KPHBhdGggZD0iTTIyIDM5QzExIDM4IDQgMjEgMSAxNGM2IDEgOCA2IDExIDhtMTQgMTdjMTEtMSAxOC0xOCAyMS0yNS02IDEtOCA2LTExIDhNMTkgN2w1IDQgNS00Ii8+CjxlbGxpcHNlIGN4PSIyNCIgY3k9IjI0IiByeD0iMTIuNSIgcnk9IjE3IiBmaWxsPSIjM2QzMDU1Ii8+CjxlbGxpcHNlIGN4PSIyNCIgY3k9IjI0IiByeD0iMTAiIHJ5PSIxNCIgZmlsbD0idXJsKCNnZW0pIiBzdHJva2Utd2lkdGg9IjIuNSIvPjwvZz4KPHBhdGggZD0ibTI0IDExIDYgNy0zIDE0LTYgNC01LTEzIDMtOFoiIGZpbGw9IiM3NGM5YjIiIG9wYWNpdHk9Ii4zOCIvPgo8ZWxsaXBzZSBjeD0iMjEuNiIgY3k9IjE3LjUiIHJ4PSIyLjQiIHJ5PSI0LjIiIGZpbGw9IndoaXRlIiB0cmFuc2Zvcm09InJvdGF0ZSgzMCAyMiAxOCkiIG9wYWNpdHk9Ii42NyIvPgo8cGF0aCBkPSJtMjkgMjIgMSAzIDMgMS0zIDEtMSAzLTEtMy0zLTEgMy0xWiIgZmlsbD0id2hpdGUiIG9wYWNpdHk9Ii45Ii8+PC9zdmc+Cg==","art":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MDAgNDQwIiBmaWxsPSJub25lIj4KPGRlZnM+CiA8bGluZWFyR3JhZGllbnQgaWQ9InBhcGVyIiB4MT0iLjMiIHkxPSIwIiB4Mj0iLjQiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjZmZmZWZiIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZWZlMmQ1Ii8+PC9saW5lYXJHcmFkaWVudD4KIDxsaW5lYXJHcmFkaWVudCBpZD0icHVycGxlIj48c3RvcCBzdG9wLWNvbG9yPSIjYzZhOGUxIi8+PHN0b3Agb2Zmc2V0PSIuNTUiIHN0b3AtY29sb3I9IiM4MzY1YWYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM1MDM0NjkiLz48L2xpbmVhckdyYWRpZW50PgogPGcgaWQ9InNwYXJrIiBmaWxsPSIjYzA5YjYyIj48cGF0aCBkPSJNMC0xMVEwIDAtOCAwUTAgMCAwIDExUTAgMCA4IDBRMCAwIDAtMTEiLz48L2c+CiA8ZyBpZD0iZmxvd2VyIiBmaWxsPSJ1cmwoI3B1cnBsZSkiPjxwYXRoIGQ9Ik0wIDBRLTMwLTEtMjItMTZRLTE3LTIzLTgtMTVRLTEyLTMwIDAtMjhRMTItMzAgOC0xNVExNy0yMyAyMi0xNlEzMC0xIDAgMFEyNiAzIDE3IDE1UTExIDIzIDUgMTZRMyAyOCAwIDI4US01IDI4LTcgMTVRLTE3IDI0LTIxIDE0US0yNCAxIDAgMFoiLz48Y2lyY2xlIHI9IjQiIGZpbGw9IiNlYWNjODEiLz48L2c+CjwvZGVmcz4KPGNpcmNsZSBjeD0iMjQ3IiBjeT0iMjI0IiByPSIxNzQiIHN0cm9rZT0iI2I4OTA1NSIgc3Ryb2tlLW9wYWNpdHk9Ii40NSIvPgo8Y2lyY2xlIGN4PSIyNDciIGN5PSIyMjQiIHI9IjE2NCIgc3Ryb2tlPSIjYjg5MDU1IiBzdHJva2Utb3BhY2l0eT0iLjU2IiBzdHJva2UtZGFzaGFycmF5PSIxIDgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIyLjgiLz4KPHBhdGggZD0iTTI0IDI4N1ExMTYgMzQ3IDIyMCAzMzVUNDg1IDE2M00yNSAyMDRRMTE1IDEwMyAzMTAgOTdUNDY1IDExOCIgc3Ryb2tlPSIjYjg5MDU1IiBzdHJva2Utb3BhY2l0eT0iLjU2Ii8+CjxnIHRyYW5zZm9ybT0icm90YXRlKC0xMCAyNTAgMjUwKSIgc3Ryb2tlPSIjYjY4MjU3IiBzdHJva2Utd2lkdGg9IjEuNCI+CiA8cmVjdCB4PSI4NCIgeT0iMTY0IiB3aWR0aD0iMzIwIiBoZWlnaHQ9IjE5MiIgcng9IjciIGZpbGw9IiM5OTZkOGUiIHN0cm9rZT0ibm9uZSIgb3BhY2l0eT0iLjIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgNykiLz4KIDxyZWN0IHg9Ijg0IiB5PSIxNjQiIHdpZHRoPSIzMjAiIGhlaWdodD0iMTkyIiByeD0iNyIgZmlsbD0idXJsKCNwYXBlcikiLz4KIDxwYXRoIGQ9Ik04NyAzNTIgMjM3IDIzNFEyNDQgMjI2IDI1MSAyMzRMNDAxIDM1Mk04NyAxNjggMjMwIDI4MlEyNDQgMjk0IDI1OCAyODJMNDAxIDE2OCIgZmlsbD0iI2VhZDRiNyIvPgogPHBhdGggZD0iTTg3IDE2NyAyMzAgMjcxUTI0NCAyODMgMjU4IDI3MUw0MDEgMTY3WiIgZmlsbD0iI2ZmZjllZCIvPgogPHBhdGggZD0iTTExNCAxNzcgMjM2IDI2NVEyNDQgMjcxIDI1MiAyNjVMMzc1IDE3N00xMDUgMzQ0SDM4MSIgc3Ryb2tlLWRhc2hhcnJheT0iMyA0Ii8+CiA8Y2lyY2xlIGN4PSIyNDQiIGN5PSIyNjkiIHI9IjMyIiBmaWxsPSJ1cmwoI3B1cnBsZSkiLz48Y2lyY2xlIGN4PSIyNDQiIGN5PSIyNjkiIHI9IjI2IiBzdHJva2U9IiNmZmRkYWEiLz4KIDxwYXRoIGQ9Im0yMjggMjU1IDE2IDMwIDE2LTMwbS0yOCAwIDEyIDI1IDEyLTI1bS0zMiAwaDEybTE2IDBoMTIiIHN0cm9rZT0iI2Y4ZDg5NCIgc3Ryb2tlLXdpZHRoPSIyIi8+CjwvZz4KPHBhdGggZD0iTTI2NiAyMDRRMzE4IDMwIDQ2MSAxOEw0MzggNDlMNDU0IDQ0UTQyNyA4OCAzOTYgOTNMNDE2IDk0UTM4NiAxMzcgMzQxIDE0MUwzNTcgMTQ3UTMyNCAxNzggMjY2IDIwNFoiIGZpbGw9InVybCgjcHVycGxlKSIvPgo8cGF0aCBkPSJNMjQzIDI0NlEzMDcgMTIzIDQ0NiAzME0zMDUgMTUyTDMwOCAxMjBNMzM4IDEyMVEzNzEgMTE5IDM5NCAxMDNNMzcwIDg5TDM4MyA1OU00MDMgNjFMNDI1IDU1IiBzdHJva2U9IiNlM2JiODQiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxwYXRoIGQ9Ik04NyAxODZRMTE1IDEzNCA5NyA3OU04NCAxNjZRNjkgMTAyIDQwIDEwNE04NCAxNjlRNjcgMTUzIDM2IDE2N000MTMgMzI4UTQyMiAzNTAgMzg1IDM4MCIgc3Ryb2tlPSIjNTM4Njc4IiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTg4IDE2MVE1NSAxMjggNjQgOTZROTMgMTE1IDg4IDE2MVpNOTYgMTM3UTg2IDkxIDEyNiA4NVExMzIgMTA2IDk2IDEzN1pNOTIgMTcwUTEwMyAxMzcgMTM4IDEzOFExMjcgMTYzIDkyIDE3MFpNMzk1IDM2M1E0NDggMzEyIDQ1NSAzNjJRNDI0IDM2OSAzOTUgMzYzWiIgZmlsbD0iIzYxOGY3ZCIvPgo8dXNlIGhyZWY9IiNmbG93ZXIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ1IDExMSkgcm90YXRlKC0yNSkgc2NhbGUoLjg5KSIvPjx1c2UgaHJlZj0iI2Zsb3dlciIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoOTkgNzUpIHJvdGF0ZSgyMCkgc2NhbGUoMS4xKSIvPjx1c2UgaHJlZj0iI2Zsb3dlciIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTUgMTY3KSByb3RhdGUoLTQ1KSBzY2FsZSguNjUpIi8+PHVzZSBocmVmPSIjZmxvd2VyIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzNzMgMzc3KSByb3RhdGUoMjQpIHNjYWxlKC44NikiLz4KPHVzZSBocmVmPSIjc3BhcmsiIHg9IjE5MiIgeT0iODIiLz48dXNlIGhyZWY9IiNzcGFyayIgeD0iMjQxIiB5PSIyOCIvPjx1c2UgaHJlZj0iI3NwYXJrIiB4PSI0MjMiIHk9IjEzNSIvPjx1c2UgaHJlZj0iI3NwYXJrIiB4PSI1MiIgeT0iMzUzIi8+PHVzZSBocmVmPSIjc3BhcmsiIHg9IjE1NiIgeT0iMzk2Ii8+Cjwvc3ZnPgo=","css":"/* All selectors are opt-in and independent of DSH's generated CSS class hashes. */\n[data-vh-settings] {\n  width:100%;min-width:0;flex:1;display:flex;flex-direction:column;align-items:stretch;padding:2px 3px;\n  font:inherit;color:var(--dsw-alias-label-primary);box-sizing:border-box;\n}\n[data-vh-settings] .vh-controls {display:flex;align-items:center;gap:4px;min-width:0}\n[data-vh-settings] button{background:none;color:inherit;appearance:none;border:none;outline-offset:-2px;cursor:pointer;\n  border-radius:9px;display:flex;align-items:center;justify-content:center;min-width:28px;padding:6px;gap:8px;font:inherit;white-space:nowrap}\n[data-vh-settings] button:hover{background:var(--dsw-alias-interactive-bg-hover)}\n[data-vh-settings] button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary)}\n[data-vh-settings] button:disabled{opacity:.6;cursor:wait}\n[data-vh-settings] [data-vh-power]{flex:1;justify-content:flex-start;font-size:13px}\n[data-vh-settings] img{display:block;flex:none;width:20px;height:25px}\n[data-vh-settings] [data-vh-note]{text-align:left;font-size:11px;color:var(--dsw-alias-label-caption);white-space:normal}\n[data-vh-settings] [data-vh-power][aria-pressed=false] img{filter:grayscale(1)}\n[data-vh-settings][data-vh-narrow=true] .vh-controls{flex-direction:column;gap:2px}\n[data-vh-settings][data-vh-narrow=true] [data-vh-power]{justify-content:center}\n[data-vh-settings][data-vh-narrow=true] [data-vh-mode]{order:-1;min-height:30px;padding:5px}\n[data-vh-stage]{display:contents}\n[data-vh-cover],[data-vh-postcard]{display:none}\nbody[data-vh-letters]{\n  --vh-type:\"MiSans\",\"Noto Sans SC\",\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;\n  --dsw-font-family:var(--vh-type);\n  font-family:var(--vh-type);\n  --vh-rail:#f2eff3;--vh-tint:#ebe4f5;--vh-violet:#65428f;--vh-accent:#926732;--vh-rule:#ded7e6;\n  --vh-glow:#ead7f481;--vh-shadow:#4431520d;--vh-input:#fffefe;--vh-ink:#2e293a;\n  --vh-art-mode:multiply;--vh-art-tune:hue-rotate(-52deg) saturate(.62);\n}\nbody[data-vh-letters][data-ds-dark-theme]{\n  --vh-rail:#15151f;--vh-tint:#353049;--vh-violet:#cbb0f6;--vh-accent:#dfbe8b;--vh-rule:#3d394d;\n  --vh-glow:#503e694d;--vh-shadow:#0504162e;--vh-input:#23232f;--vh-ink:#f0eaf6;\n  --vh-art-mode:screen;--vh-art-tune:invert(1) hue-rotate(124deg) saturate(.58);\n}\nbody[data-vh-letters] [data-slot=\"sidebar\"]{\n  --dsw-specific-sidebar-fill:var(--vh-rail);\n  --dsw-alias-button-elevated-fill:var(--vh-input);\n  --dsw-alias-button-elevated-hover:var(--vh-tint);\n}\nbody[data-vh-letters] [data-slot=\"sidebar\"] > * {background-color:var(--vh-rail)}\nbody[data-vh-letters] [data-vh-settings][data-vh-narrow=false] .vh-controls{\n  border-top:1px solid var(--vh-rule);padding-top:7px;\n}\nbody[data-vh-letters] [data-vh-settings][data-vh-narrow=false] [data-vh-mode]{\n  font:500 12px/1.45 var(--vh-type);padding:6px 11px;\n  color:var(--vh-violet);background:var(--vh-tint);white-space:nowrap;\n}\nbody[data-vh-letters] [data-vh-settings][data-vh-narrow=false] [data-vh-mode]:hover{\n  box-shadow:0 0 0 1px color-mix(in srgb,var(--vh-violet) 52%,transparent);\n}\nbody[data-vh-letters] [data-sidebar-scrollport] [role=treeitem][data-row-key^=\"session:\"]{\n  border-radius:9px;font-weight:400;font-size:13.5px;\n}\nbody[data-vh-letters] [data-sidebar-scrollport] [role=treeitem][data-row-key^=\"session:\"][aria-selected=true]{\n  background:var(--vh-tint);color:var(--vh-violet);box-shadow:inset 2px 0 var(--vh-violet);\n}\nbody[data-vh-letters] [data-composer-card]{\n  background-color:var(--vh-input);border-radius:18px;box-shadow:0 6px 24px var(--vh-shadow);\n}\nbody[data-vh-letters] [data-composer-card]:focus-within{outline:1px solid var(--vh-violet);outline-offset:-1px}\nbody[data-vh-letters] [data-message-bubble]{\n  background-color:var(--vh-tint);border-radius:17px 17px 4px 17px;\n}\nbody[data-vh-letters] [data-chat-flow] :is(p,li){line-height:1.78}\nbody[data-vh-letters] [data-chat-flow] :is(pre,code,kbd){font-family:\"Cascadia Code\",\"JetBrains Mono\",Consolas,monospace}\nbody[data-vh-letters] [data-chat-flow] :is(blockquote,th){border-inline-color:var(--vh-rule)}\nbody[data-vh-letters] [data-chat-flow] a:focus-visible{outline:2px solid var(--vh-violet)}\nbody[data-vh-letters] [data-chat-flow] table{font-variant-numeric:tabular-nums}\nbody[data-vh-letters] [data-chat-flow] th{background-color:var(--vh-rail)}\nbody[data-vh-letters] [data-vh-stage=\"hero\"]{\n  position:relative;container:violet / inline-size;\n  display:flex;min-height:0;min-width:0;flex:1 1 0;align-items:stretch;\n  background:radial-gradient(ellipse at 76% 46%,var(--vh-glow),transparent 64%);\n}\nbody[data-vh-letters] [data-vh-stage=\"hero\"] [data-conversation-scroll]{\n  min-width:0;justify-content:safe center;\n}\nbody[data-vh-letters] [data-vh-cover]{\n  display:flex;align-items:center;justify-content:center;flex:0 0 38%;min-width:0;pointer-events:none;\n  order:2;padding-right:2.4%;box-sizing:border-box;\n}\nbody[data-vh-letters] [data-vh-plate]{\n  width:100%;max-width:min(520px,70vh);position:relative;\n}\nbody[data-vh-letters] [data-vh-postmark]{\n  position:absolute;right:1%;bottom:5%;width:clamp(72px,8cqw,100px);aspect-ratio:1;\n  display:grid;place-content:center;justify-items:center;gap:4px;box-sizing:border-box;\n  font:clamp(8px,.75cqw,10px)/1.2 Georgia,serif;letter-spacing:.09em;\n  color:var(--vh-accent);border:3px double currentColor;border-radius:50%;\n  corner-shape:round;opacity:.9;transform:rotate(-16deg);pointer-events:none;\n}\nbody[data-vh-letters] [data-vh-postmark] i{\n  font:14px/1.2 Georgia,serif;border-block:1px solid currentColor;text-align:center;width:38px;\n}\nbody[data-vh-letters] [data-vh-illustration]{\n  width:100%;max-width:min(520px,70vh);aspect-ratio:.92;\n  background-position:center;background-repeat:no-repeat;background-size:contain;\n}\nbody[data-vh-letters] [data-vh-illustration=\"portrait\"]{\n  background-size:192% auto;background-position:99% center;\n  mix-blend-mode:var(--vh-art-mode);filter:var(--vh-art-tune);\n  mask-image:linear-gradient(90deg,transparent,black 3%,black 98%,transparent),linear-gradient(0deg,transparent,black 9%,black 92%,transparent);\n  mask-composite:intersect;\n}\nbody[data-vh-letters] [data-vh-letter]{\n  color:var(--vh-accent);font:12px Georgia,serif;letter-spacing:3px;text-align:center;\n  margin:10px 0 0;padding:0 8px;\n}\nbody[data-vh-letters] [data-vh-postcard]{\n  display:flex;justify-content:center;pointer-events:none;height:clamp(92px,16vh,168px);\n  width:100%;margin:5px 0 12px;overflow:hidden;\n  background:radial-gradient(ellipse at 50% 55%,var(--vh-glow),transparent 69%);\n}\nbody[data-vh-letters] [data-vh-postcard] [data-vh-illustration]{\n  width:auto;height:100%;max-width:100%;\n}\nbody[data-vh-letters]:has([data-vh-stage=\"hero\"]) [data-vh-postcard]{height:75px}\nbody[data-vh-letters]:has([data-vh-stage=\"hero\"]) [data-vh-postcard] [data-vh-illustration=\"portrait\"]{\n  width:min(100%,170px);height:100%;background-size:217% auto;background-position:1% 53%;\n  mask-image:linear-gradient(90deg,#000 90%,transparent);mask-composite:add;\n}\n@container violet (max-width:870px){\n  body[data-vh-letters] [data-vh-postmark]{display:none}\n  body[data-vh-letters] [data-vh-cover]{flex-basis:31%}\n}\n@container violet (max-width:710px){\n  body[data-vh-letters] [data-vh-cover]{position:absolute;inset:0;opacity:.13;padding:0;justify-content:flex-end}\n  body[data-vh-letters] [data-vh-plate]{max-width:min(330px,70cqw)}\n  body[data-vh-letters] [data-vh-letter]{display:none}\n}\n@media(max-height:680px){body[data-vh-letters] [data-vh-postcard]{display:none}}\n@media(max-height:450px){body[data-vh-letters] [data-vh-cover]{display:none}}\n@media(forced-colors:active){body[data-vh-letters] :is([data-vh-cover],[data-vh-postcard]){display:none}}\nbody:not([data-vh-letters]) [data-vh-settings] [data-vh-dispatch]{display:none}\nbody[data-vh-letters] [data-vh-settings]:has([data-vh-mail]:not([hidden])) [data-vh-postcard]{margin-bottom:0}\nbody[data-vh-letters] [data-vh-settings] [data-vh-dispatch]:has([data-vh-mail]:not([hidden])){margin:0 0 10px}\nbody[data-vh-letters] [data-slot=\"sidebar\"]{--vh-title:\"Noto Serif SC\",\"Source Han Serif SC\",\"SimSun\",serif}\nbody[data-vh-letters] [data-vh-stage=hero]{\n  --vh-title:\"Noto Serif SC\",\"Source Han Serif SC\",\"STZhongsong\",\"SimSun\",serif;\n  --vh-inset:clamp(30px,6.8cqw,106px);\n  --vh-metal:color-mix(in srgb,var(--vh-accent) 92%,var(--vh-ink));\n}\n@container violet (min-width:760px){\n  body[data-vh-letters] [data-vh-stage=hero] [data-conversation-scroll]{\n    padding-inline:calc(var(--vh-inset) - 16px) clamp(0px,1.6cqw,24px);\n  }\n  body[data-vh-letters] [data-vh-stage=hero] [data-vh-cover]{flex-basis:42%;padding-right:3.8%}\n}\n@container violet (min-width:620px){\n  body[data-vh-letters] [data-vh-stage=hero] [data-composer-seat] [class$=\"_headline\"]:has([class$=\"_titleGroup\"]>[class$=\"_previewBadge\"]){\n    color:var(--vh-ink);display:flex;justify-content:flex-start;align-items:center;gap:10px;line-height:1.28;\n    font:600 clamp(31px,3.9cqw,54px)/1.4 var(--vh-title);letter-spacing:.038em;position:relative;\n    padding-top:32px;margin:0 0 clamp(10px,2.8vh,32px);\n  }\n  body[data-vh-letters] [data-vh-stage=hero] [data-composer-seat] [class$=\"_headline\"]:has([class$=\"_titleGroup\"]>[class$=\"_previewBadge\"])::before{\n    content:\"VIOLET　LETTERS\";color:var(--vh-metal);font:12px/1.2 Georgia,\"Times New Roman\",serif;\n    letter-spacing:.21em;position:absolute;top:3px;left:31px;\n  }\n  body[data-vh-letters] [data-vh-stage=hero] [data-composer-seat] [class$=\"_headline\"]:has([class$=\"_titleGroup\"]>[class$=\"_previewBadge\"]) [class$=\"_fishHitbox\"]{\n    position:absolute;left:0;top:0;color:var(--vh-metal);height:21px;width:22px;\n  }\n  body[data-vh-letters] [data-vh-stage=hero] [class$=\"_fishHitbox\"] svg{height:100%;width:100%;color:inherit}\n  body[data-vh-letters] [data-vh-stage=hero] [class$=\"_titleGroup\"]:has(>[class$=\"_previewBadge\"]){\n    justify-content:flex-start;gap:10px;\n  }\n  body[data-vh-letters] [data-vh-stage=hero] [class$=\"_titleGroup\"]>[class$=\"_previewBadge\"]{\n    font:500 11px/1.6 var(--vh-type);letter-spacing:.06em;\n    align-self:center;color:var(--vh-violet);border-radius:6px;\n  }\n  body[data-vh-letters] [data-vh-stage=hero]:has([data-composer-seat] [class$=\"_headline\"] [class$=\"_previewBadge\"]) [data-vh-letter]{display:none}\n}\n@media(max-height:585px){\n  body[data-vh-letters] [data-vh-stage=hero] [data-composer-seat] [class$=\"_headline\"]:has([class$=\"_titleGroup\"]>[class$=\"_previewBadge\"]){\n    font-size:27px;margin:0;padding-top:26px;\n  }\n  body[data-vh-letters] [data-vh-settings] [data-vh-dispatch]{display:none}\n}\n\n/* The envelope opens once when attention is needed. Never loop on a timer. */\n[data-vh-dispatch]{--vh-stock:#fffcf6;--vh-mail-ink:#674686;display:flex;justify-content:center;min-width:0}\nbody[data-ds-dark-theme] [data-vh-dispatch]{--vh-stock:#2c273a;--vh-mail-ink:#dec4fc}\n[data-vh-dispatch] button[data-vh-mail],#nav [data-vh-dispatch] button[data-vh-mail]{\n  display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;\n  background:transparent;color:var(--vh-mail-ink);font:500 13px/1.5 \"MiSans\",\"Noto Sans SC\",\"Microsoft YaHei UI\",sans-serif;\n  letter-spacing:.02em;padding:1px 8px 2px;border:none;max-width:100%;width:auto;cursor:pointer;\n  border-radius:9px;transition:background-color .18s;\n}\n[data-vh-dispatch] [data-vh-mail][hidden],#nav [data-vh-dispatch] [data-vh-mail][hidden]{display:none!important}\n[data-vh-dispatch] [data-vh-mail] span{overflow:hidden;text-overflow:ellipsis;min-width:0}\n[data-vh-dispatch] [data-vh-mail] svg{flex:none}\n[data-vh-dispatch] [data-vh-mail]:hover,#nav [data-vh-dispatch] [data-vh-mail]:hover{background:color-mix(in srgb,currentColor 8%,transparent)}\n[data-vh-dispatch] [data-vh-mail]:focus-visible{outline:2px solid currentColor;outline-offset:1px}\n[data-vh-mail-state=waiting]{--vh-mail-ink:#885415}\n[data-vh-mail-state=stopped]{--vh-mail-ink:#9c344c}\n[data-vh-mail-state=delivered]{--vh-mail-ink:#126456}\nbody[data-ds-dark-theme] [data-vh-mail-state=waiting]{--vh-mail-ink:#efc18c}\nbody[data-ds-dark-theme] [data-vh-mail-state=stopped]{--vh-mail-ink:#ffafc6}\nbody[data-ds-dark-theme] [data-vh-mail-state=delivered]{--vh-mail-ink:#8bd5c9}\n[data-vh-mail] :is(.vh-flap-up,.vh-glint){opacity:0}\n[data-vh-mail] .vh-flap-up{transform-origin:20px 14px;transform:scaleY(.15)}\n[data-vh-mail] .vh-flap-down{transform-origin:20px 14px}\n[data-vh-mail] .vh-glint{transform-origin:34px 6px}\n[data-vh-mail]:is(:hover,:focus-visible,[data-vh-mail-state=waiting],[data-vh-mail-state=stopped]) .vh-flap-up{transform:scaleY(1);opacity:1}\n[data-vh-mail]:is(:hover,:focus-visible,[data-vh-mail-state=waiting],[data-vh-mail-state=stopped]) :is(.vh-flap-down,.vh-wax){opacity:0;transform:scaleY(.1)}\n[data-vh-mail]:is(:hover,:focus-visible,[data-vh-mail-state=waiting],[data-vh-mail-state=stopped]) .vh-paper{transform:translateY(-7px)}\n[data-vh-mail-state=waiting] .vh-glint{opacity:1}\n@media(prefers-reduced-motion:no-preference){\n  [data-vh-mail] :is(.vh-flap-up,.vh-flap-down,.vh-paper,.vh-wax){transition:opacity .18s ease,transform .32s cubic-bezier(.21,.74,.29,1)}\n  [data-vh-mail-state=waiting] .vh-glint{animation:vh-letter-glint .68s ease-out both}\n  @keyframes vh-letter-glint{0%{opacity:0;transform:scale(.15) rotate(-25deg)}60%{opacity:1;transform:scale(1.16)}100%{opacity:1;transform:scale(1)}}\n}\n@media(prefers-reduced-motion:reduce){[data-vh-dispatch] button[data-vh-mail]{transition:none!important}}\n@media(forced-colors:active){[data-vh-dispatch]{--vh-stock:Canvas}[data-vh-mail] svg{display:none}}\n\n/* Reading mode. Keep table semantics, native selection, keyboard scroll and code controls. */\nbody[data-vh-letters] [data-chat-flow] {\n  --vh-page:var(--dsw-alias-bg-base);\n  --vh-pen:color-mix(in srgb,var(--vh-violet) 74%,var(--vh-ink));\n  --vh-wash:color-mix(in srgb,var(--vh-tint) 38%,var(--vh-page));\n  --vh-print:color-mix(in srgb,var(--vh-rule) 75%,var(--vh-page));\n}\nbody[data-vh-letters] [data-chat-flow] :is(h1,h2,h3,h4){\n  text-wrap:pretty;\n  color:var(--vh-ink);font-weight:600;\n  letter-spacing:.01em;\n}\nbody[data-vh-letters] [data-chat-flow] :is(h2,h3){\n  margin-block:1.28em .74em;\n}\nbody[data-vh-letters] [data-chat-flow] blockquote{\n  border-inline-start:2px solid var(--vh-accent);padding-inline-start:14px;\n  color:color-mix(in srgb,var(--vh-ink) 84%,var(--vh-violet));\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide{\n  display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;\n  margin-inline:0;padding:0;overflow-x:auto;overscroll-behavior-x:contain;\n  scrollbar-width:thin;scrollbar-color:var(--vh-violet) transparent;\n  border-block:1px solid var(--vh-rule);\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide:focus-visible{\n  outline:2px solid var(--vh-violet);outline-offset:2px\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide > table{\n  width:100%;max-width:none;table-layout:auto;margin:0;\n  border-spacing:0;\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide > table > :is(thead,tbody) > tr > :is(th,td){\n  font-size:max(13px,calc(var(--dsh-content-font-size,14px) - .5px));\n  line-height:1.68;\n  white-space:normal;word-break:normal;overflow-wrap:anywhere;\n  min-width:5.2em;max-width:none;text-wrap:pretty;\n  padding:9px clamp(7px,1.7cqw,15px);\n  border-color:var(--vh-print);vertical-align:top;\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide table tr > :is(th,td):first-child{min-width:3.2em}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide table thead tr th{\n  font-weight:600;color:var(--vh-pen);background:var(--vh-wash);border-color:var(--vh-rule)\n}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide tbody tr:last-child td{border-bottom:0}\nbody[data-vh-letters] [data-chat-flow] .md-table-wide tbody tr:hover td{background-color:var(--vh-wash)}\nbody[data-vh-letters] [data-chat-flow] :is(p,li,td) > code{\n  display:inline;\n  white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere;\n  color:var(--vh-pen);background:var(--vh-wash);border-color:var(--vh-rule);\n  padding:1px 4px;border-radius:5px;box-decoration-break:clone\n}\nbody[data-vh-letters] [data-chat-flow] pre code {\n  font-size:max(12.5px,calc(var(--dsh-content-font-size,14px) - 1px));\n  line-height:1.65;\n}\nbody[data-vh-letters] [data-chat-flow] [data-code-block-banner]{\n  color:var(--vh-pen);font-size:max(12px,calc(var(--dsh-content-font-size-secondary,13px) - 1px));\n  border-bottom:1px solid var(--vh-print);\n}\nbody[data-vh-letters] [data-chat-flow] p{ text-wrap:pretty }\nbody[data-vh-letters] [data-chat-flow] [data-message-bubble]{overflow-wrap:anywhere}\n"};
const AGENT_CSS=":host {\n  --fg:#312b41;--dim:#686076;--bg:#fffdff;--line:#e5dfeb;\n  --brass:#93602e;--petal:#e1d2f8;--engraving:#906d50;--panel:#fdfbf8;\n  --title:Georgia,\"Noto Serif SC\",\"Source Han Serif SC\",\"STZhongsong\",\"SimSun\",serif;\n  --accent:#67439d;--soft:#f2edf9;--good:#146d62;--problem:#a53544;--pause:#91500d;\n  display:block;color:var(--fg);font:14px/1.55 \"MiSans\",\"Noto Sans SC\",\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;\n  font-weight:400;container:agent / inline-size;text-align:start;\n}\n:host([native-dock]){\n  --side:var(--dsh-composer-side-clearance,0px);\n  width:calc(100% - 2 * var(--side));max-width:var(--dsh-composer-card-max-width,100%);\n  margin-inline:auto;box-sizing:border-box;\n}\n:host([waiting]) .bar{border-color:color-mix(in srgb,var(--pause) 45%,var(--line))}\n#attention{display:none;color:var(--pause);font-size:12px;white-space:nowrap}\n:host([dark]){\n  --brass:#e1bc86;--petal:#5b4178;--engraving:#d7b884;--panel:#191923;\n  --fg:#f0ecf9;--dim:#b2abc3;--bg:#21202b;--line:#423e51;--accent:#cdb3ff;\n  --soft:#393048;--good:#86dbc6;--problem:#ffabb7;--pause:#f5c185;\n}\n:host([hidden]),[hidden]{display:none!important}\n*{box-sizing:border-box}\nbutton,input{font:inherit;color:inherit;letter-spacing:inherit}\nbutton{appearance:none;border:0;background:none;border-radius:8px;cursor:pointer;display:flex;\n  align-items:center;justify-content:center;gap:8px;padding:7px}\nbutton:hover,button:focus-visible{background:var(--soft);color:var(--accent)}\nbutton:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}\nsvg{display:block;flex:none}\n.bar,header,.row,.icons,.status,.label,.toolbar,.meta{display:flex;align-items:center}\n.bar{padding:3px;background:var(--bg);border:1px solid var(--line);\n  border-radius:15px;margin:6px 0;gap:2px}\n#fold{flex:1;justify-content:flex-start;min-width:0;gap:10px;border-radius:11px;padding:6px 10px}\n#total{font-weight:550;white-space:nowrap;font-variant-numeric:tabular-nums}\n.icons{flex:none;padding-left:5px}\n.icon{display:grid;place-items:center;width:29px;height:29px;border-radius:50%;color:#251e35;background:var(--tone);flex:none}\n.icons .icon,.extra{margin-left:-5px;border:1.5px solid var(--bg)}\n.icon{\n position:relative;\n background:radial-gradient(ellipse at 45% 16%,color-mix(in srgb,var(--tone) 58%,white),var(--tone) 76%,color-mix(in srgb,var(--tone) 85%,#281745));\n}\n.icon::before{content:\"\";position:absolute;inset:2px;clip-path:polygon(50% 0,62% 6%,76% 6%,83% 18%,96% 25%,96% 40%,100% 50%,95% 62%,94% 75%,82% 82%,75% 94%,61% 95%,50% 100%,38% 95%,25% 94%,17% 82%,6% 75%,5% 62%,0 50%,5% 38%,6% 25%,17% 18%,25% 6%,38% 5%);background:#ffffff38;pointer-events:none}\n.icon>svg{position:relative;stroke-width:1.85}\n.icons .icon[data-phase=waiting]::after,.icons .icon[data-phase=interrupted]::after{content:\"\";position:absolute;right:0;bottom:0;width:6px;height:6px;background:var(--pause);border:1px solid var(--bg);border-radius:99px;z-index:1}\n.icons .icon[data-phase=interrupted]::after{background:var(--problem)}\n:host([native-dock]) .bar{box-shadow:0 1px 4px #45315406}\n.extra{display:grid;place-items:center;min-width:29px;padding-inline:3px;height:29px;border-radius:50%;font-size:11px;background:var(--soft)}\n.extra-3{display:none}\n#stats,.meta,.status,#notice,.empty,.toolbar,.caption{font-size:12px;color:var(--dim)}\n#stats{text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#arrow{margin-left:auto;color:var(--dim)}\n#fold[aria-expanded=true] #arrow{transform:rotate(180deg)}\n#switch{color:var(--accent);font-size:13px;padding:8px 10px;border-radius:11px}\n#drawer{background:var(--bg);border:1px solid var(--line);padding:6px 16px;border-radius:15px;\n  margin:6px 0;max-height:min(36vh,410px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}\nheader{justify-content:space-between;padding:3px 0;color:var(--dim);font-size:13px;gap:8px}\n#heading{overflow-wrap:anywhere;min-width:0}\n:host(:not([panel])) .mast{position:sticky;top:-6px;margin-inline:-5px;padding:2px 5px;background:var(--bg);z-index:2;border-bottom:1px solid var(--line)}\n:host(:not([panel])) header{padding:0;gap:4px}\n#close{flex:none}\n#locate{color:var(--pause);font-size:12px;min-height:30px;margin-left:auto;white-space:nowrap}\n#locate[data-phase=\"未正常结束\"]{color:var(--problem)}\n#locate:not([hidden])+#close{margin-left:0}\n#locate::after{content:'↓';font:15px Georgia}\n@container agent (max-width:355px){header:has(#locate:not([hidden])) #heading{display:none}#locate{margin-left:0}}\n.row{width:100%;text-align:left;gap:12px;padding:11px 3px;border-radius:0}\n[role=listitem]+[role=listitem]{border-top:1px solid var(--line)}\n.row .label{flex:1;min-width:0;display:block}\n.row bdi{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;font-size:14px;font-weight:400}\n.meta{line-height:1.7;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.status{gap:5px;flex:none;font-weight:500}\n.status svg{flex:none}.status.live{color:var(--accent)}\n.status.done{color:var(--good)}\n.status.waiting,.status.migration{color:var(--pause)}\n.status.interrupted{color:var(--problem)}\n.live:before{content:\"\";width:7px;height:7px;background:currentColor;border-radius:50%;\n  box-shadow:0 0 0 3px color-mix(in srgb,currentColor 13%,transparent);margin-right:2px}\n.forward{color:var(--dim);display:block;width:15px}\n#notice{color:var(--problem);background:var(--bg);padding:7px 10px;line-height:1.7;border:1px solid var(--line);border-radius:12px;margin-block:5px}\n#notice button{display:inline-flex;white-space:nowrap;padding:3px 6px;margin:0 3px}\n#dismiss{background:var(--soft);color:var(--fg)}\n.empty{padding:22px 0;text-align:center}\n#clear{color:var(--accent);margin:4px auto}\n:host([panel]){height:100%;min-height:0;display:flex;flex-direction:column;overflow:auto;scrollbar-width:thin}\n:host([panel]) #drawer{display:flex;flex-direction:column;flex:1;min-height:0;border:0;max-height:none;\n padding:0 17px;background:none;margin:0;overflow:visible}\n:host([panel]) .mast{position:relative;isolation:isolate;flex:none;margin:0 -17px;padding:12px 18px 13px;\n background:linear-gradient(115deg,color-mix(in srgb,var(--petal) 22%,transparent),transparent 74%)}\n:host([panel]) .mast:after{content:\"\";position:absolute;left:18px;right:18px;bottom:0;height:1px;background:linear-gradient(90deg,var(--brass) 29px,transparent 29px 34px,var(--line) 34px)}\n:host([plain]) .sprig,:host([plain]) .caption>span{display:none}\n:host([plain]) .mast{background:none}\n:host([plain]) header,:host([plain]) #counts{font-family:inherit;margin-right:0;padding-right:0}\n:host([plain]) .caption{justify-content:flex-end}\n.sprig{pointer-events:none;position:absolute;right:10px;bottom:0;opacity:.86;color:var(--engraving);z-index:-1}\n.caption{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;color:var(--brass);\n font:600 10px/1.6 Georgia,\"Times New Roman\",serif;letter-spacing:2.25px}\n.caption>span{white-space:nowrap}\n#inline{padding:4px 3px;font:12px/1.6 \"MiSans\",\"Noto Sans SC\",\"Microsoft YaHei UI\",sans-serif;gap:5px;letter-spacing:normal;color:var(--accent)}\n:host([panel]) header{font:600 19px/1.5 var(--title);letter-spacing:.025em;padding:6px 86px 3px 0;color:var(--fg)}\n:host([panel]) #heading{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#counts{display:flex;flex-wrap:wrap;gap:0 10px;margin:0 82px 0 0;color:var(--dim);font-size:12px;line-height:1.75}\n#counts span{position:relative;white-space:nowrap}\n#counts span:not(:last-child)::after{content:'·';position:absolute;right:-7px;color:var(--brass)}\n#counts span:last-child{margin-right:-5px}\n:host([panel][plain]) header,:host([panel][plain]) #counts{padding-right:0;margin-right:0;font-family:inherit}\n.toolbar{display:block;flex:none;margin:13px 0 2px}\n.toolbar label{display:flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--bg) 65%,transparent);padding:0 10px}\n.toolbar label:focus-within{outline:2px solid var(--accent);outline-offset:-1px}\ninput{border:0;background:transparent;min-width:0;width:100%;padding:7px 2px;font-size:13px}\ninput:focus-visible{outline:none}\ninput::placeholder{color:var(--dim)}\n#matches{white-space:nowrap;color:var(--accent);font:12px/1.2 \"Cascadia Code\",Consolas,monospace}\n.tabs{display:flex;align-items:center;gap:clamp(6px,4cqw,22px);flex-wrap:wrap;margin-top:6px;border-bottom:1px solid var(--line)}\n.tabs button{font-size:12px;gap:4px;min-height:33px;white-space:nowrap;position:relative;padding:6px 2px;border-radius:5px 5px 0 0}\n.tabs button>span{font-family:\"Cascadia Code\",Consolas,monospace;letter-spacing:-.025em;font-size:12px}\n.tabs [aria-pressed=true]{color:var(--accent);font-weight:600}\n.tabs [aria-pressed=true]::after{content:\"\";position:absolute;left:2px;right:2px;bottom:-1px;height:2px;border-radius:1px;background:currentColor}\n#pending{color:var(--pause)}#stopped{color:var(--problem)}\n:host([panel]) #rows{flex:1;overflow-y:auto;scrollbar-width:thin;overscroll-behavior:contain;scroll-padding-block:4px;min-height:42px;\n padding:0 5px 8px;margin:0 -5px;scrollbar-color:color-mix(in srgb,var(--dim) 43%,transparent) transparent}\n:host([panel]) #rows:has(+.empty:not([hidden])){display:none}\n:host([panel]) .row{padding:13px 4px;display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:3px 10px;align-items:center}\n:host([panel]) button.row{border-radius:10px}\n:host([panel]) .row .label{display:contents}\n:host([panel]) .row .icon{grid-area:1 / 1 / 3 / 2;width:31px;height:31px}\n:host([panel]) .row bdi{grid-area:1 / 2;white-space:normal;overflow-wrap:anywhere;\n display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-weight:500}\n:host([panel]) .row:focus-visible bdi{-webkit-line-clamp:4}\n:host(:not([panel])) .row:is([data-located],:focus-visible) bdi{white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}\n:host([panel]) .row .status{grid-area:1 / 3;align-self:start;margin-top:2px}\n:host([panel]) .row .meta{grid-area:2 / 2 / auto / -1;margin-top:0;font-variant-numeric:tabular-nums;white-space:normal;overflow-wrap:anywhere}\n:host([panel]) .forward{display:none}\n:host([panel]) #notice{margin:6px 10px;padding:10px;flex:none}\n:host([panel]) [role=listitem][hidden]+[role=listitem]:not([hidden]){border-color:transparent}\n:host([panel]) [role=listitem]:not([hidden])~[role=listitem]:not([hidden]){border-color:var(--line)}\n@container agent (max-width:560px) {\n  .icons .icon:nth-child(n+4),.extra-6{display:none}\n  .extra-3{display:grid}\n  .icons .icon{margin-left:-6px}\n  #switch span{display:none}\n  #fold{gap:7px}\n  #drawer{padding:5px 10px}\n  .row{gap:8px}\n  .forward{display:none}\n}\n@container agent (max-width:410px) {\n  #stats{display:none}\n  #attention:not(:empty){display:block}\n  :host([panel]) #drawer{padding-inline:13px}\n  :host([panel]) .mast{margin-inline:-13px;padding:10px 14px 13px}\n  :host([panel]) .mast:after{left:14px;right:14px}\n  :host([panel]) .row{padding:12px 2px;gap:3px 8px}\n  .sprig svg{width:66px;height:58px}\n  :host([panel]) header{padding-right:63px;font-size:17px}\n  #counts{margin-right:56px}\n  .tabs{gap:clamp(4px,2.8cqw,10px)}\n  .toolbar label{padding-inline:7px}\n}\n@container agent (max-width:364px){\n  #attention{display:none!important}\n}\n@container agent (max-width:316px) {\n  .icons .icon:nth-child(n+2),.extra{display:none}\n  #fold{padding:6px}\n  .row{display:grid;grid-template-columns:auto 1fr;align-items:start}\n  .status{grid-column:2}\n  :host([panel]) .row{grid-template-columns:29px minmax(0,1fr) auto}\n  :host([panel]) .row .icon{width:27px;height:27px}\n  .tabs button{gap:2px;padding-inline:1px}\n  #counts{font-size:12px}\n  #switch{padding:6px}\n  .toolbar label{min-width:100%}\n}\n@container agent (max-width:262px){\n  :host([panel]) .row{grid-template-columns:29px minmax(0,1fr)}\n  :host([panel]) .row .status{grid-area:3 / 2}\n  .sprig,.caption>span{display:none}\n  :host([panel]) header{padding-right:0}\n  #counts{margin-right:0}\n}\n@media(max-height:570px){\n  .sprig,:host([panel]) header,#counts{display:none}\n  :host([panel]) .mast{padding-block:4px}\n  .toolbar{margin-top:7px}\n}\n@media(forced-colors:active){\n  .sprig{display:none}.tabs [aria-pressed=true]{outline:1px solid Highlight}\n  .icon:before{display:none}\n}\n@media(forced-colors:active){.icon{color:CanvasText;border:1px solid CanvasText}}\n.row[data-located]{border-radius:9px;background:var(--soft);box-shadow:inset 2px 0 var(--accent)}\n.row[data-located=\"待响应\"]{background:color-mix(in srgb,var(--pause) 9%,transparent);box-shadow:inset 2px 0 var(--pause)}\n.row[data-located=\"未正常结束\"]{background:color-mix(in srgb,var(--problem) 8%,transparent);box-shadow:inset 2px 0 var(--problem)}\n";
// Only directory entries, task timing and aggregate usage are presented.
// Child transcripts, tool arguments, credentials and model replies are not used.
const modes = new Map([['continuable','可继续'],['one-shot','单次'],['external','外部执行'],['unknown','类型未知']]);
const stages = new Map([
  ['待响应','waiting'],['未正常结束','interrupted'],['运行中','live'],
  ['本轮结束','done'],['空闲','idle'],['待确认','unknown'],['待迁移','migration'],['外部','external']
]);
function metric(total){
  return Number.isSafeInteger(total) && total>=0;
}
function readMetrics(values){
  const usage = values?.tokenUsage, timing = values?.subagentTiming;
  const parts=[usage?.uncachedInputTokens,usage?.cacheReadTokens,usage?.cacheWriteTokens,usage?.outputTokens];
  const sum=parts.every(metric) ? parts.reduce((a,b)=>a+b,0) : undefined;
  const active=timing?.active;
  const duration=metric(timing?.settledMs) ? timing.settledMs : undefined;
  return {
    tokens:metric(sum)?sum:undefined,
    duration, since:metric(active?.since)?active.since:undefined, through:metric(active?.through)?active.through:undefined
  };
}
function elapsed(row, now){
  if(!metric(row.duration))return;
  if(row.since===undefined)return row.duration;
  const end=row.phase==='运行中'?now:row.through;
  if(!metric(end)||end<row.since)return;
  const ms=row.duration+(end-row.since);
  return metric(ms)?ms:undefined;
}
function formatTime(ms){
  if(!metric(ms))return '';
  const s=Math.floor(ms/1000);
  if(s<60)return s+' 秒';
  const pad=n=>String(n).padStart(2,'0');
  return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60);
}
function viewText(...strings){
  const text=strings.find(s=>typeof s==='string' && s.trim());
  if(!text)return;
  const safe=text.trim().replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,500);
  return safe.replace(/[\uD800-\uDBFF]$/,'');
}
function catalog(state, root, status) {
  const p = state?.projectionsBySession?.[root];
  const list = p?.values?.subagentCatalog;
  if (!root || !['ready','idle'].includes(p?.state) || !Array.isArray(list)) return [];
  const seen = new Set([root]), result = [];
  for (const item of list) {
    const id = item?.id;
    if (typeof id !== 'string' || !id.trim() || seen.has(id) || /[\u0000-\u001f\u007f\ud800-\udfff]/u.test(id)) continue;
    seen.add(id);
    const external=item.mode==='external';
    const child = external?undefined:state.byId?.[id];
    const stale=state.projectionsBySession?.[id]?.state;
    const migration=child?.formatStatus==='migration-required'||stale==='migration-required';
    const values=migration||stale==='error'?undefined:child?.projectionValues;
    const signal=status?.get?.(id);
    const running = signal?.running ?? child?.running;
    const ended=values?.subagentTiming?.lastTurnCompleted;
    const phase = external ? '外部' : migration ? '待迁移' :
      signal?.pendingInteraction!=null ? '待响应' :
      running===true ? '运行中' : running!==false||stale==='error' ? '待确认' :
      ended===true ? '本轮结束' : ended===false?'未正常结束':'空闲';
    const label = viewText(item.label,child?.displayTitle,child?.title,item.name,id);
    const name = viewText(item.name);
    const mode=modes.has(item.mode)?item.mode:'unknown';
    result.push({id,label,phase,mode,name:name!==label?name:undefined,
      canOpen:!external&&!migration&&['one-shot','continuable'].includes(mode),
      ...readMetrics(values)});
  }
  return result;
}
function identity() {
  const ids = new Map();
  return id=>{
    if (!ids.has(id)) ids.set(id,ids.size);
    return ids.get(id);
  };
}
function summary(rows){
  const counts=new Map();
  for(const row of rows)counts.set(row.phase,(counts.get(row.phase)||0)+1);
  return [...stages.keys()].filter(k=>counts.has(k)).map(k=>counts.get(k)+' '+k).join(' · ');
}
function childAddress(parent,row){
  if(!row.canOpen || !parent || !row.id || row.id===parent ||
     !['one-shot','continuable'].includes(row.mode))return;
  return 'dsh-resource://subagentchat/session/'+encodeURIComponent(row.id)+'?parent='+encodeURIComponent(parent)+'&mode='+row.mode;
}

// Original 24-unit line motifs for the local widget and the offline examples.
const inkMarks={
 quill:'M3 21 17 7M6 18l1-8 6-6c3-3 7-2 8-2 0 2 1 6-2 9l-2 2h-4l2 2-2 2-7 1Z',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 layers:'m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 16l2.5-5.5L16 8l-2.5 5.5L8 16Z',
 book:'M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 stamp:'M5 15c0-3 4-2 4-5 0-2-1-3-1-5 0-4 8-4 8 0 0 2-1 3-1 5 0 3 4 2 4 5v2H5v-2ZM4 21h16',
 pen:'m3 15 12-12 6 6L9 21H3v-6Zm9-9 6 6M4 15l5 5',
 panel:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm11 0v16',
 arrow:'m7 10 5 5 5-5',
 open:'M7 17 17 7M8 7h9v9',
 close:'M6 6l12 12M18 6 6 18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 check:'m4 12 5 5L20 6',
 warning:'M12 6v7m0 4v.3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
 clock:'M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 plus:'M5 12h14M12 5v14',
 folder:'M2 6a1 1 0 0 1 1-1h6l2 2h10v12H2V6Z',
 moon:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 send:'M12 20V4M5 11l7-7 7 7',
 star:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z',
};
function glyph(key,size=16){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 for(const [k,v] of Object.entries({width:size,height:size,fill:'none',viewBox:'0 0 24 24',stroke:'currentColor','stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true})){
    svg.setAttribute(k,String(v));
 }
 path.setAttribute('d',inkMarks[key]||inkMarks.star);svg.append(path);return svg;
}
const tones=['#66d9c7','#ffbb76','#c1a9ff','#8dc3ff','#ff9fb5','#c0da80','#f8cf77','#95d7ee'];
// Keep the fewest visible marks informative, even when a late task needs a reply.
function rankedFaces(rows,serial){
  const order=new Map([['待响应',0],['未正常结束',1],['运行中',2]]);
  return rows.map(r=>({r,n:serial(r.id)})).sort((a,b)=>(order.get(a.r.phase)??3)-(order.get(b.r.phase)??3)||a.n-b.n);
}
function faceOrder(rows,serial){
  const ranked=rankedFaces(rows,serial), ascending=(a,b)=>a.n-b.n;
  // The same first three are visible in the sidebar. Small groups stay in creation order.
  return ranked.slice(0,3).sort(ascending).concat(ranked.slice(3,6).sort(ascending));
}
function trail(rows,serial){
  const visible=faceOrder(rows,serial).slice(0,3);
  return {colors:visible.map(({n})=>tones[n%tones.length]),
    waiting:rows.some(r=>r.phase==='待响应'),label:rows.length+' 个子智能体，'+summary(rows)};
}
// A pressed violet, engraved on the right-hand stationery.
function sprig(){
 const wrap=document.createElement('span');
 wrap.className='sprig';wrap.setAttribute('aria-hidden','true');
 wrap.innerHTML=`<svg width="96" height="75" viewBox="0 0 104 82" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
   <g stroke-width="1.15">
     <path d="M99 81C66 72 47 47 19 47m74 32C63 62 83 28 51 14M79 72C57 60 48 69 27 61m52 9C64 56 57 56 54 28"/>
     <path d="M73 46q-11-9-5-26q10 12 5 26Zm2 10q-1-21 18-25Q90 51 75 56Zm-15-7Q43 44 38 29q14 1 22 20ZM46 55Q34 43 30 29q13 8 16 26ZM58 66Q38 77 19 65q18-5 39 1ZM64 60Q47 68 35 54q19-2 29 6ZM43 64Q34 55 25 57q7 9 18 7Z" fill="currentColor" fill-opacity=".11"/>
     <path d="m76 54 13-18m-19-9 3 17M42 34l17 14M27 66l29 1M42 57l20 4"/>
   </g>
   <g fill="var(--petal)" stroke="var(--accent)" stroke-width=".95">
     <path d="M21 44C7 38 14 23 23 35c0-12 17-12 8 5 16-3 10 14-3 8 10 15-15 19-9 2C6 58-2 41 21 44Z"/>
     <path d="M50 16C34 14 40-1 51 10c2-12 15-8 7 3 12-2 11 10-2 6 5 12-11 16-8 1-12 8-13-4 2-4Z"/>
     <path d="M83 23c-11-8-4-18 1-8 7-12 13-1 5 4 7-2 7 7-5 6Z"/>
     <path d="M20 45q6 0 11-5m-7 4-2-8m2 9-4 7m4-8 4 4M51 11l2 5 5-3m-7 6 2-3 4 3"/>
   </g>
   <g stroke="none" fill="var(--brass)"><circle cx="24" cy="44" r="2.5"/><circle cx="53" cy="16" r="2"/><path d="M25 9q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Zm73 40q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z"/><circle cx="8" cy="30" r="1.3"/><circle cx="15" cy="24" r="1"/></g>
 </svg>`;
 return wrap;
}
function badge(n){
 const el=document.createElement('span');
 el.className='icon';
 const kinds=['quill','code','layers','compass','book','pulse','stamp','pen'];
 el.style.setProperty('--tone',tones[n%tones.length]);
 el.append(glyph(kinds[(n+Math.floor(n/8))%8],16));
 return el;
}

// A status card only. No transcript, task title or session ID goes to the illustration.
function letterStatus(rows){
  if(!rows?.length)return;
  const count=phase=>rows.filter(r=>r.phase===phase).length;
  const pending=count('待响应'),error=count('未正常结束'),running=count('运行中'),done=count('本轮结束');
  if(pending)return {key:'waiting',target:'待响应',label:pending+' 项待你回应'};
  if(error)return {key:'stopped',target:'未正常结束',label:error+' 项未正常结束'};
  if(running)return {key:'writing',target:'运行中',label:running+' 项进行中'};
  if(done===rows.length)return {key:'delivered',target:'本轮结束',label:done+' 项本轮结束'};
  return {key:'idle',target:'',label:rows.length+' 个子智能体'};
}
function postOffice(){
  const boxes=new Map(),listeners=new Set();
  const notify=()=>{for(const fn of listeners)fn()};
  return {
    attach(){
      let live=true;
      return {
        update(rows,focus){
          if(!live)return;
          const next=letterStatus(rows),last=boxes.get(this);
          if(!next){if(boxes.delete(this))notify();return}
          boxes.set(this,{...next,focus});
          if(!last||last.label!==next.label||last.key!==next.key)notify();
        },
        close(){live=false;if(boxes.delete(this))notify()}
      }
    },
    read(){return boxes.size===1?boxes.values().next().value:undefined},
    subscribe(fn){listeners.add(fn);fn();return()=>listeners.delete(fn)}
  };
}
function mountPost(container,office){
  const b=document.createElement('button');
  b.type='button';
  b.hidden=true;
  b.setAttribute('data-vh-mail','');
  b.innerHTML=`<svg width="34" height="32" viewBox="0 0 40 36" fill="none" stroke-linejoin="round" stroke="currentColor" aria-hidden="true">
    <path d="M4 14h32v18H4z" fill="currentColor" fill-opacity=".1"/>
    <path class="vh-flap-up" d="M4 14 18.6 4.3a2.6 2.6 0 0 1 2.8 0L36 14l-16 12Z" fill="currentColor" fill-opacity=".14"/>
    <g class="vh-paper">
      <path d="M8 13h24v16H8Z" fill="var(--vh-stock)"/>
      <path d="M12 17h13m-13 3h16m-16 3h7" opacity=".53"/>
    </g>
    <path d="M4 14 20 24 36 14v18H4Z" fill="var(--vh-stock)"/>
    <path d="M4 32 16.8 22m6.4 0L36 32" opacity=".6"/>
    <path class="vh-flap-down" d="M4 14h32L20 26Z" fill="var(--vh-stock)"/>
    <circle class="vh-wax" cx="20" cy="24" r="3.2" fill="currentColor"/>
    <path class="vh-glint" stroke="none" fill="currentColor" d="M34 0q.5 5.5 5.5 6Q34.5 6.5 34 12q-.5-5.5-5.5-6Q33.5 5.5 34 0Z"/>
  </svg><span></span><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>`;
  const label=b.querySelector('span');
  const refresh=()=>{
    const state=office.read();b.hidden=!state;
    if(!state){delete b.dataset.vhMailState;label.textContent='';b.removeAttribute('aria-label');b.title='';return}
    b.dataset.vhMailState=state.key;
    label.textContent=state.label;
    b.title=state.label+'，在会话内定位';
    b.setAttribute('aria-label',b.title);
  };
  b.onclick=()=>{
    const current=office.read();
    if(current&&current.label===label.textContent)current.focus(current.target);
    else refresh();
  };
  container.append(b);
  const stop=office.subscribe(refresh);
  return ()=>{stop();b.onclick=null;b.remove()};
}

// Both the host and the offline showcase mount this same view.
// Host data is always assigned as text. HTML below is a build-time constant.
function mount(container,{native=false,panel=false,openPanel,openChild,onReturn,memory,office,serial=identity(),title}={}){
  const host=document.createElement('div');
  host.dataset.vhAgents=panel?'panel':'dock';
  if(native&&!panel)host.setAttribute('native-dock','');
  const shadow=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=AGENT_CSS;
  shadow.innerHTML=`
    <div class="bar">
      <button type="button" id="fold" aria-controls="drawer">
        <span class="icons" aria-hidden="true"></span><span id="total"></span>
        <span id="attention" aria-hidden="true"></span><span id="stats" aria-live="polite" aria-atomic="true"></span><span id="arrow"></span>
      </button>
      <button type="button" id="switch" aria-label="在右侧查看子智能体" title="在右侧查看子智能体"><span>侧览</span></button>
    </div>
    <section id="drawer" aria-label="本会话子智能体" hidden>
      <div class="mast">
        <div class="caption"><span>VIOLET　/　POST</span><button id="inline" type="button" title="关闭这个标签，在原会话中展开">切回内联</button></div>
        <header>
          <bdi id="heading">本会话 · 子智能体</bdi>
          <button type="button" id="locate" hidden></button>
          <button type="button" id="close" aria-label="收起列表"></button>
        </header>
        <span id="counts" role="status"></span>
      </div>
      <div class="toolbar">
        <label><input type="search" placeholder="搜索名称、状态或编号" aria-label="搜索子智能体" autocomplete="off" spellcheck="false" aria-controls="rows"><span id="matches" role="status"></span></label>
        <div class="tabs" role="group" aria-label="按任务状态筛选">
          <button type="button" id="all" aria-pressed="true">全部 <span></span></button>
          <button type="button" id="pending" aria-pressed="false">待响应 <span></span></button>
          <button type="button" id="filter" aria-pressed="false" title="活跃任务包括运行中和等待回应的任务">活跃 <span></span></button>
          <button type="button" id="stopped" aria-pressed="false">中断 <span></span></button>
        </div>
      </div>
      <div id="rows" role="list" aria-label="子智能体列表"></div>
      <div class="empty" hidden><span></span><button id="clear" type="button" hidden>清除筛选</button></div>
    </section>
    <div id="notice" role="status" hidden></div>`;
  shadow.prepend(style);
  const $=s=>shadow.querySelector(s);
  const drawer=$('#drawer'), fold=$('#fold'), side=$('#switch'), list=$('#rows'), faces=$('.icons');
  const counts=$('#counts'),stats=$('#stats'),search=$('input'),notice=$('#notice');
  const nodes=new Map(),dispatch=office?.attach();
  const locate=$('#locate'),matches=$('#matches'),empty=$('.empty'),clear=$('#clear');
  const filters={all:()=>true,filter:r=>r.phase==='运行中'||r.phase==='待响应',
    pending:r=>r.phase==='待响应',stopped:r=>r.phase==='未正常结束'};
  let alive=true,query='',selected='all',rows=[],previous,frameTimer;
  let composing=false,cursor=null,focusToken=0;
  const text=(node,s)=>{if(node.textContent!==s)node.textContent=s};
  const theme=()=>{
    host.toggleAttribute('dark',document.body.hasAttribute('data-ds-dark-theme'));
    host.toggleAttribute('plain',native&&!document.body.hasAttribute('data-vh-letters'));
  };
  const observer=new MutationObserver(theme);
  host.toggleAttribute('panel',panel);
  $('.bar').hidden=panel; $('#close').hidden=panel; side.hidden=panel||!openPanel;
  $('.caption').hidden=counts.hidden=$('.toolbar').hidden=!panel;
  if(panel)$('.mast').append(sprig());
  $('#arrow').append(glyph('arrow'));side.prepend(glyph('panel'));$('#close').append(glyph('close'));
  $('label').prepend(glyph('search',15));
  const inline=$('#inline');
  inline.hidden=!panel||!onReturn;
  inline.prepend(glyph('layers',14));
  inline.onclick=()=>{
    if(inline.hidden||!alive)return;
    try{
      // Keep a filtered result in view, without copying the sidebar's search text.
      const result=(query||selected!=='all')&&rows.find(row=>nodes.get(row.id)?.wrapper.hidden===false);
      if(onReturn(result?.id)!==false)return;
    }catch{}
    note('请先返回原会话，或从输入框上方展开。');
  };
  const setTitle=value=>{
    if(panel){const heading=$('#heading');text(heading,value||'本会话 · 子智能体');heading.title=heading.textContent}
  };
  setTitle(title);

  function clearTarget(){list.querySelector('[data-located]')?.removeAttribute('data-located')}
  function display(show){
    clearTarget();++focusToken;
    if(!show)cursor=null;
    refreshLocator();
    drawer.hidden=!panel&&!show;
    fold.setAttribute('aria-expanded',String(!drawer.hidden));
    updateTimer();
  }
  function note(message){
    if(!alive)return;
    notice.hidden=!message;
    text(notice,message);
  }
  function askBeforeSwitch(result,child){
    if(!alive||!result?.confirm)return false;
    if(!panel)display(true);
    note('右侧已有标签，切换可能丢失未保存的内容。请先保存，或拉宽右栏。');
    const button=document.createElement('button');
    button.type='button';button.id='proceed';text(button,'仍要切换');
    button.onclick=async()=>{
      if(!alive||button.disabled)return;
      button.disabled=true;
      try{
        if(!button.isConnected||notice.hidden||child&&!rows.some(r=>r.canOpen&&r.id===child.id&&r.mode===child.mode))throw Error();
        if(await result.confirm()===false)throw Error();
        note('');if(alive)display(false);
      }catch{note('标签或会话已变更，请重新选择。')}
    };
    const dismiss=document.createElement('button');
    dismiss.type='button';dismiss.id='dismiss';text(dismiss,'留在这里');
    dismiss.onclick=()=>{note('');(panel?search:fold).focus({preventScroll:true})};
    notice.append(dismiss,button);
    dismiss.focus({preventScroll:true});
    return true;
  }
  fold.onclick=()=>{note('');display(drawer.hidden)};
  side.onclick=async()=>{
    if(!openPanel||side.disabled)return;
    side.disabled=true;
    try{
      note('');
      const result=await openPanel();
      if(result===false)throw Error();
      if(askBeforeSwitch(result))return;
      if(alive)display(false);
    }catch{
      if(alive){display(true);note('侧栏暂不可用，已在会话内展开。')}
    }finally{side.disabled=false}
  };
  function collapse(){note('');display(false);fold.focus()}
  $('#close').onclick=collapse;
  // The main composer owns its shortcuts. Only intercept keys inside this shadow tree.
  search.addEventListener('compositionstart',()=>{composing=true});
  search.addEventListener('compositionend',()=>{composing=false;readQuery()});
  search.onblur=()=>{composing=false};
  function buttons(){
    return [...list.querySelectorAll('button.row:not(:disabled)')].filter(el=>!el.parentElement.hidden);
  }
  function focusRow(el){
    if(!el)return;
    el.focus({preventScroll:true});
    const scroll=panel?list:drawer;
    const a=el.getBoundingClientRect(),b=scroll.getBoundingClientRect();
    const top=b.top+(panel?0:$('header').offsetHeight)+4;
    if(a.top<top)scroll.scrollTop+=a.top-top;
    else if(a.bottom>b.bottom-4)scroll.scrollTop+=a.bottom-b.bottom+4;
  }
  shadow.addEventListener('keydown',event=>{
    if(event.isComposing||event.keyCode===229||composing){
      if(event.target===search)event.stopPropagation();
      return;
    }
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
    const consume=()=>{event.stopPropagation();event.preventDefault()};
    if(event.key==='Escape'){
      if(!notice.hidden){
        consume();note('');(panel?search:fold).focus({preventScroll:true});
      }else if(panel&&(search.value||selected!=='all')){
        consume();
        if(search.value){search.value='';readQuery()}else choose('all');
        search.focus({preventScroll:true});
      }else if(!panel&&!drawer.hidden){consume();collapse()}
      return;
    }
    if(!notice.hidden||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    const fromInput=event.target===search||event.target===fold;
    if(fromInput&&(event.key==='Home'||event.key==='End'))return;
    if(!fromInput&&!event.target.matches('button.row'))return;
    if(event.target===fold&&drawer.hidden)display(true);
    const available=buttons();
    if(!available.length)return;
    consume();
    const index=available.indexOf(event.target);
    if(event.key==='ArrowUp'&&index===0){
      (panel?search:fold).focus({preventScroll:true});return;
    }
    const last=available.length-1;
    const target=event.key==='Home'?0:event.key==='End'?last:
      event.key==='ArrowUp'?(fromInput?last:index-1):Math.min(last,index+1);
    focusRow(available[target]);
  });
  function applyFilter(){
    let visible=0;
    for(const row of rows){
      const record=nodes.get(row.id);
      if(!record)continue;
      const byNumber=/^#?\d+$/.test(query)&&Number(query.replace('#',''))===record.n+1;
      const matching=filters[selected](row)&&(!query||byNumber||
        (!/^#\d+$/.test(query)&&[row.label,row.name,row.phase].some(s=>s?.toLocaleLowerCase().includes(query))));
      record.wrapper.hidden=!matching;
      if(matching)visible++;
    }
    if(!panel)return;
    for(const [id,predicate] of Object.entries(filters)){
      const element=$('#'+id),count=rows.filter(predicate).length;
      text(element.firstElementChild,String(count));
      if(id==='filter')element.setAttribute('aria-label','活跃 '+count+'，包括运行中和等待回应的任务');
      element.hidden=!count&&id!=='all'&&id!=='filter'&&selected!==id&&shadow.activeElement!==element;
      element.setAttribute('aria-pressed',String(selected===id));
    }
    matches.hidden=!query;
    text(matches,query?visible+' / '+rows.length:'');
    empty.hidden=visible>0;
    clear.hidden=!rows.length||(!query&&selected==='all');
    if(!visible)text(empty.firstElementChild,rows.length?'没有符合条件的子智能体':'当前会话暂无可显示的子智能体。');
  }
  function readQuery(){
    query=search.value.trim().toLocaleLowerCase();
    if(memory)memory.value=search.value;
    list.scrollTop=0;applyFilter();
  }
  function choose(key){
    selected=key;
    if(memory)memory.selected=key;
    list.scrollTop=0;applyFilter();
  }
  if(memory){
    search.value=memory.value||'';query=search.value.trim().toLocaleLowerCase();
    if(Object.hasOwn(filters,memory.selected))selected=memory.selected;
  }
  search.oninput=event=>{if(!event.isComposing&&!composing)readQuery()};
  for(const key of Object.keys(filters))$('#'+key).onclick=()=>choose(selected===key?'all':key);
  clear.onclick=()=>{search.value='';readQuery();choose('all');search.focus({preventScroll:true})};
  function metadata(row,n,now){
    const time=formatTime(elapsed(row,now)).replace(' ','\u00a0');
    const usage=metric(row.tokens)?row.tokens.toLocaleString('en-US')+'\u00a0tok':'';
    const kind=modes.get(row.mode);
    const index='№ '+String(n+1).padStart(2,'0');
    return [index,row.name,kind,time,usage].filter(Boolean).join('  ·  ');
  }
  function timeUpdate(){
    const now=Date.now();
    for(const row of rows)if(row.phase==='运行中'&&row.since!==undefined){
      const rec=nodes.get(row.id);
      if(rec&&!rec.wrapper.hidden)text(rec.meta,metadata(row,rec.n,now));
    }
  }
  function updateTimer(){
    clearInterval(frameTimer);
    if(!alive||host.hidden||drawer.hidden||document.hidden)return;
    if(rows.some(x=>x.phase==='运行中'&&metric(x.since)&&metric(x.duration))){
      timeUpdate();frameTimer=setInterval(timeUpdate,1000);
    }
  }
  function makeRow(n,canOpen){
    const wrapper=document.createElement('div');
    wrapper.setAttribute('role','listitem');
    const el=document.createElement(canOpen?'button':'div');
    el.className='row';
    el.innerHTML='<span class="label"><bdi></bdi><span class="meta"></span></span><span class="status"></span><span class="forward"></span>';
    el.prepend(badge(n));wrapper.append(el);
    const rec={wrapper,n,canOpen,el,meta:el.querySelector('.meta'),label:el.querySelector('bdi'),status:el.querySelector('.status')};
    if(canOpen){
      el.type='button';el.querySelector('.forward').append(glyph('open',15));
      el.onclick=async()=>{
        if(el.disabled)return;
        el.disabled=true;note('');
        try{
          const requested=rec.row;
          const result=await openChild(requested);
          if(result===false)throw Error();
          askBeforeSwitch(result,requested);
        }
        catch{note('无法打开该子会话，请从宿主的子智能体目录查看。')}
        finally{el.disabled=false}
      };
    }
    return rec;
  }
  function paintRow(rec,row,now){
    rec.row=row;
    text(rec.label,row.label);
    const info=metadata(row,rec.n,now);
    text(rec.meta,info);
    rec.el.title=[row.label,info,row.phase,rec.canOpen?'在侧栏查看该子会话':''].filter(Boolean).join(' · ');
    if(rec.canOpen)rec.el.setAttribute('aria-label','查看子会话 '+row.label+' · '+row.phase+' · '+info);
    if(rec.phase!==row.phase){
      rec.el.removeAttribute('data-located');
      rec.phase=row.phase;
      rec.status.className='status '+(stages.get(row.phase)||'unknown');
      text(rec.status,row.phase);
      const marker=({waiting:'clock',interrupted:'warning',migration:'warning',done:'check'})[stages.get(row.phase)];
      if(marker)rec.status.prepend(glyph(marker,14));
    }
  }
  function refreshLocator(){
    if(panel)return;
    const phase=rows.some(r=>r.phase==='待响应')?'待响应':'未正常结束';
    const targets=rows.filter(r=>r.phase===phase);
    const index=targets.findIndex(r=>r.id===cursor?.id&&r.phase===cursor?.phase);
    if(cursor&&!rows.some(r=>r.id===cursor.id&&r.phase===cursor.phase))cursor=null;
    locate.hidden=targets.length<2;
    if(!locate.hidden){
      locate.dataset.phase=phase;
      const label=phase==='待响应'?'待响应':'中断';
      text(locate,index<0?'定位'+label+' · '+targets.length:label+' '+(index+1)+' / '+targets.length+'　下一项');
      locate.title='依次定位'+label+'的任务，不打开子会话';
    }
  }
  locate.onclick=()=>{if(!locate.hidden)expand(locate.dataset.phase)};
  function update(next,nextTitle){
    if(!alive)return;
    if(nextTitle!==undefined)setTitle(nextTitle);
    const key=JSON.stringify(next);
    if(key===previous)return;
    previous=key;
    const focused=shadow.activeElement;
    const focusId=focused?.matches('button.row')?rows.find(x=>nodes.get(x.id)?.el===focused)?.id:undefined;
    const focusIndex=focusId?buttons().indexOf(focused):-1;
    const scroll=panel?list:drawer, saved=scroll.scrollTop;
    rows=next;
    dispatch?.update(rows,expand);
    host.hidden=!panel&&!rows.length;
    if(!rows.length){display(false);note('')}
    const status=summary(rows);
    text($('#total'),rows.length+' 个子智能体');
    text(stats,status);
    if(panel&&counts.getAttribute('aria-label')!==status){
      counts.setAttribute('aria-label',status);
      counts.replaceChildren(...status.split(' · ').filter(Boolean).map(s=>{
        const part=document.createElement('span');
        part.textContent=s;return part;
      }));
    }
    const waiting=rows.filter(r=>r.phase==='待响应').length;
    text($('#attention'),waiting?waiting+' 待响应':'');
    host.toggleAttribute('waiting',!!waiting);
    fold.title=status;
    fold.setAttribute('aria-label','本会话 '+rows.length+' 个子智能体，'+status);
    refreshLocator();
    const present=new Set(rows.map(r=>r.id));
    for(const [id,rec] of nodes)if(!present.has(id)){rec.wrapper.remove();nodes.delete(id)}
    const avatars=document.createDocumentFragment(),now=Date.now();
    let anchor=list.firstElementChild;
    for(const row of rows){
      const n=serial(row.id),canOpen=!!(openChild&&row.canOpen);

      let rec=nodes.get(row.id);
      if(!rec||canOpen!==rec.canOpen){
        const fresh=makeRow(n,canOpen);
        if(rec){
          if(anchor===rec.wrapper)anchor=fresh.wrapper;
          rec.wrapper.replaceWith(fresh.wrapper);
        }
        rec=fresh;nodes.set(row.id,rec);
      }
      if(rec.wrapper!==anchor)list.insertBefore(rec.wrapper,anchor);
      anchor=rec.wrapper.nextElementSibling;
      paintRow(rec,row,now);
    }
    // Aggregate icons are decorative. Only explicit row activation can open a session.
    for(const {n,r} of faceOrder(rows,serial)){
      const face=badge(n);face.title=r.label+' · '+r.phase;
      face.dataset.phase=stages.get(r.phase)||'unknown';
      avatars.append(face);
    }
    for(const visible of [6,3])if(rows.length>visible){
      const extra=document.createElement('span');
      extra.className='extra extra-'+visible;
      text(extra,'+'+(rows.length-visible));avatars.append(extra);
    }
    faces.replaceChildren(avatars);
    applyFilter();scroll.scrollTop=saved;updateTimer();
    if(focusIndex>=0&&!host.hidden&&host.isConnected&&!drawer.hidden){
      const rec=nodes.get(focusId);
      if(rec?.canOpen&&!rec.wrapper.hidden){
        if(shadow.activeElement!==rec.el)focusRow(rec.el);
      }else{
        const available=buttons(),fallback=available[Math.min(focusIndex,available.length-1)];
        if(fallback)focusRow(fallback);else (panel?search:fold).focus({preventScroll:true});
      }
    }else if(focused===locate&&locate.hidden&&!host.hidden)fold.focus({preventScroll:true});
  }
  container.append(host);
  observer.observe(document.body,{attributes:true,attributeFilter:['data-ds-dark-theme','data-vh-letters']});
  document.addEventListener('visibilitychange',updateTimer);
  theme();display(false);
  function expand(targetPhase,focusId){
    if(!alive||host.hidden||panel||!rows.length||!host.isConnected)return false;
    note('');display(true);
    const version=focusToken,source=document.activeElement;
    const targets=targetPhase?rows.filter(r=>r.phase===targetPhase):[];
    const last=targets.findIndex(r=>r.id===cursor?.id&&r.phase===cursor.phase);
    const next=focusId?rows.find(r=>r.id===focusId):targets.length?targets[(last+1)%targets.length]:null;
    cursor=next?{id:next.id,phase:next.phase}:null;
    refreshLocator();
    requestAnimationFrame(()=>{
      if(version!==focusToken||!alive||drawer.hidden||host.hidden||!host.isConnected)return;
      if(document.activeElement!==source&&document.activeElement?.matches('input,textarea,[contenteditable=true]'))return;
      const rec=next&&nodes.get(next.id);
      if(rec&&rec.phase===next.phase){
        rec.el.setAttribute('data-located',next.phase);
        const box=rec.wrapper.getBoundingClientRect(),clip=drawer.getBoundingClientRect();
        const pad=$('header').offsetHeight+4;
        if(box.top<clip.top+pad || box.bottom>clip.bottom-4)
          drawer.scrollTop+=box.top-clip.top-(clip.height+pad-box.height)/2;
        if(rec.canOpen){rec.el.focus({preventScroll:true});return}
      }
      fold.focus({preventScroll:true});
    });
    return true;
  }
  return {update,expand,dispose(){
    alive=false;dispatch?.close();clearInterval(frameTimer);
    observer.disconnect();document.removeEventListener('visibilitychange',updateTimer);
    nodes.clear();host.remove();
  }};
}

// The theme, illustration and rail controls are optional. The agent dock
// remains functional even in a host without the theme service.
function installLetters(ctx,R,assets,office){
  if(typeof document==='undefined')return;
  const h=R.createElement;
  const palette={
    'bg-base':['#fdfbf8','#191923'],
    'bg-layer-1':['#fffefe','#23232f'],
    'bg-layer-2':['#fffefe','#2b2938'],
    'bg-layer-3':['#fffefe','#343142'],
    'bg-module-platform':['#f2eff3','#15151f'],
    'label-primary':['#292439','#f3eef9'],
    'label-secondary':['#564d66','#ccc3dc'],
    'label-tertiary':['#70657a','#b3acc3'],
    'label-caption':['#70657a','#b3acc3'],
    'interactive-bg-hover':['#73548912','#dcc9f719'],
    'interactive-bg-hover-solid':['#ede7f1','#343142'],
    'border-l3':['#40335322','#f0eafa22'],
    'state-business-primary':['#70459e','#c7acf2'],
    'state-business-tertiary':['#ede5f4','#39304a'],
    'label-primary-bluish':['#553277','#dac6f7'],
    'button-info-fill':['#69438f','#74509b'],
    'button-info-hover':['#542d7c','#8155a8'],
    'turn-trigger-bg':['#ebe4f5','#353049'],
    'turn-trigger-bg-hover':['#e4d9f2','#403655']
  };
  const tokens=Object.fromEntries(Object.entries(palette).map(([k,[light,dark]])=>['--dsw-alias-'+k,{light,dark}]));
  ctx.inject(['theme'],scope=>{
    const theme=scope.theme;
    if(typeof theme?.overrideTokens!=='function'||typeof theme?.getTheme!=='function')return;
    const key='vh-ui.letters.v1.enabled';
    const listeners=new Set();
    const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
    let enabled=false,alive=true,revert,error='';
    function preference(){return theme.getTheme().preference}
    function read(){return [Number(enabled),preference(),error].join('|')}
    function notify(){for(const fn of listeners)fn()}
    function set(on,remember=false){
      if(!alive||enabled===on)return;
      try{
        if(on){
          revert=theme.overrideTokens('vh-ui/letters',tokens);
          document.body.setAttribute('data-vh-letters','');
        }else{
          document.body.removeAttribute('data-vh-letters');
          revert?.();revert=undefined;
        }
        error='';enabled=on;
        if(remember){
          try{localStorage.setItem(key,on?'1':'0')}catch{error='此次切换仅在当前窗口生效'}
        }
      }catch{
        error='未能切换信笺主题，子智能体仍可使用。';
        document.body.removeAttribute('data-vh-letters');enabled=false;
      }
      notify();
    }
    scope.effect(()=>{
      const style=document.createElement('style');
      style.dataset.vhStyles='letters';
      style.textContent=assets.css;document.head.append(style);
      let initial=true;
      try{initial=localStorage.getItem(key)!=='0'}catch{}
      set(initial);
      return()=>{
        alive=false;listeners.clear();style.remove();
        document.body.removeAttribute('data-vh-letters');revert?.();
      };
    });
    scope.on('theme/change',notify);
    function Illustration(){
      return h('div',{'data-vh-illustration':assets.personal?'portrait':'stamp',
        style:{backgroundImage:'url("'+assets.art+'")'},'aria-hidden':true});
    }
    function Frame({hero,children}){
      // Keep the host subtree in the same React position across phase changes.
      return h('div',{'data-vh-stage':hero?'hero':'conversation'},children,
        hero?h('div',{'data-vh-cover':'','aria-hidden':true},
          h('div',{'data-vh-plate':''},h(Illustration),
            assets.personal?h('div',{'data-vh-postmark':''},
              h('span',null,'VIOLET POST'),h('i',null,'✦'),h('span',null,'LEIDEN')):null,
            h('div',{'data-vh-letter':''},'VIOLET LETTERS'))):null);
    }
    function ModeIcon({pref}){
      const path=pref==='system'?'M3 4h18v13H3zM8 21h8m-4-4v4':
        pref==='dark'?'M20 14a8.5 8.5 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z':
        'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1';
      return h('svg',{viewBox:'0 0 24 24',width:17,height:17,fill:'none',stroke:'currentColor',
        strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));
    }
    function Dispatch(){
      const ref=R.useRef(null);
      R.useLayoutEffect(()=>mountPost(ref.current,office),[]);
      return h('div',{'data-vh-dispatch':'',ref});
    }
    function Controls({wide}){
      R.useSyncExternalStore(subscribe,read);
      const pref=preference();
      const modes=[['light','浅色'],['dark','深色'],['system','跟随系统']];
      const current=modes.findIndex(([id])=>id===pref);
      const [next,nextLabel]=modes[(current+1)%modes.length];
      const name=enabled?'关闭信笺主题':'开启信笺主题';
      const modeLabel='当前'+(modes[current]?.[1]||'自定义')+'，切换为'+nextLabel;
      const changeMode=()=>{
        try{theme.setTheme(next);error=''}catch{error='请在宿主外观设置中切换模式'}
        notify();
      };
      return h('div',{'data-vh-settings':'','data-vh-narrow':String(!wide)},
        wide?h('div',{'data-vh-postcard':'','aria-hidden':true},h(Illustration)):null,
        wide?h(Dispatch):null,
        h('div',{className:'vh-controls'},
          h('button',{type:'button','data-vh-power':'','aria-pressed':enabled,'aria-label':name,
            title:name,onClick:()=>set(!enabled,true)},
            h('img',{src:assets.seal,alt:''}),wide?'信笺主题':null),
          typeof theme.setTheme==='function'?h('button',{type:'button','data-vh-mode':'',
            title:modeLabel,'aria-label':modeLabel,onClick:changeMode},wide?(modes[current]?.[1]||'外观'):h(ModeIcon,{pref})):null),
        error&&wide?h('div',{role:'status','data-vh-note':''},error):null);
    }
    for(const [name,id,View] of [
      ['conversation.hero.frame','vh-letters-hero',Frame],
      ['sidebar.footer.action','vh-letters-switch',Controls]
    ])scope.slots.inject(name,()=>scope.slots.register({name,id,order:31},View));
  });
}

window.__ModuleLoader__.load({
  id:'vh-ui',
  factory(require){
    const R=require('react'), same=x=>x;
    const prefix='dsh-resource://vhagents/session/', kind='vhagents';
    function parse(address){
      if(typeof address!=='string'||!address.startsWith(prefix))return;
      try{
        const id=decodeURIComponent(address.slice(prefix.length));
        if(id && prefix+encodeURIComponent(id)===address)return id;
      }catch{}
    }
    return {name:'vh-ui',inject:['slots','sessions'],apply(ctx){
      const office=postOffice();
      installLetters(ctx,R,LETTER_ASSETS,office);
      const list=ctx.sessions.list, read=()=>list.getSnapshot(), subscribe=f=>list.subscribe(f);
      // Retain only a bounded set of per-session icon maps, never transcripts.
      const ids=new Map();
      function serialFor(root){
        const serial=ids.get(root)??identity();
        ids.delete(root);ids.set(root,serial);
        if(ids.size>64)ids.delete(ids.keys().next().value);
        return serial;
      }
      const listeners=new Set(),docks=new Map(),panels=new Set(),filters=new WeakMap();
      let right;
      const readRight=()=>right;
      const watchRight=f=>{listeners.add(f);return()=>listeners.delete(f)};
      const publish=value=>{right=value;for(const f of listeners)f()};
      function Widget({root,panel=false,status,closeTab,tabId,lifetime}){
        const state=R.useSyncExternalStore(subscribe,read);
        const ref=R.useRef(null), view=R.useRef(null);
        const close=R.useRef(closeTab);
        close.current=closeTab;
        const router=R.useSyncExternalStore(watchRight,readRight);
        R.useLayoutEffect(()=>{
          if(!root)return;

          if(panel&&tabId)panels.add(tabId);
          const memory=panel&&lifetime?(filters.get(lifetime)??{}):undefined;
          if(memory)filters.set(lifetime,memory);
          const handle=mount(ref.current,{
            native:true,panel,memory,serial:serialFor(root),
            office:!panel&&!ref.current.closest('[data-sidebar-chat]') ? office : undefined,
            onReturn:panel&&closeTab?focusId=>{
              const target=docks.get(root);
              if(!target || !close.current || !target.expand(undefined,focusId))return false;
              close.current();
              return true;
            }:undefined,
            openPanel:router&&!panel ? ()=>router(prefix+encodeURIComponent(root),kind,root) : undefined,
            openChild:router ? row=>{
              const address=childAddress(root,row);
              return address?router(address,'subagentchat',root):false;
            } : undefined
          });
          view.current=handle;
          if(!panel)docks.set(root,handle);
          return ()=>{
            if(panel&&tabId)panels.delete(tabId);
            if(!panel&&docks.get(root)===handle)docks.delete(root);
            handle.dispose();view.current=null;
          };
        },[root,panel,router,!!closeTab,tabId,lifetime]);
        R.useLayoutEffect(()=>view.current?.update(catalog(state,root,status),
          viewText(state.byId?.[root]?.displayTitle,state.byId?.[root]?.title)||'本会话 · 子智能体'));
        return R.createElement('div',{ref,style:panel?{minWidth:0,width:'100%',height:'100%',overflow:'auto'}:{display:'contents'}});
      }
      function Dock(props){
        return R.createElement(Widget,{root:props.sessionId??props.session?.id,status:props.useSessionStatus?.(same)});
      }
      function Tab({useResource,useTabInfo,useSessionStatus,sessionId}){
        const {tab}=useTabInfo();
        const root=useResource(tab.contentId)?.value?.root;
        const status=useSessionStatus?.(same);
        if(!root)return null;
        if(sessionId && root!==sessionId)return R.createElement('p',null,'请从原会话重新打开子智能体面板。');
        return R.createElement(Widget,{root,panel:true,status,tabId:tab.id,lifetime:tab.signal,
          closeTab:typeof tab.actions?.close==='function'?()=>tab.actions.close():undefined});
      }
      function TeamMark({sessionId,useSessions,useSessionStatus}){
        const source=useSessions(s=>s.projectionsBySession?.[sessionId]);
        if(!source?.values?.subagentCatalog?.length)return null;
        return R.createElement(Trail,{sessionId,useSessions,useSessionStatus});
      }
      function Trail({sessionId,useSessions,useSessionStatus}){
        const state=useSessions(same), status=useSessionStatus?.(same);
        const rows=catalog(state,sessionId,status);
        if(!rows.length)return null;
        const {colors,waiting,label}=trail(rows,serialFor(sessionId));
        // No button, no pointer handlers. Preserve the host's menus, DnD and rename.
        return R.createElement('span',{role:'img',title:label,'aria-label':label,'data-vh-trail':'',
            style:{display:'inline-flex',alignItems:'center',paddingInlineStart:'2px',lineHeight:1}},
          ...colors.map((background,i)=>R.createElement('span',{key:i,'aria-hidden':true,style:{
            width:10,height:10,borderRadius:'50%',cornerShape:'round',marginInlineStart:-2,boxSizing:'border-box',
            background,border:'1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent)'}})),
          rows.length>3||waiting?R.createElement('span',{'aria-hidden':true,style:{fontSize:'11px',marginInlineStart:3,
            color:waiting?'var(--vh-accent,currentColor)':'currentColor',fontWeight:waiting?700:400}},
            (rows.length>3?String(rows.length):'')+(waiting?'！':'')):null);
      }
      ctx.slots.inject('sidebar.session.row.trailing',()=>ctx.slots.register(
        {name:'sidebar.session.row.trailing',id:'vh-ui-trail',order:10},TeamMark));
      ctx.inject(['resources','sidebarRightTabs','sidebarRight'],scope=>{
        scope.effect(()=>scope.resources.register({protocol:kind,async *open(address,{signal}){
          const root=parse(address);
          if(!root||signal.aborted)return;
          yield {ok:true,value:{root}};
          if(!signal.aborted)await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));
        }}));
        scope.effect(()=>scope.sidebarRightTabs.register({
          id:kind,kind,patterns:[prefix+'**'],canOpen:a=>!!parse(a),title:()=> '子智能体'
        }));
        scope.effect(()=>scope.slots.inject('sidebar.right.pane.tab',()=>scope.slots.register({
          name:'sidebar.right.pane.tab',key:kind
        },Tab)));
        scope.effect(()=>{
          const route=(address,type,root)=>{
            const bar=scope.sidebarRight;
            const here=bar.commandTarget?.(null);
            if(here?.sessionId&&here.sessionId!==root)return false;
            const open=()=>bar.openResource(address,{kind:type,preferNewPane:true})??true;
            // Native inactive tabs can unmount. Ask before replacing the view in a
            // crowded pane. Inspect the pane metadata only, never another editor.
            if(here?.tabId&&!panels.has(here.tabId)&&bar.splitBlock?.(here)){
              return {confirm(){
                const next=bar.commandTarget(null);
                if(!next||next.sessionId!==root||next.paneId!==here.paneId||next.tabId!==here.tabId||
                   next.navigationRevision!==here.navigationRevision||next.occurrence!==here.occurrence)return false;
                return open();
              }};
            }
            return open();
          };
          publish(route);
          return ()=>{if(right===route)publish(undefined)};
        });
      });
      ctx.slots.inject('conversation.input.dock',()=>ctx.slots.register(
        {name:'conversation.input.dock',id:'vh-ui-agents',order:-15},Dock));
    }};
  }
});

})();