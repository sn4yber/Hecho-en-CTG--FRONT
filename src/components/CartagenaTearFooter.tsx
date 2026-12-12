"use client"

import * as React from "react"

/**
 * Cartagena Tear Footer — el footer del póster rasgado, con la marca de Cartagena.
 *
 * Cierre de marca inspirado en el papel rasgado y la cuadrilonga de Cartagena,
 * acompañado por ilustraciones locales en stickers troquelados.
 *
 * Paleta = la cuadrilonga: rojo (la hoja que se rasga), amarillo (el papel de abajo) y
 * verde (la tinta y los detalles), con la estrella blanca de ocho puntas.
 */

const INK = "#1b1020"
const RED = "#d62027"
const YEL = "#ffd23f"
const GRN = "#1f9d57"
const DK = "#0b4d2c"
const FRUIT = "#f28c1a"
const SKIN = "#9a5a34"

// #region arte
function starD(cx: number, cy: number, R: number, r: number, n = 8) {
  let d = ""
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2
    const k = i % 2 ? r : R
    d += (i ? "L" : "M") + (cx + Math.cos(a) * k).toFixed(2) + " " + (cy + Math.sin(a) * k).toFixed(2)
  }
  return d + "Z"
}

function Face({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <circle cx={cx - 5} cy={cy - 1} r="1.8" fill={INK} />
      <circle cx={cx + 5} cy={cy - 1} r="1.8" fill={INK} />
      <circle cx={cx - 8.5} cy={cy + 3} r="2.6" fill="#ff5c8a" opacity=".55" />
      <circle cx={cx + 8.5} cy={cy + 3} r="2.6" fill="#ff5c8a" opacity=".55" />
      <path d={`M${cx - 5} ${cy + 4}Q${cx} ${cy + 9} ${cx + 5} ${cy + 4}`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

/** La cuadrilonga: tres rectángulos concéntricos (rojo, amarillo, verde) y la estrella de ocho puntas. */
function Cuadrilonga() {
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true">
      <rect width="120" height="76" rx="3" fill={RED} />
      <rect x="12" y="10" width="96" height="56" fill={YEL} />
      <rect x="26" y="20" width="68" height="36" fill={GRN} />
      <path d={starD(60, 38, 15, 6.6)} fill="#fff" />
    </svg>
  )
}

export function Palenquera() {
  const fruit: [number, number, number, string][] = [
    [30, 19, 8, RED], [44, 19, 8, FRUIT], [58, 19, 8, YEL], [72, 19, 8, "#5cc83a"], [86, 19, 8, RED],
    [37, 11, 7, YEL], [51, 11, 7, RED], [65, 11, 7, FRUIT], [79, 11, 7, "#5cc83a"],
  ]
  return (
    <svg viewBox="0 0 120 172" aria-hidden="true">
      <path d="M42 78Q18 66 24 38" fill="none" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <path d="M78 78Q102 66 96 38" fill="none" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <path d="M32 94H88Q100 130 112 164H8Q20 130 32 94Z" fill={RED} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M22 124Q60 136 98 124L103 138Q60 150 17 138Z" fill={YEL} />
      <path d="M12 152Q60 164 108 152L112 166Q60 172 8 166Z" fill={GRN} />
      <rect x="54" y="62" width="12" height="12" fill={SKIN} />
      <path d="M36 80Q60 68 84 80L88 96H32Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 96Q40 102 48 96Q56 102 64 96Q72 102 80 96Q84 100 88 96" fill="none" stroke={GRN} strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="53" r="14" fill={SKIN} stroke={INK} strokeWidth="1.5" />
      <Face cx={60} cy={55} />
      <circle cx="45" cy="60" r="3.4" fill="none" stroke={YEL} strokeWidth="1.8" />
      <circle cx="75" cy="60" r="3.4" fill="none" stroke={YEL} strokeWidth="1.8" />
      <ellipse cx="60" cy="41" rx="15" ry="5" fill={YEL} stroke={INK} strokeWidth="1.2" />
      <path d="M16 26H104Q98 41 60 41Q22 41 16 26Z" fill={DK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="60" cy="26" rx="44" ry="5.5" fill={GRN} stroke={INK} strokeWidth="1.2" />
      {fruit.map(([x, y, r, c], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth="1.2" />
      ))}
      <circle cx="24" cy="38" r="5.5" fill={SKIN} stroke={INK} strokeWidth="1.2" />
      <circle cx="96" cy="38" r="5.5" fill={SKIN} stroke={INK} strokeWidth="1.2" />
    </svg>
  )
}

export function Chimba() {
  return (
    <svg viewBox="0 0 120 176" aria-hidden="true">
      <circle cx="60" cy="34" r="27" fill="#2a1408" stroke={INK} strokeWidth="1.5" />
      <circle cx="86" cy="20" r="8" fill={RED} stroke={INK} strokeWidth="1.2" />
      <circle cx="86" cy="20" r="3" fill={YEL} />
      <path d="M44 80Q16 66 20 36" fill="none" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <path d="M76 80Q102 88 84 104" fill="none" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <circle cx="20" cy="33" r="5" fill={SKIN} stroke={INK} strokeWidth="1.2" />
      <path d="M50 150L48 170M70 150L72 170" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="46" cy="172" rx="8" ry="3.4" fill={YEL} stroke={INK} strokeWidth="1.2" />
      <ellipse cx="74" cy="172" rx="8" ry="3.4" fill={YEL} stroke={INK} strokeWidth="1.2" />
      <path d="M46 96H74Q112 120 118 148Q60 164 2 148Q8 120 46 96Z" fill={GRN} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M20 128Q60 142 100 128L106 140Q60 154 14 140Z" fill={YEL} />
      <path d="M8 146Q60 160 112 146" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" />
      <rect x="46" y="86" width="28" height="12" fill={SKIN} />
      <path d="M44 70Q60 63 76 70L74 88Q60 92 46 88Z" fill={RED} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="54" y="58" width="12" height="12" fill={SKIN} />
      <circle cx="60" cy="46" r="15" fill={SKIN} stroke={INK} strokeWidth="1.5" />
      <Face cx={60} cy={48} />
      <circle cx="44" cy="55" r="5" fill="none" stroke={YEL} strokeWidth="2" />
      <circle cx="76" cy="55" r="5" fill="none" stroke={YEL} strokeWidth="2" />
    </svg>
  )
}

function Cone({ cx, cy, r, c, b }: { cx: number; cy: number; r: number; c: string; b?: boolean }) {
  return (
    <g className={"ctg-cone" + (b ? " b" : "")}>
      <circle cx={cx} cy={cy} r={r} fill="#14101a" />
      <circle cx={cx} cy={cy} r={r * 0.64} fill={c} stroke="#14101a" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r * 0.3} fill="#14101a" />
      <circle cx={cx} cy={cy} r={r * 0.11} fill={YEL} />
    </g>
  )
}

function Pico() {
  const bulbs = [YEL, "#ffffff", "#ff6b4a", GRN]
  return (
    <svg viewBox="0 0 140 172" aria-hidden="true">
      <rect x="3" y="154" width="134" height="14" rx="4" fill={DK} stroke={INK} strokeWidth="2" />
      <rect x="9" y="40" width="58" height="48" rx="6" fill={RED} stroke={INK} strokeWidth="2" />
      <rect x="73" y="40" width="58" height="48" rx="6" fill={RED} stroke={INK} strokeWidth="2" />
      <rect x="5" y="92" width="64" height="62" rx="7" fill={GRN} stroke={INK} strokeWidth="2" />
      <rect x="71" y="92" width="64" height="62" rx="7" fill={GRN} stroke={INK} strokeWidth="2" />
      <rect x="9" y="40" width="58" height="6" rx="3" fill={YEL} />
      <rect x="73" y="40" width="58" height="6" rx="3" fill={YEL} />
      <Cone cx={38} cy={65} r={17} c="#ffffff" />
      <Cone cx={102} cy={65} r={17} c="#ffffff" b />
      <Cone cx={37} cy={123} r={24} c={YEL} b />
      <Cone cx={103} cy={123} r={24} c={YEL} />
      <rect x="4" y="4" width="132" height="30" rx="7" fill={DK} stroke={YEL} strokeWidth="3" />
      <text x="70" y="26" textAnchor="middle" fontSize="19" fontWeight="900" fill={YEL} fontFamily="Impact,Haettenschweiler,'Arial Black',sans-serif" letterSpacing="1.5">
        EL PICÓ
      </text>
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={14 + i * 14} cy="37" r="2.2" fill={bulbs[i % 4]} stroke={INK} strokeWidth=".6" />
      ))}
    </svg>
  )
}

