export const archiveStyle=`
body.in-archive #hud{visibility:hidden}
#timeGauge{font-size:clamp(13px,1.05vw,22px);color:#ffe5aa;text-shadow:0 1px 4px #060e2e}
#timeDigits{position:absolute;left:3vw;top:calc(4.55vh + 4.35em);display:flex;gap:.35em}
#timeDigits span{width:1.88em;background:#061834ba;border:1px solid #beeaeb55;color:#daeafa;display:grid;text-align:center;padding:.31em 0;font:1.1em Georgia,serif;border-radius:4px}
#timeDigits small{font-size:.67em;letter-spacing:.08em;color:#accdde;margin-bottom:.16em}
#timeDigits .lit{border-color:#ffce7d99;color:#ffe59e;background:#192637da}
#depthGauge{position:absolute;height:49%;right:5vw;width:2px;top:25%;background:linear-gradient(#b6f1ff85,#d8f6ffff,#b6f1ff85);box-shadow:0 0 6px #98edff}
#depthGauge b,#depthGauge em{position:absolute;right:-1.9em;width:5.7em;text-align:center;letter-spacing:.04em;color:#e4efff;padding:.34em .36em;border-radius:2em;background:#081634ad;font-weight:500;font-style:normal;white-space:nowrap}
#depthGauge b{bottom:103%;font-variant-numeric:tabular-nums}
#depthGauge em{top:103%;font-size:.92em}
#depthMarks i{position:absolute;right:0;font:normal .96em Georgia,serif;transform:translateY(-50%);color:#fcf7df;display:flex;align-items:center;gap:.42em}
#depthMarks i:after{content:"";width:.44em;height:.44em;border:1px solid #e7ecff;background:#192550;transform:translateX(41%) rotate(45deg)}
#depthMarks i.lit:after{background:#ffdc8f;border-color:#ffffb0;box-shadow:0 0 8px #fad371}
#depthCursor{position:absolute;left:.39em;transform:translateY(-50%);width:0;height:0;border:.46em solid transparent;border-left:0;border-right:.72em solid #ffe092;filter:drop-shadow(0 0 4px #eaa143)}
.floatKeys{position:absolute;color:#e7f4ff;bottom:4.4%;left:50%;transform:translateX(-50%);padding:.57em 1.39em;background:#091633b8;border:1px solid #ddc78944;border-radius:2em;white-space:nowrap;letter-spacing:.08em}
#hud:has(#timeGauge:not([hidden])) #tips{display:none}
#archive{
 --gold:#f5d393;--mint:#9fefe5;--line:#eed09847;
 position:fixed;z-index:9;inset:0;display:grid;place-items:center;overflow:auto;overscroll-behavior:contain;
 background:radial-gradient(ellipse at 50% 37%,#11295354,#040b1cbb);backdrop-filter:blur(7px);
 padding:1.1em;color:#e7f3ed;font:clamp(13.5px,min(1.29vw,2.26vh),24px)/1.62 var(--sans);
 outline:none;animation:appear .2s
}
#archive article{width:min(57em,100%);position:relative;border-radius:.55em;background:radial-gradient(ellipse at 83% 16%,#234455d6,#102437 64%),#0b2334;box-shadow:0 1.4em 4em #0107189c,0 0 0 1px #c8ac6f,inset 0 0 0 .31em #102234,inset 0 0 0 calc(.31em + 1px) #dfbf7f66;overflow:hidden}
#archive header{font:600 .88em/1.52 var(--serif);letter-spacing:.19em;color:var(--gold);text-align:center}
#archive p{margin:.93em 0;line-height:1.8}
#archive h2{font:600 1.89em/1.42 var(--serif);letter-spacing:.074em;margin:.57em 0 .29em}
#archive button{display:inline-flex;align-items:center;justify-content:center;padding:.48em .93em;border:1px solid var(--line);border-radius:.31em;font:inherit;color:inherit;letter-spacing:.07em;text-align:center;cursor:pointer;background:#10263696;transition:background .13s,border-color .13s}
#archive button:hover:not(:disabled){background:#275965;border-color:#f7d794;color:var(--gold)}
#archive button:disabled{opacity:.32;cursor:default}
#archive button.ac-main{font-weight:600;background:linear-gradient(122deg,#fce8b1,#e7b56d);border-color:#ffe7ad;color:#372609;padding:.53em 1.6em;box-shadow:0 6px 17px #05121d4a,inset 0 0 0 2px #fdedbb66}
#archive button.ac-main:hover{filter:brightness(1.08);background:#ffdf9a;color:#352104}
#archive .ac-close{position:absolute;right:.99em;top:1em;width:2.17em;height:2.17em;border-radius:50%;padding:0;z-index:2;color:var(--gold)}
.ac-close>span:first-child{font:1.48em/1 Georgia;letter-spacing:0}
.ac-close .sr-only{position:absolute;overflow:hidden;width:1px;height:1px;clip-path:inset(50%)}
#archive .ac-story{width:min(55em,100%,calc(245vh - 41em));min-width:min(35em,100%);padding:1.05em 1.33em .72em;text-align:center;background:radial-gradient(ellipse at 50% 100%,#244654,#132b3c 55%,#101f31)}
#archive .ac-story h2{margin:.04em 0;font-size:1.61em;color:#fff1d2}
#archiveNote{display:grid;align-items:center;font-size:.92em;line-height:1.57;color:var(--gold);min-height:3.42em;padding:.19em 0;text-wrap:pretty}
#archiveNote.ac-error{color:#ffb79c}
.ac-tools,.ac-feedback{display:flex;align-items:center;justify-content:space-between;gap:.64em}
.ac-tools{flex-shrink:0}
.ac-feedback{min-height:4.5em;text-align:left;gap:1.08em}
#archive .ac-feedback .ac-seal{font-size:1.46em;margin:0;width:2.04em}
#archive .ac-tools button{font-size:.9em}
#memoryLine{padding:.25em 0 .72em;text-wrap:balance}
#archive #memoryLine button{font-family:var(--serif);font-weight:700;background:#b83332;color:#fff2ba;box-shadow:0 .13em 0 #6d181c;transform:rotate(-9deg);font-size:1.04em;line-height:1.25;padding:0 .14em;margin-inline:.14em}
#archive #memoryLine button:hover{transform:rotate(8deg) scale(1.18)}
#instrument{position:relative;isolation:isolate;aspect-ratio:5/2;box-shadow:0 0 0 1px #e6b3659c,0 0 0 .28em #070f1f70;background:#142136}
#instrument svg{width:100%;height:100%;display:block;pointer-events:none}
#archive #instrument button{position:absolute;border:0;background:transparent;padding:0;outline-offset:1px}
#archive #instrument [data-proof]{touch-action:none;cursor:grab}
#archive #instrument button[data-proof]:after{display:none}
#archive #instrument [data-proof=paper]{cursor:help}
#archive #instrument [data-proof]:active{cursor:grabbing}
#archive #instrument button:after{content:"";position:absolute;width:.48em;height:.48em;top:12%;right:14%;border-radius:50%;background:#fffbd6;box-shadow:0 0 .2em .12em #ffb350,0 0 0 .3em #31253c6e;animation:memGlimmer 2.7s ease-in-out infinite}
#archive #instrument button span{position:absolute;opacity:0;font-size:.83em;color:#ffe6ac;white-space:nowrap;padding:.18em .69em;bottom:13%;background:#071027de;box-shadow:0 0 0 1px #ffdc9690;border-radius:1em;transition:opacity .15s}
#archive #instrument button:is(:hover,:focus-visible){background:radial-gradient(ellipse,#ffe19a33,transparent 72%);z-index:2}
#archive #instrument button:is(:hover,:focus-visible) span{opacity:1}
#archive button[data-object]{touch-action:none;user-select:none}
#archive [data-object]:is([data-object=stop],[data-object=scarf],[data-object=shell],[data-object=glass]){cursor:grab}
#archive .ac-ghost{pointer-events:none;position:fixed;z-index:4;transform:translate(-50%,-50%) rotate(-12deg);padding:.3em .75em;color:#ffe8af;background:#ae392d;border:2px solid;border-radius:.25em;font:600 1em var(--serif);box-shadow:0 .32em .83em #0a142992}
#archive .ac-stop{font-size:1.55em;padding:.18em .31em}
#archive .ac-shell{border-radius:50%;background:#19172a;aspect-ratio:1;display:grid;place-items:center}
#archive #instrument button.carrying span{opacity:0}
#archive button.carrying{cursor:grabbing;opacity:.25}
#archive #instrument button[data-object=window][aria-label="漏风的窗"]:after{content:"×";font-size:1.39em;width:1.4em;height:1.4em;color:#58322c;line-height:1.35;background:#f9dcab;border-radius:.18em;box-shadow:0 0 0 .14em #432d34;animation:none;top:2%;right:0}
#archive #instrument button:is([data-object=curtain],[data-object=print],[data-object=cork],[data-object=towerMark]):after{display:none}
#archive #instrument [data-object=curtain],#archive #instrument [data-object=print]{touch-action:none;cursor:grab}
.ac-knock{animation:acTap 1.92s ease-in-out infinite}
.ac-rattle{animation:acTremor 1.92s infinite}
@keyframes acTap{0%,26%,56%{opacity:1}18%,44%,100%{opacity:.22}}
@keyframes acTremor{0%,26%,100%{transform:translateX(0)}4%,13%{transform:translateX(4px)}9%,18%{transform:translateX(-3px)}}
@keyframes memGlimmer{0%,100%{opacity:.67}50%{opacity:1;transform:scale(1.27)}}
@media(prefers-reduced-motion:reduce){#archive #instrument button:after,.ac-knock,.ac-rattle{animation:none}}
#archive .ac-small{width:min(28.6em,100%);padding:2.08em;text-align:center}
.ac-seal{display:grid;place-items:center;width:2.24em;aspect-ratio:1;border-radius:50%;margin:.48em auto;border:3px double #f7da8c;background:radial-gradient(circle,#246165,#08192b);font:2.68em Georgia;color:var(--gold);box-shadow:0 0 1.35em #77fff626,inset 0 0 .46em #70f8ea41}
.ac-discs,#dialRead{display:flex;justify-content:center;gap:.53em;margin:1.15em 0}
.ac-discs div{border-top:1px solid var(--line);display:grid;place-items:center;min-width:2em;padding-top:.25em}
.ac-discs small{font:.8em Georgia;color:#b5cec8}
.ac-discs b{font:1.46em Georgia;color:var(--gold)}
#dialRead b{display:grid;place-items:center;background:#091d2e;border:1px solid var(--line);width:1.46em;height:1.59em;font:1.74em Georgia;color:#f6e494;border-radius:.15em}
.ac-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:.44em}
#archive .ac-pad button{padding:.33em;font-variant-numeric:tabular-nums}
#archive .ac-lock{padding:1.37em 2.35em}
#archive .ac-lock h2{margin:.19em 0}
.ac-lock .ac-discs,.ac-lock #dialRead{margin:.63em 0}
.ac-lock #archiveNote{min-height:2.28em}
@media(max-height:595px){
 #archive{font-size:13px;padding:.52em}
 #archive .ac-story{padding:.68em .97em .38em}
 #archive .ac-story h2{font-size:1.43em}
 .ac-feedback{min-height:4.19em}
 #archive .ac-lock{padding:1em 1.74em}
 .ac-pad{gap:.28em}
 .ac-lock #dialRead{margin:.42em 0}
 #timeDigits{top:calc(3vh + 3.7em)}
}
@media(max-width:720px){
 #archive .ac-close{background:#142631}
 #depthGauge{right:7vw}
}
`;
