// Kept with the forest UI so that standalone bundles need no external files.
export const forestStyle=`
#shards i.unsealed{border-color:var(--gem);box-shadow:0 0 .42em var(--gem)}
body.in-rites #hud{visibility:hidden}
#sealLayer{
 position:fixed;z-index:8;inset:0;display:grid;place-items:center;overflow:auto;overscroll-behavior:contain;outline:none;
 --gem:#9be7c3;--bright:#ffdda0;--line:#f3dc9a53;--dim:#c9dddb;
 font:clamp(15px,min(1.28vw,2.27vh),22px)/1.56 var(--sans);color:#fff3cc;text-align:center;
 padding:1.1em .72em;background:radial-gradient(ellipse at 50% 38%,#08181b68,#061115ad 72%,#040d11d6);
 backdrop-filter:blur(7px);animation:appear .21s;
}
#sealLayer svg{display:block;pointer-events:none;overflow:visible}
#sealLayer .seal-panel{
 isolation:isolate;border-radius:8px;box-shadow:0 25px 95px #00151ae5,inset 0 1.1em 3em #14333165;
 border:1px solid #dec188a6;outline:1px solid #ffde9d44;outline-offset:-7px;
 background:radial-gradient(ellipse at 50% 9%,#2c4946 0,#142f33 57%,#10232c 100%);
 position:relative;padding:1.68em 2em 1.47em;width:min(36.8em,100%);margin:auto
}
#sealLayer .seal-panel:before{
 content:"";position:absolute;inset:7px;pointer-events:none;z-index:-1;opacity:.21;
 background-image:radial-gradient(circle at 12px 12px,#fffac77d 1px,transparent 1px);
 background-size:31px 31px;mask-image:linear-gradient(90deg,black,transparent 33%,transparent 66%,black)
}
#sealLayer .seal-close{position:absolute;top:1.19em;right:1.19em;width:2.26em;height:2.26em;border:1px solid var(--line);border-radius:50%}
#sealLayer .seal-close svg{width:1em}
#sealLayer .seal-caption{font:600 .84em var(--serif);color:var(--gem);letter-spacing:.22em;display:flex;justify-content:center;gap:.61em;align-items:center}
#sealLayer .seal-caption:before,#sealLayer .seal-caption:after{content:"";height:1px;width:4.56em;background:linear-gradient(to right,transparent,var(--gem));opacity:.65}
#sealLayer .seal-caption:after{transform:scaleX(-1)}
#sealLayer h2{font:600 1.81em/1.46 var(--serif);color:var(--bright);letter-spacing:.157em;text-indent:.157em;margin:.19em 0}
#sealLayer .seal-rule{margin:.28em auto .7em;width:min(29em,100%);font-size:.925em;line-height:1.72;letter-spacing:.047em;color:#e5efe9;text-wrap:balance}
#sealBoard{position:relative;display:flex;align-items:center;justify-content:center;padding:.49em 0;margin:0 auto;font-family:var(--serif);touch-action:manipulation}
#sealBoard button{display:grid;position:relative;min-width:0;place-items:center;transition:background-color .16s,border-color .16s,filter .12s;margin:0}
#sealBoard button:hover:not(:disabled){border-color:var(--bright);filter:brightness(1.26)}
#sealBoard button:disabled{cursor:default}
#sealBoard button:active:not(:disabled){transform:scale(.96)}
#sealBoard button:focus-visible{z-index:2}
#sealLayer .seal-status{font:500 .88em/1.58 var(--sans);color:var(--gem);letter-spacing:.094em;min-height:1.54em;margin:.34em 0 0}
#sealHint{color:#ffe6ad;text-wrap:balance;min-height:2.73em;width:100%;max-width:31em;display:flex;align-items:center;justify-content:center;font-size:.889em;margin:.28em auto .49em;line-height:1.54}
#sealHint:empty:before{content:"✦";color:#e6d5a471;font-size:1.17em}
#sealLayer .seal-tools{display:flex;gap:.61em;align-items:center;justify-content:center;padding-top:.91em;position:relative;border-top:1px solid #d2ca8c30}
#sealLayer .seal-tools button{font-size:.91em;padding:.46em 1.12em;letter-spacing:.075em;color:#f7e9cb;border-radius:4px;border:1px solid var(--line);background:#132d2f;line-height:1.61;white-space:nowrap}
#sealLayer .seal-tools button:hover,#sealLayer .seal-close:hover{background:#f6d59223;color:#fff2b1;border-color:#efce8f}
#sealLayer .seal-tools button:disabled{opacity:.46;cursor:default}
#sealLayer button[data-rite=hint]{color:#ffda92;background:#ffe89f0f}
#sealLayer #sealTake{font:600 1em var(--serif);letter-spacing:.121em}
#sealLayer .gate-panel{width:min(33em,100%);background:radial-gradient(ellipse at 50% 18%,#34594a 0,#153732 51%,#10232c 100%)}
#sealLayer .gate-emblem{width:5.76em;margin:0 auto .74em;color:#ffd78e;filter:drop-shadow(0 0 11px #efc27752)}
#sealLayer .gate-panel .seal-rule{margin:.76em auto .26em}
#sealLayer .gate-panel h2{font-size:1.62em;letter-spacing:.07em;text-indent:.07em}
#sealLayer .gate-panel h2 span{color:#ffac91}
#sealLayer .gate-response{display:flex;align-items:center;justify-content:center;gap:1.08em;margin:1.38em auto .88em}
#sealLayer .gate-response #sealTake{width:7.36em}
#gateAnswer{
 width:9em;max-width:52%;padding:.41em .72em;border:1px solid #e1c98b9c;border-radius:4px;
 background:#0a2122;cursor:text;user-select:text;text-align:center;letter-spacing:.09em;color:#ffefbf
}
#gateAnswer::placeholder{color:#b9cdc4}
#gateAnswer:focus{outline:1px solid #ffdf99b5;outline-offset:3px;box-shadow:0 0 1.2em #ffc56530}
#gateAnswer[aria-invalid]{border-color:#ffab8c;outline-color:#ffab8c}
#sealLayer .gate-panel #sealHint{min-height:3.1em;margin-bottom:.96em}
#sealLayer.keeper-speech{
 place-items:end center;background:linear-gradient(transparent 29%,#06101319 52%,#0d1c21c7 89%,#071416d9);backdrop-filter:none;padding-bottom:6.1vh
}
.keeper-speech .keeper-lines{margin:0 auto;padding:1.47em 2em 1.42em;border-top:1px solid #f5d49797;border-bottom:1px solid #f5d4975f;
 width:min(100%,43.7em);background:linear-gradient(90deg,transparent,#081d23be 13%,#132724f0 50%,#081d23be 87%,transparent);position:relative}
#sealLayer.keeper-speech .seal-caption{font-size:1em;letter-spacing:.145em;color:var(--gold)}
.keeper-speech .keeper-lines p{max-width:30em;margin:.73em auto .98em;font:500 1.15em/1.78 var(--serif);letter-spacing:.063em;text-wrap:balance;text-shadow:0 2px 6px #000}
#sealLayer .keeper-lines .seal-close{top:1em;right:.7em}
#sealLayer .keeper-lines .repeat{left:.7em;right:auto;color:var(--gold)}
#sealLayer .keeper-lines .repeat svg{width:1.28em;height:1.28em}
.keeper-note{font-size:.88em;color:#f6d598;letter-spacing:.06em;margin:-.58em auto 1.1em}
@media(max-height:600px){
 #sealLayer.keeper-speech{padding-bottom:2.4vh}
 #sealLayer .keeper-lines{padding:.84em 1.6em .92em}
 #sealLayer .keeper-lines .seal-close{top:.46em}
 #sealLayer .keeper-lines p{margin:.5em auto .66em;font-size:1.065em;line-height:1.57}
 .keeper-note{margin:-.15em auto .58em}
}
#sealLayer .seal-win{margin:1em auto .3em;padding:.42em 0}
.seal-win svg{width:7.56em;margin:.2em auto 1.5em;filter:drop-shadow(0 0 .86em var(--gem))}
.seal-win p{color:#e5eee5;font-size:1.02em;letter-spacing:.063em;text-wrap:balance;margin:1.1em auto 1.48em}
#sealBoard .tray{display:grid;gap:.24em;margin:0 auto}
#sealBoard .tray button{aspect-ratio:1;border:1px solid var(--line);border-radius:.29em;background:linear-gradient(127deg,#183537,#142b2d);color:#d9ceb5}
#sealBoard .sluice{width:min(20.2em,45vh,88%);grid-template-columns:repeat(4,1fr);gap:.155em;position:relative}
#sealBoard .sluice button{border-color:#ce995878;background:radial-gradient(ellipse at 50% 80%,#835a34,#634126);border-radius:.22em}
#sealBoard .sluice button svg{width:100%;height:100%}
#sealBoard .sluice .wet{border-color:#e6c78e}
#sealBoard .sluice .wet .stream{stroke:var(--gem);filter:drop-shadow(0 0 3px #56e7ee)}
#sealBoard .sluice:before,#sealBoard .sluice:after{position:absolute;color:var(--gem);text-shadow:0 0 9px var(--gem);font:1.03em var(--serif)}
#sealBoard .sluice:before{content:"泉 →";top:16.67%;left:-.38em;transform:translate(-100%,-50%)}
#sealBoard .sluice:after{content:"→ 池";top:83.33%;right:-.38em;transform:translate(100%,-50%)}
#sealBoard .leaves{width:min(22.5em,49vh,100%);grid-template-columns:repeat(5,1fr)}
#sealBoard .leaves button{color:#91bfa0}
#sealBoard .leaves .stone{background:#07181966;border-color:#75969033;color:#739089}
#sealBoard .leaves button svg{width:76%}
#sealBoard .leaves .step{background:linear-gradient(152deg,#487753,#215347);color:var(--gem);border-color:#96f3c16b}
#sealBoard .leaves .end,#sealBoard .leaves .here{color:#ffe5a6;border-color:var(--bright);box-shadow:inset 0 0 1em #ffdf9959}
#sealBoard .leaves .number{color:#ecffe3;font:1.4em Georgia,serif}
#sealBoard .lamps{grid-template-columns:repeat(3,1fr);width:min(17.3em,39vh,100%);gap:.28em}
#sealBoard .lamps button svg{width:90%}
#sealBoard .lamps button{color:#66968c;border-radius:50%;background:radial-gradient(#112c31,#142a2b);border-color:#678f8355}
#sealBoard .lamps .lit{background:radial-gradient(#ffdb76 0,#ab6c34 25%,#665236 48%,#1d302f 78%);color:#fff3a8;border-color:#ffe2a79e}
#sealBoard .lamps .lit svg{filter:drop-shadow(0 0 .43em #ffd057bf)}
#sealBoard .echo-box{width:100%}
#sealBoard .song{width:min(100%,29em);display:grid;gap:.38em;grid-template-columns:repeat(4,1fr);margin:0 auto}
#sealBoard .song button{display:flex;flex-direction:column;gap:.1em;color:#d7ceb6;padding:.85em .25em .72em;border:1px solid var(--line);border-radius:4em 4em .26em .26em;background:#0e2a2f}
#sealBoard .song button svg{width:96%;transition:filter .15s}
#sealBoard .song .sound{box-shadow:inset 0 0 2em var(--note);color:#fffad9;border-color:var(--note)}
#sealBoard .song .sound svg{filter:drop-shadow(0 0 5px var(--note)) brightness(1.58)}
#sealBoard .song small{font:500 .86em var(--sans);letter-spacing:.057em}
#sealBoard .score{height:2.7em;display:flex;align-items:center;justify-content:center;gap:.65em;margin:.42em auto .39em}
#sealBoard .score i{display:grid;aspect-ratio:1;align-items:center;justify-content:center;height:2.35em;border:1px solid var(--line);background:#132b30;border-radius:50%;font:normal 1em Georgia;color:#ffeab9}
#sealBoard .score .hit{border-color:var(--gem);color:var(--gem)}
#sealBoard .score .sound{box-shadow:0 0 .71em var(--gem);border-color:var(--gem);background:#865c59}
#sealBoard .orbits{display:grid;width:min(100%,31em);gap:.84em;grid-template-columns:repeat(3,1fr)}
#sealBoard .orbits button{padding:1.23em .41em 1.08em;border:1px solid var(--line);border-radius:5em 5em .31em .31em;gap:.54em;background:linear-gradient(#122f42,#192a3e);color:#dbcefc}
#sealBoard .orbits button svg{width:98%}
#sealBoard .orbits .aligned{border-color:#ecc796;color:#ffe298;box-shadow:inset 0 0 1.74em #dfb66541}
#sealBoard .orbits .moon-zone{font:.84em var(--sans);letter-spacing:.11em}
#sealBoard .orbits small{font:.874em var(--serif);letter-spacing:.04em}
#sealBoard .orbits .moon-lit{filter:drop-shadow(0 0 4px #fff6cd91)}
#sealLayer .moon-rule{font-size:.845em;color:#cfddda;margin:.4em auto 0;text-wrap:balance}
@media(max-height:620px){
 #sealLayer{font-size:14px;padding:.77em}
 #sealLayer .seal-panel{padding:1.1em 1.6em 1.15em}
 #sealLayer .seal-close{top:.92em;right:.92em}
 #sealLayer h2{font-size:1.58em;line-height:1.3}
 #sealLayer .seal-rule{margin:.15em auto .4em;font-size:.9em;line-height:1.5}
 #sealBoard{padding:.35em 0}
 #sealBoard .leaves{width:43vh}
 #sealBoard .lamps{width:33vh}
 #sealBoard .orbits{width:min(100%,58vh)}
 #sealBoard .song{width:min(100%,56vh)}
 #sealBoard .score{margin:.18em auto}
 #sealHint{font-size:.9em;min-height:2.54em;margin:.12em auto}
 #sealLayer .seal-tools{padding-top:.49em}
 #sealLayer .gate-emblem{width:4.3em;margin-bottom:.48em}
 #sealLayer .gate-response{margin:.98em auto .47em}
}
@media(max-width:580px){
 #sealLayer{padding:.45em}
 #sealLayer .seal-panel{padding:1.58em 1.21em}
 #sealBoard .sluice{width:82%}
 #sealBoard .sluice:before{content:"泉"}
 #sealBoard .sluice:after{content:"池"}
 #sealLayer .seal-tools button{padding:.45em .64em;font-size:.86em}
 #sealBoard .orbits{gap:.39em}
 #sealBoard .orbits button{padding:.79em .15em}
}
`;
