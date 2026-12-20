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
#archive button,#archive select{display:inline-flex;align-items:center;justify-content:center;padding:.48em .93em;border:1px solid var(--line);border-radius:.31em;font:inherit;color:inherit;letter-spacing:.07em;text-align:center;cursor:pointer;background:#10263696;transition:background .13s,border-color .13s}
#archive button:hover:not(:disabled),#archive select:hover{background:#275965;border-color:#f7d794;color:var(--gold)}
#archive button:disabled{opacity:.32;cursor:default}
#archive button.ac-main{font-weight:600;background:linear-gradient(122deg,#fce8b1,#e7b56d);border-color:#ffe7ad;color:#372609;padding:.53em 1.6em;box-shadow:0 6px 17px #05121d4a,inset 0 0 0 2px #fdedbb66}
#archive button.ac-main:hover{filter:brightness(1.08);background:#ffdf9a;color:#352104}
#archive .ac-close{position:absolute;right:.99em;top:1em;width:2.17em;height:2.17em;border-radius:50%;padding:0;z-index:2;color:var(--gold)}
.ac-close>span:first-child{font:1.48em/1 Georgia;letter-spacing:0}
.ac-close .sr-only{position:absolute;overflow:hidden;width:1px;height:1px;clip-path:inset(50%)}
.ac-page{display:grid;grid-template-columns:1fr 1.06fr;padding:.66em;min-height:29.8em}
.ac-paper{position:relative;align-self:stretch;border-radius:.22em;color:#3f3328;background:linear-gradient(90deg,#b4814c22,transparent 6%,transparent 91%,#8a5b2830),repeating-linear-gradient(15deg,#edc5900b 0 1px,transparent 1px 4px),radial-gradient(ellipse at 32% 17%,#fff6d9,#ecd2a4 118%);padding:1.78em 1.92em;box-shadow:inset 0 0 0 .42em #cfa97123,inset 0 0 0 calc(.42em + 1px) #83593352}
#archive .ac-paper header{color:#885730;display:flex;align-items:center;justify-content:space-between;border-bottom:3px double #92602369;padding-bottom:.69em}
.ac-paper header b{border:1px solid #91532eac;padding:.09em .55em;transform:rotate(-5deg)}
.ac-paper p{font-weight:500}
.ac-paper p,.ac-paper ol{text-align:left}
.ac-paper ol{list-style:none;margin:.96em 0 0;padding:0;display:grid;gap:.64em}
.ac-paper li{display:grid;grid-template-columns:1.69em auto;gap:.28em;line-height:1.72;font-size:.953em}
.ac-paper li small{font:italic .88em/1.86 Georgia;color:#9e572d}
.ac-table{padding:1.43em 1.55em 1em 1.98em;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center}
.ac-table p{font-size:.98em;text-wrap:balance}
#instrument{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;width:100%}
#instrument>small{opacity:.77;margin:.7em auto}
#archiveNote{display:grid;place-items:center;font-size:.89em;line-height:1.54;color:var(--gold);min-height:3.42em;padding:.29em 0;text-wrap:balance}
#archiveNote.ac-error{color:#ffb79c}
.ac-tools{display:flex;align-items:center;justify-content:center;gap:.66em;border-top:1px solid #d3c09340;padding-top:.94em;width:100%}
.ac-witness,.ac-manifest{display:grid;grid-template-columns:1fr 1.5fr 1.5fr;align-items:center;gap:.47em .75em;width:90%}
.ac-witness b,.ac-manifest b{font-size:.86em;letter-spacing:.13em;color:var(--gold);padding-bottom:.42em}
.ac-witness strong,.ac-manifest strong{font:600 1.13em var(--serif);color:#f3dbb0}
#archive .ac-witness button{height:2.18em;padding:.15em;color:#8198a4}
#archive .ac-witness button[aria-pressed=true]{border-color:#86e7d0bb;background:#2b6365;color:#bcffed}
#archive .ac-manifest select{width:100%;padding:.51em .43em;text-align:center;background-color:#102b3c;appearance:auto}
.ac-clocks{display:flex;justify-content:center;gap:.85em}
.ac-clocks div{flex:1;background:#172e36;color:#ffe2a9;padding:.46em .65em;font:1.43em Georgia;text-align:center;letter-spacing:.08em;border-radius:.24em}
.ac-clocks small{font:.59em var(--sans);display:block;color:#b6cfce;margin-bottom:.22em}
.ac-dials{display:flex;align-items:center;gap:.32em}
#archive .ac-dials button{font:2.2em Georgia;display:flex;flex-direction:column;gap:.34em;padding:.27em .28em;color:#ffdb97;background:linear-gradient(#071b32,#365562,#0b1d2f)}
.ac-dials i{font:normal .46em var(--sans);color:#d6f6ed}
.ac-dials span{font-size:1.6em;color:var(--gold)}
.ac-slots,.ac-pool{display:flex;gap:.42em;justify-content:center;width:100%}
.ac-pool{flex-wrap:wrap;margin-top:.4em}
#archive .ac-slots button,#archive .ac-pool button{padding:.24em;min-width:3.56em;height:4.01em;flex-direction:column;color:var(--gold)}
#archive .ac-pool button{background:#1c4853;color:#d4f8f0;height:4.18em;border-color:#a2e7d664}
#archive .ac-slots button,#archive .ac-pool button{gap:.21em;font-size:.95em}
.ac-symbol{width:1.5em;height:1.5em;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;fill:none}
.ac-towers{display:grid;grid-template-columns:repeat(6,2.63em);gap:.26em}
.ac-towers>*{aspect-ratio:1;display:grid;place-items:center;color:#ffdd9d}
#archive .ac-towers button{padding:0;font:1.3em Georgia;color:#beede5}
#archive .ac-towers button.clash{background:#873736;color:#ffe5d2}
.ac-log{display:grid;gap:.29em;border-block:1px solid #ac814169;padding:.49em 0;margin:.45em 0}
.ac-log>div{display:grid;grid-template-columns:repeat(4,1fr) 2fr;text-align:center;font-weight:600;align-items:center}
.ac-log b{color:#fdc867;background:#102a39;font-size:.78em;border-radius:.27em;letter-spacing:.29em;padding:.25em 0}
.ac-log b i{font-style:normal;color:#c8dbe7}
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
 .ac-paper{padding:1.22em 1.46em}
 .ac-table{padding:1.21em 1.15em .58em 1.57em}
 #archive .ac-table p{margin:.44em 0}
 .ac-towers{grid-template-columns:repeat(6,2.26em)}
 .ac-tools{padding-top:.5em}
 #archive .ac-lock{padding:1em 1.74em}
 .ac-pad{gap:.28em}
 .ac-lock #dialRead{margin:.42em 0}
 #timeDigits{top:calc(3vh + 3.7em)}
}
@media(max-width:720px){
 .ac-page{grid-template-columns:1fr}
 #archive .ac-close{background:#142631}
 .ac-paper header b{margin-right:2em}
 #depthGauge{right:7vw}
}
`;