/** La chiva rumbera: parlantes en el techo (laten con el picó), rumberos adentro y la escalera atrás. */
export function Chiva() {
  const heads: [number, string, string][] = [[38, SKIN, YEL], [68, "#7a4325", "#fff"], [98, "#c98b5a", GRN], [128, "#8a4b2a", RED]]
  return (
    <svg viewBox="0 0 224 118" aria-hidden="true">
      <rect x="6" y="28" width="4" height="66" fill={DK} />
      <rect x="26" y="0" width="24" height="16" rx="3" fill="#14101a" stroke={INK} strokeWidth="1" />
      <Cone cx={32} cy={8} r={4.4} c={YEL} />
      <Cone cx={44} cy={8} r={4.4} c={YEL} b />
      <rect x="56" y="0" width="24" height="16" rx="3" fill="#14101a" stroke={INK} strokeWidth="1" />
      <Cone cx={62} cy={8} r={4.4} c={YEL} b />
      <Cone cx={74} cy={8} r={4.4} c={YEL} />
      <ellipse cx="108" cy="10" rx="15" ry="7" fill={FRUIT} stroke={INK} strokeWidth="1.2" />
      <rect x="150" y="0" width="2" height="16" fill={DK} />
      <path d="M152 1L168 5.5L152 10Z" fill={RED} stroke={INK} strokeWidth=".8" />
      <rect x="14" y="14" width="156" height="4" rx="2" fill={DK} />
      <rect x="16" y="18" width="154" height="11" rx="4" fill={RED} stroke={INK} strokeWidth="1.5" />
      <rect x="20" y="29" width="146" height="30" fill="#2b1a12" />
      {heads.map(([x, skin, shirt], i) => (
        <g key={i}>
          <rect x={x - 8} y="49" width="16" height="10" rx="4" fill={shirt} />
          <circle cx={x} cy="42" r="7" fill={skin} stroke={INK} strokeWidth="1" />
          <circle cx={x - 2.4} cy="41" r=".9" fill={INK} />
          <circle cx={x + 2.4} cy="41" r=".9" fill={INK} />
        </g>
      ))}
      <path d="M62 50L55 33" fill="none" stroke="#7a4325" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="98" cy="37" rx="11" ry="2.8" fill="#f4e3b2" stroke={INK} strokeWidth=".8" />
      <path d="M92 37Q92 30 98 30Q104 30 104 37Z" fill="#f4e3b2" stroke={INK} strokeWidth=".8" />
      {[18, 56, 90, 120, 160].map((x) => (
        <rect key={x} x={x} y="29" width="4" height="30" fill={DK} />
      ))}
      <rect x="166" y="26" width="26" height="34" rx="4" fill={GRN} stroke={INK} strokeWidth="1.5" />
      <rect x="171" y="31" width="16" height="15" rx="2" fill="#cdeedd" />
      <path d="M190 44H208Q216 46 216 58V64H190Z" fill={GRN} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="212" cy="54" r="3.4" fill={YEL} stroke={INK} strokeWidth=".8" />
      <rect x="10" y="58" width="206" height="36" rx="6" fill={GRN} stroke={INK} strokeWidth="1.5" />
      <rect x="10" y="71" width="206" height="8" fill={YEL} />
      <rect x="10" y="81" width="206" height="6" fill={RED} />
      <text x="113" y="68" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff" fontFamily="Impact,Haettenschweiler,'Arial Black',sans-serif" letterSpacing="1.6">
        LA RUMBERA
      </text>
      <rect x="206" y="86" width="14" height="6" rx="2" fill={DK} />
      <rect x="4" y="86" width="12" height="6" rx="2" fill={DK} />
      {[56, 172].map((x) => (
        <g key={x}>
          <circle cx={x} cy="96" r="15" fill="#14101a" />
          <circle cx={x} cy="96" r="6.5" fill={YEL} stroke="#14101a" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  )
}
// #endregion

// #region sticker
type StickerProps = {
  cls: string
  label: string
  i: number
  pressed?: boolean
  onTap?: () => void
  children: React.ReactNode
}

/** Las ilustraciones no interactivas son imágenes; solo el picó es un control. */
function Sticker({ cls, label, i, pressed, onTap, children }: StickerProps) {
  const art = <span className="ctg-in">{children}</span>
  const style = { "--i": i } as React.CSSProperties
  if (!onTap) return <div className={"ctg-s " + cls} style={style} role="img" aria-label={label}>{art}</div>
  return <button type="button" className={"ctg-s " + cls} style={style} aria-label={label} aria-pressed={pressed} onClick={onTap}>{art}</button>
}
// #endregion

const CSS = `
.ctg{position:relative;isolation:isolate;overflow:hidden;min-height:780px;height:min(100svh,920px);container-type:size;background:#fff3c6;color:#0b4d2c;--ease:cubic-bezier(.23,1,.32,1)}
.ctg::before{content:"";position:absolute;inset:0 0 auto;height:60%;z-index:0;background:#d62027;clip-path:polygon(0 0,100% 0,100% 83%,98% 82%,96% 85%,94% 83%,91% 87%,89% 84%,86% 88%,83% 86%,81% 90%,78% 87%,75% 91%,72% 89%,69% 92%,66% 89%,63% 93%,60% 90%,57% 94%,54% 91%,51% 95%,48% 91%,45% 94%,42% 90%,39% 94%,36% 91%,33% 93%,30% 89%,27% 92%,24% 88%,21% 91%,18% 87%,15% 90%,12% 86%,9% 89%,6% 85%,3% 88%,0 84%);filter:drop-shadow(0 12px 12px rgba(58,20,8,.15))}
.ctg-paper{position:absolute;inset:0;z-index:1;padding:clamp(28px,5vw,76px) clamp(24px,7vw,104px) 24px;display:flex;flex-direction:column}
.ctg-content{position:absolute;top:13%;left:7%;right:7%;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(320px,.85fr);gap:clamp(36px,7vw,104px);align-items:center;z-index:1}
.ctg-intro{max-width:560px}.ctg-kicker{font:800 11px/1.4 system-ui,sans-serif;letter-spacing:.2em;color:#ffe16a}.ctg-intro h2{font:800 clamp(40px,4vw,60px)/.98 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.065em;margin:18px 0;color:#fff9e9}.ctg-intro h2 em{font-family:'Playfair Display',Georgia,serif;font-weight:600;color:#ffe16a}.ctg-intro p{font:500 15px/1.55 system-ui,sans-serif;color:rgba(255,249,233,.82);margin:18px 0 22px;max-width:390px}
.ctg-cta{display:inline-flex;align-items:center;gap:24px;border:1px solid rgba(255,249,233,.24);border-radius:99px;background:#0b4d2c;color:#fff9e9;padding:13px 18px;font:750 13px system-ui,sans-serif;cursor:pointer;transition:transform .16s var(--ease),background-color .16s ease}.ctg-cta span{font-size:17px;color:#ffd23f}.ctg-cta:hover{background:#1f9d57;transform:translateY(-2px)}.ctg-cta:active{transform:scale(.97)}.ctg-cta:focus-visible,.ctg-s:focus-visible{outline:3px solid #0b4d2c;outline-offset:4px}
.ctg-newsletter{max-width:430px;color:#fff9e9}.ctg-newsletter h3{margin:0 0 10px;font:750 clamp(28px,3vw,40px)/1.02 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.045em}.ctg-newsletter p{margin:0;color:rgba(255,249,233,.78);font:500 14px/1.55 system-ui,sans-serif;max-width:330px}.ctg-newsletter-form{display:flex;align-items:center;gap:8px;margin-top:22px;padding:6px 7px 6px 17px;border:1px solid rgba(255,249,233,.36);border-radius:999px;background:#fff9e9;box-shadow:0 8px 22px rgba(30,12,10,.12)}.ctg-newsletter-form input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#0b4d2c;font:500 13px system-ui,sans-serif}.ctg-newsletter-form input::placeholder{color:#8a7755}.ctg-newsletter-form button{display:grid;place-items:center;flex:0 0 38px;width:38px;height:38px;border:0;border-radius:50%;background:#d62027;color:#fff9e9;font:700 20px/1 system-ui,sans-serif}.ctg-newsletter-note{display:block;margin-top:11px;color:rgba(255,249,233,.65);font:600 10px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.ctg-lockup{position:absolute;left:50%;top:66%;transform:translateX(-50%);width:min(40%,620px);text-align:center;z-index:1;color:#0b4d2c}.ctg-lockup small{display:block;margin-bottom:1px;font:700 11px system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#8a7755}.ctg-lockup strong{display:block;font:900 clamp(58px,9vw,124px)/.84 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.09em}.ctg-lockup strong span{color:#d62027}.ctg-lockup p{margin:12px 0 0;font:600 12px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#56735d}.ctg-socials{display:flex;justify-content:center;gap:14px;margin-top:14px;color:#0b4d2c}.ctg-socials svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.ctg-socials .fb{fill:currentColor;stroke:none}
.ctg-bottom{position:absolute;left:7%;right:7%;bottom:21px;border-top:1px solid rgba(11,77,44,.22);padding-top:13px;text-align:center;font:500 10px/1.4 system-ui,sans-serif;color:#536c58;z-index:2}
.ctg-layer{position:absolute;inset:0;z-index:2;pointer-events:none;container-type:size}.ctg-s{position:absolute;display:block;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;pointer-events:auto;-webkit-tap-highlight-color:transparent;transform:rotate(var(--r,0deg));transition:transform .22s var(--ease)}.ctg-s:is(button){cursor:pointer}.ctg-s:focus-visible{outline-offset:6px;border-radius:14px}.ctg-s:active{transform:rotate(var(--r,0deg)) scale(.97);transition-duration:.12s}@media(hover:hover) and (pointer:fine){.ctg-s:hover:not(:active){transform:rotate(calc(var(--r,0deg)*-.35)) translateY(-1.5%) scale(1.035)}}
.ctg-in{display:block;filter:drop-shadow(2px 0 0 #fff9e9) drop-shadow(-2px 0 0 #fff9e9) drop-shadow(0 2px 0 #fff9e9) drop-shadow(0 -2px 0 #fff9e9) drop-shadow(0 6px 10px rgba(30,25,15,.22))}.ctg-in svg{display:block;width:100%;height:auto;overflow:visible}.ctg:not(.on) .ctg-in{opacity:0}.ctg.on .ctg-in{animation:ctg-slap .55s var(--ease) both;animation-delay:0ms}@keyframes ctg-slap{0%{opacity:0;transform:translateY(-12px) scale(1.08) rotate(3deg)}100%{opacity:1;transform:none}}
.ctg-pico{left:2%;bottom:14%;width:clamp(100px,10cqw,150px);--r:-3deg}.ctg-palenquera{right:2%;bottom:13%;width:clamp(112px,13cqw,184px);--r:3deg}.ctg-chiva{left:13%;bottom:19%;width:clamp(170px,15cqw,230px);--r:-4deg}.ctg-dancer{right:16%;bottom:13%;width:clamp(92px,10cqw,145px);--r:4deg}.ctg-flag{left:calc(50% - 5.4cqw);top:51%;width:10.8cqw;--r:-1deg}
.ctg-cone{transform-box:fill-box;transform-origin:50% 50%}.ctg.on.music .ctg-cone{animation:ctg-beat .6s var(--ease) infinite}.ctg.on.music .ctg-cone.b{animation-delay:.3s}@keyframes ctg-beat{0%{transform:scale(1.08)}100%{transform:scale(1)}}
@media(max-width:820px){.ctg{height:auto;min-height:980px}.ctg::before{height:80%;clip-path:polygon(0 0,100% 0,100% 85%,96% 88%,91% 85%,86% 89%,81% 86%,76% 90%,71% 87%,66% 91%,61% 88%,56% 92%,51% 89%,46% 92%,41% 88%,36% 92%,31% 88%,26% 91%,21% 87%,16% 91%,11% 87%,6% 90%,0 85%)}.ctg-paper{padding:24px 6% 20px}.ctg-content{top:12%;left:6%;right:6%;display:flex;flex-direction:column;align-items:stretch;gap:22px}.ctg-intro{max-width:620px}.ctg-intro h2{font-size:clamp(44px,8vw,68px);max-width:600px}.ctg-intro p{margin:14px 0 18px}.ctg-newsletter{max-width:620px}.ctg-newsletter-form{max-width:440px}.ctg-lockup{top:71%;width:min(58%,420px)}.ctg-lockup strong{font-size:clamp(54px,12vw,90px)}.ctg-pico{left:1.5%;bottom:11%;width:clamp(70px,12cqw,100px)}.ctg-palenquera{right:1.5%;bottom:11%;width:clamp(76px,14cqw,112px)}.ctg-chiva{left:1%;top:63%;width:clamp(70px,12cqw,96px)}.ctg-dancer{right:2%;top:62%;width:clamp(48px,8cqw,64px)}.ctg-flag{top:59%;width:18cqw;left:calc(50% - 9cqw)}.ctg-bottom{left:6%;right:6%;bottom:15px}}
@media(max-width:480px){.ctg{min-height:1040px}.ctg::before{height:82%}.ctg-content{top:12%;gap:22px}.ctg-intro h2{font-size:46px;margin:14px 0}.ctg-intro p{font-size:14px;max-width:290px}.ctg-newsletter h3{font-size:26px}.ctg-newsletter-form{margin-top:16px}.ctg-lockup{top:72%;width:62%}.ctg-lockup small{font-size:9px}.ctg-lockup strong{font-size:clamp(46px,12vw,56px)}.ctg-lockup p{font-size:9px}.ctg-pico{display:block;left:0;bottom:11%;width:clamp(40px,14cqw,64px)}.ctg-palenquera{display:block;right:0;bottom:11%;width:clamp(42px,15cqw,68px)}.ctg-chiva{display:block;left:0;top:62%;width:clamp(44px,15cqw,62px)}.ctg-dancer{display:block;right:0;top:61%;width:clamp(40px,12cqw,54px)}.ctg-flag{display:block;top:60%;width:24cqw;left:calc(50% - 12cqw)}.ctg-bottom{font-size:9px}}
@media(prefers-reduced-motion:reduce){.ctg .ctg-in{animation:none!important;opacity:1!important}.ctg-cone{animation:none!important}.ctg-s,.ctg-cta{transition-duration:.01ms!important}.ctg-s:not(:active){transform:rotate(var(--r,0deg))!important}}
`

export type CartagenaFooterProps = {
  /** Muestra la capa de stickers. */
  stickers?: boolean
  onOpenHostOnboarding: () => void
}

export default function CartagenaTearFooter({ stickers = true, onOpenHostOnboarding }: CartagenaFooterProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  const [music, setMusic] = React.useState(true)

  // Prepara los stickers mientras el footer se acerca al viewport para que entren sin espera.
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setOn(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setOn(true)
        io.disconnect()
      }
    }, { rootMargin: "180px 0px", threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const cls = ["ctg", on && "on", music && "music"].filter(Boolean).join(" ")

  return (
    <div ref={ref} className={cls} data-spy="contact" id="contact">
      <style>{CSS}</style>
      <div className="ctg-paper">
        <div className="ctg-content">
          <div className="ctg-intro"><span className="ctg-kicker">RUMBA · MAR · SABOR LOCAL</span><h2>Cartagena se vive<br/><em>a su manera.</em></h2><p>Descubre el Caribe con quienes lo conocen de verdad.</p><button className="ctg-cta" onClick={onOpenHostOnboarding}>Publica una experiencia <span>↗</span></button></div>

          <div className="ctg-newsletter"><h3>Experiencias nuevas directo a tu correo</h3><p>Historias, rutas y planes locales para inspirar tu próxima salida.</p><form className="ctg-newsletter-form" onSubmit={(event) => event.preventDefault()}><label className="sr-only" htmlFor="ctg-newsletter-email">Tu correo electrónico</label><input id="ctg-newsletter-email" type="email" placeholder="Tu correo electrónico" /><button type="button" aria-label="Suscribirme">→</button></form><span className="ctg-newsletter-note">Novedades locales · Sin ruido</span></div>
        </div>
        <div className="ctg-lockup"><small>Turismo inclusivo y formal</small><strong>yo<span>soy</span>ctg.</strong><p>La Heroica · Cartagena de Indias</p><div className="ctg-socials" role="group" aria-label="Redes sociales"><svg viewBox="0 0 24 24" role="img" aria-label="Instagram"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg><svg viewBox="0 0 24 24" role="img" aria-label="LinkedIn"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.1M12 17v-7m0 3a3 3 0 0 1 6 0v4"/></svg><svg viewBox="0 0 24 24" className="fb" role="img" aria-label="Facebook"><path d="M13.5 21v-8h2.8l.4-3h-3.2V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8z"/></svg></div></div>
        <div className="ctg-bottom">© 2026 YosoyCTG</div>
      </div>

      {stickers && (
        <div className="ctg-layer">
          <Sticker
            cls="ctg-pico"
            i={0}
            label={music ? "Detener la animación del picó" : "Activar la animación del picó"}
            pressed={music}
            onTap={() => setMusic((m) => !m)}
          >
            <Pico />
          </Sticker>
          <Sticker cls="ctg-palenquera" i={1} label="Palenquera cartagenera con su palangana de fruta">
            <Palenquera />
          </Sticker>
          <Sticker cls="ctg-chiva" i={2} label="Chiva rumbera de Cartagena">
            <Chiva />
          </Sticker>
          <Sticker cls="ctg-dancer" i={4} label="Bailarina cartagenera bailando champeta">
            <Chimba />
          </Sticker>
          <Sticker cls="ctg-flag" i={5} label="Bandera cuadrilonga de Cartagena de Indias">
            <Cuadrilonga />
          </Sticker>
        </div>
      )}
    </div>
  )
}
