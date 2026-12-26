/**
 * CreativeAgencyHeaderOddhour — CreativeAgencyHeaderOddhour
 * 100% self-contained: one file, React 18 + the imports below. Fonts load from
 * Google Fonts; images/media load from cdn.header.design.
 *
 *
 */
'use client'
// @ts-nocheck
import { gsap } from 'gsap'
import { useEffect, useRef, useState } from 'react'


const FONTS = ["https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..700,0..100,0..1;1,9..144,300..700,0..100,0..1&family=Hanken+Grotesk:wght@400;500&family=Silkscreen&display=swap"]

const CSS = String.raw`
.hd-oddhour { position: relative; min-height: 100vh; }
.hd-oddhour {
  --ink: #131A24;          
  --paper: #F9EBD8;
  --magenta: #7973D3;
  --peach: #F2C8F7;
  --plum: #577F9C;
  --muted: rgba(249, 235, 216, .62);
  --pixel: 'Silkscreen', ui-monospace, monospace;
  --serif: 'Fraunces', Georgia, serif;
  --sans: 'Hanken Grotesk', system-ui, sans-serif;
  --pad: clamp(20px, 3.2vw, 48px);
}
.hd-oddhour, .hd-oddhour * { box-sizing: border-box; margin: 0; padding: 0; }
.hd-oddhour { background: var(--ink); -webkit-text-size-adjust: 100%; }
.hd-oddhour { position: relative; background: var(--ink); color: var(--paper); font-family: var(--sans); overflow-x: clip; }
.hd-oddhour a { color: inherit; }
.hd-oddhour button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
.hd-oddhour .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hd-oddhour .ln { display: block; overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.hd-oddhour .ln-i { display: block; }
.hd-oddhour .ld { position: absolute; left: 0; right: 0; top: 0; height: 100vh; height: 100svh; min-height: 560px; z-index: 40; background: var(--ink); pointer-events: none; opacity: 0; }
.hd-oddhour .top {
  position: absolute; top: 0; left: 0; right: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between;
  padding: calc(var(--pad) * .8) var(--pad);
}
.hd-oddhour .logo { display: inline-flex; align-items: flex-end; gap: 2px; text-decoration: none; color: var(--paper); height: 26px; }
.hd-oddhour .logo-o { height: 22px; width: auto; display: block; margin-bottom: 1px; transition: color .25s; }
.hd-oddhour .logo-w { font-family: var(--serif); font-style: italic; font-weight: 340; font-size: 29px; line-height: .8; letter-spacing: -.02em; font-variation-settings: 'opsz' 40, 'WONK' 1; }
.hd-oddhour .logo:hover .logo-o { color: var(--magenta); }
.hd-oddhour .nav { display: flex; gap: clamp(18px, 2.6vw, 40px); }
.hd-oddhour .nav a {
  position: relative; display: inline-block; text-decoration: none;
  font-family: var(--pixel); font-size: 15px; line-height: 1.4; letter-spacing: .02em; text-transform: lowercase;
}
.hd-oddhour .nav a::before, .hd-oddhour .nav a::after {
  content: attr(data-text); position: absolute; inset: 0; opacity: 0; pointer-events: none;
}
@media (hover: hover) {
.hd-oddhour .nav a:hover { color: var(--magenta); }
.hd-oddhour .nav a:hover::before { animation: hd-oddhour-slice-a .4s steps(1, end) forwards; color: var(--paper); left: 3px; }
.hd-oddhour .nav a:hover::after { animation: hd-oddhour-slice-b .4s steps(1, end) forwards; color: var(--peach); left: -3px; }
}
.hd-oddhour .nav a.glitch::before { animation: hd-oddhour-slice-a .4s steps(1, end) forwards; color: var(--paper); left: 3px; }
.hd-oddhour .nav a.glitch::after { animation: hd-oddhour-slice-b .4s steps(1, end) forwards; color: var(--peach); left: -3px; }
@keyframes hd-oddhour-slice-a {
  0% { opacity: 1; clip-path: inset(0 0 72% 0); transform: translate(-3px, 0); }
  20% { opacity: 1; clip-path: inset(58% 0 12% 0); transform: translate(4px, 0); }
  45% { opacity: 1; clip-path: inset(22% 0 50% 0); transform: translate(-2px, 0); }
  70% { opacity: 1; clip-path: inset(80% 0 0 0); transform: translate(3px, 0); }
  100% { opacity: 0; clip-path: inset(0); transform: none; }
}
@keyframes hd-oddhour-slice-b {
  0% { opacity: 1; clip-path: inset(66% 0 6% 0); transform: translate(3px, 0); }
  25% { opacity: 1; clip-path: inset(10% 0 70% 0); transform: translate(-4px, 0); }
  50% { opacity: 1; clip-path: inset(40% 0 34% 0); transform: translate(2px, 0); }
  75% { opacity: 1; clip-path: inset(0 0 84% 0); transform: translate(-3px, 0); }
  100% { opacity: 0; clip-path: inset(0); transform: none; }
}
.hd-oddhour .menu-btn { display: none; font-family: var(--pixel); font-size: 15px; text-transform: lowercase; }
.hd-oddhour .hero { position: relative; height: 100vh; height: 100svh; min-height: 560px; overflow: hidden; background: var(--ink); }
.hd-oddhour .rays, .hd-oddhour .mark-white { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hd-oddhour .rays { opacity: 0; image-rendering: pixelated; }
.hd-oddhour .mark-white { pointer-events: none; }
.hd-oddhour .hero.no-gl .mark-white { opacity: 1 !important; }
.hd-oddhour .hero.no-gl { background: radial-gradient(60% 45% at 62% 38%, rgba(255, 46, 136, .5), rgba(36, 0, 26, .55) 55%, var(--ink) 80%); }
.hd-oddhour .intro {
  position: absolute; z-index: 3; left: var(--pad); top: 22%;
  font-size: 15px; line-height: 1.5; color: var(--paper); max-width: 300px;
}
.hd-oddhour .intro p { color: var(--muted); text-shadow: 0 1px 14px rgba(7, 3, 7, .7); }
.hd-oddhour .intro-link {
  display: inline-block; margin-top: 18px; font-family: var(--pixel); font-size: 13px; text-transform: lowercase;
  text-decoration: none;
}
.hd-oddhour .intro-link u { text-decoration: none; border-bottom: 1px solid currentColor; padding-bottom: 2px; display: inline-block; }
.hd-oddhour .intro-link:hover { color: var(--magenta); }
.hd-oddhour .move-hint {
  position: absolute; z-index: 3; right: var(--pad); top: 22%;
  font-family: var(--pixel); font-size: 12px; text-transform: lowercase; color: var(--muted); text-align: right;
}
.hd-oddhour .marquee {
  position: absolute; z-index: 3; left: 0; right: 0; bottom: 3vh;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 15%, #000 85%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, #000 15%, #000 85%, transparent 100%);
}
.hd-oddhour .mq-svg { display: block; width: 100%; overflow: visible; }
.hd-oddhour .mq-text {
  font-family: var(--serif); font-weight: 400; fill: var(--paper);
  font-variation-settings: 'opsz' 144, 'SOFT' 50, 'WONK' 0; letter-spacing: -.02em;
}
.hd-oddhour .mq-text .it { font-style: italic; font-weight: 300; fill: var(--peach); font-variation-settings: 'opsz' 144, 'WONK' 1; }
.hd-oddhour .mq-text .dot { fill: var(--magenta); }
.hd-oddhour .hero-fade { position: absolute; left: 0; right: 0; bottom: 0; height: 26vh; z-index: 2; pointer-events: none;
  background: linear-gradient(to bottom, rgba(7, 3, 7, 0), rgba(7, 3, 7, .85)); }
.hd-oddhour .wall { position: relative; z-index: 1; background: #1a0012; color: var(--paper); overflow: hidden; }
.hd-oddhour .wall::before { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: var(--plaster, none); opacity: .5; }
.hd-oddhour .wall::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 90% at 40% 45%, transparent 40%, rgba(7, 3, 7, .7)); }
.hd-oddhour .wall-in { position: relative; z-index: 1; padding: clamp(80px, 10vw, 150px) var(--pad) clamp(70px, 8vw, 120px);
  display: grid; grid-template-columns: 1fr minmax(280px, 400px); column-gap: clamp(40px, 6vw, 110px); align-items: start; }
.hd-oddhour .wall-tag, .hd-oddhour .wall-h, .hd-oddhour .signs { grid-column: 1; }
.hd-oddhour .wall-tag { font-family: var(--pixel); font-size: 13px; text-transform: lowercase; color: var(--magenta); margin-bottom: 22px; }
.hd-oddhour .wall-h { font-family: var(--serif); font-weight: 340; font-size: clamp(28px, 3.4vw, 54px); line-height: 1.08; letter-spacing: -.02em; max-width: 21ch; font-variation-settings: 'opsz' 144, 'SOFT' 40; }
.hd-oddhour .wall-h em { color: var(--peach); font-weight: 300; font-variation-settings: 'opsz' 144, 'WONK' 1; }
.hd-oddhour .signs { margin-top: clamp(56px, 7vw, 110px); }
.hd-oddhour .sign-list { list-style: none; display: grid; gap: clamp(26px, 3.4vw, 50px); }
.hd-oddhour .sign { position: relative; display: grid; grid-template-columns: auto 44px 1fr; align-items: center; column-gap: 10px; }
.hd-oddhour .sign::before {
  content: ''; position: absolute; left: 20px; top: 50%; width: min(760px, 70vw); height: 260%; transform: translateY(-50%);
  background: radial-gradient(50% 50% at 40% 50%, rgba(255, 46, 136, .42), rgba(255, 46, 136, 0) 70%);
  opacity: var(--glow, 0); pointer-events: none; filter: blur(6px);
}
.hd-oddhour .neon {
  position: relative; font-family: var(--serif); font-style: italic; font-weight: 300; line-height: 1.05;
  font-size: clamp(46px, 6.2vw, 104px); letter-spacing: -.01em; white-space: nowrap;
  font-variation-settings: 'opsz' 144, 'SOFT' 100, 'WONK' 1;
  color: transparent; -webkit-text-stroke: 1.3px rgba(255, 217, 194, .26);
  transition: color .08s, -webkit-text-stroke-color .08s, text-shadow .08s;
}
.hd-oddhour .sign.on .neon {
  color: #fff3ec; -webkit-text-stroke-color: rgba(255, 220, 235, .9);
  text-shadow: 0 0 2px #fff, 0 0 8px #ff7ab4, 0 0 18px #ff2e88, 0 0 42px #ff2e88, 0 0 80px rgba(255, 46, 136, .55);
}
.hd-oddhour .sign-d { font-family: var(--pixel); font-size: 12px; text-transform: lowercase; color: rgba(246, 238, 230, .45); align-self: end; padding-bottom: 1.2em; transition: color .3s; }
.hd-oddhour .sign.on .sign-d { color: var(--peach); }
.hd-oddhour .cord { position: relative; width: 44px; height: 100%; min-height: 80px; transform-origin: 50% -34px; touch-action: none; }
.hd-oddhour .cord::before { content: ''; position: absolute; left: 50%; top: -38px; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: rgba(255, 217, 194, .35); box-shadow: 0 2px 3px rgba(0, 0, 0, .6); }
.hd-oddhour .cord-line { position: absolute; left: 50%; top: -34px; bottom: 30%; width: 1.5px; margin-left: -.75px; background: linear-gradient(rgba(255, 217, 194, .1), rgba(255, 217, 194, .6)); }
.hd-oddhour .cord-pull {
  position: absolute; left: 50%; top: 70%; width: 12px; height: 22px; margin: -2px 0 0 -6px; border-radius: 6px 6px 7px 7px;
  background: linear-gradient(90deg, #c9a98d, #ffe7d6 45%, #b48c71); box-shadow: 0 6px 10px rgba(0, 0, 0, .5);
}
.hd-oddhour .cord:hover .cord-pull { background: linear-gradient(90deg, #d9b79b, #fff2e8 45%, #c49a7c); }
.hd-oddhour .cord:focus-visible { outline: none; }
.hd-oddhour .cord:focus-visible .cord-pull { outline: 2px solid var(--magenta); outline-offset: 3px; }
.hd-oddhour .lit { margin: 0; grid-column: 2; grid-row: 1 / span 3; align-self: center; }
.hd-oddhour .lit-frame { position: relative; aspect-ratio: 3 / 4; background: #0b0309; overflow: hidden; box-shadow: 0 30px 60px rgba(0, 0, 0, .55), 0 0 0 1px rgba(255, 217, 194, .08); }
.hd-oddhour .lit-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; filter: brightness(var(--lux, 1)); }
.hd-oddhour .lit-img.show { opacity: 1; }
.hd-oddhour .lit-poster-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hd-oddhour .poster {
  position: absolute; left: 17.3%; top: 21.4%; width: 27.3%; height: 48.5%; padding: 7% 5%;
  display: flex; flex-direction: column; background: #ff2e88; color: #1a0012;
  font-family: var(--serif); font-size: clamp(11px, 1.15vw, 17px); line-height: 1.02; letter-spacing: -.01em;
  box-shadow: 0 0 24px rgba(255, 46, 136, .55);
}
.hd-oddhour .poster em { font-weight: 300; margin-top: .3em; color: #fff3ec; }
.hd-oddhour .poster small { margin-top: auto; font-family: var(--pixel); font-size: .42em; text-transform: lowercase; }
.hd-oddhour .lit-frame::after { content: ''; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply;
  background: linear-gradient(100deg, rgba(255, 150, 200, .9), rgba(150, 40, 110, .75) 55%, rgba(40, 0, 30, .85)); }
.hd-oddhour .lit-spill { position: absolute; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: screen; opacity: var(--spill, 0); transition: opacity .06s;
  background: radial-gradient(70% 60% at 0% 45%, rgba(255, 46, 136, .55), transparent 70%); }
.hd-oddhour .lit figcaption { display: flex; justify-content: space-between; gap: 16px; margin-top: 16px; font-family: var(--pixel); font-size: 12px; text-transform: lowercase; transition: opacity .3s; }
.hd-oddhour .lit-client { color: var(--paper); }
.hd-oddhour .lit-what { color: rgba(246, 238, 230, .5); text-align: right; }
.hd-oddhour .lit.dark figcaption { opacity: .3; }
.hd-oddhour .strip { position: relative; z-index: 1; background: var(--magenta); color: var(--ink); padding: clamp(40px, 5vw, 72px) var(--pad) 30px; }
.hd-oddhour .strip-mail { display: inline-block; font-family: var(--serif); font-weight: 340; font-size: clamp(34px, 7vw, 120px); line-height: 1; letter-spacing: -.035em; text-decoration: none;
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 3px no-repeat; transition: background-size .5s cubic-bezier(.18, .66, .18, 1); padding-bottom: .06em; font-variation-settings: 'opsz' 144, 'SOFT' 40; }
.hd-oddhour .strip-mail:hover { background-size: 100% 3px; }
.hd-oddhour .strip-row { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px 30px; margin-top: clamp(30px, 4vw, 56px); padding-top: 18px; border-top: 1px solid rgba(7, 3, 7, .3);
  font-family: var(--pixel); font-size: 12px; text-transform: lowercase; }
.hd-oddhour .strip-row a { text-decoration: none; border-bottom: 1px solid currentColor; }
@property --odd-b1 { syntax: '<color>'; inherits: false; initial-value: #ffd9c2; }
@property --odd-b2 { syntax: '<color>'; inherits: false; initial-value: #ff2e88; }
.hd-oddhour .ball {
  position: fixed; right: 44px; bottom: 24px; z-index: 20;
  width: 132px; height: 132px; border-radius: 50%;
  background: radial-gradient(circle at 50% 50%, var(--odd-b1) 0%, var(--odd-b2) 80%);
  animation: hd-oddhour-ballCol 12s linear infinite;
  display: grid; place-items: center; color: var(--ink);
  font-family: var(--pixel); font-size: 21px; text-transform: lowercase;
  box-shadow: 0 18px 30px rgba(0, 0, 0, .3);
  transform-origin: 50% 100%; will-change: transform; opacity: 0;
  -webkit-tap-highlight-color: transparent;
}
.hd-oddhour .ball span { pointer-events: none; }
.hd-oddhour .ball:focus-visible { outline: 2px solid var(--paper); outline-offset: 4px; }
@keyframes hd-oddhour-ballCol {
  0% { --odd-b1: #ffd9c2; --odd-b2: #ff2e88; }
  25% { --odd-b1: #ff2e88; --odd-b2: #ffd9c2; }
  50% { --odd-b1: #5c0640; --odd-b2: #ffd9c2; }
  75% { --odd-b1: #5c0640; --odd-b2: #ff2e88; }
  100% { --odd-b1: #ffd9c2; --odd-b2: #ff2e88; }
}
.hd-oddhour.odd-away .ball, .hd-oddhour.odd-away .card { visibility: hidden; pointer-events: none; }
.hd-oddhour .card {
  position: fixed; z-index: 30; right: 32px; bottom: 32px; width: min(380px, calc(100vw - 32px));
  background: var(--peach); color: var(--ink); border-radius: 28px; padding: 30px 28px 26px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, .45); transform-origin: 85% 100%;
}
.hd-oddhour .card[hidden] { display: none; }
.hd-oddhour .card h3 { font-family: var(--serif); font-weight: 400; font-size: 34px; line-height: 1; letter-spacing: -.02em; margin-bottom: 16px; }
.hd-oddhour .card h3 em { font-weight: 300; color: #c4005c; font-variation-settings: 'WONK' 1; }
.hd-oddhour .card p { font-size: 15px; line-height: 1.5; }
.hd-oddhour .card-mail { display: inline-block; margin: 20px 0 14px; font-family: var(--pixel); font-size: 16px; text-decoration: none; border-bottom: 2px solid var(--magenta); }
.hd-oddhour .card-mail:hover { color: #c4005c; }
.hd-oddhour .card-small { font-size: 13px !important; opacity: .7; }
.hd-oddhour .card-x { position: absolute; top: 18px; right: 22px; font-family: var(--pixel); font-size: 12px; text-transform: lowercase; border-bottom: 1px solid currentColor; }
@media (max-width: 760px) {
.hd-oddhour .top { padding: 18px 20px; }
.hd-oddhour .nav {
    position: fixed; inset: 0; z-index: -1; flex-direction: column; justify-content: center; gap: 26px; padding: 0 24px;
    background: rgba(7, 3, 7, .96); visibility: hidden; opacity: 0; transition: opacity .25s, visibility 0s .25s;
  }
.hd-oddhour .nav a { font-size: 30px; }
.hd-oddhour .top.open .nav { visibility: visible; opacity: 1; transition: opacity .25s; }
.hd-oddhour .menu-btn { display: block; position: relative; z-index: 2; }
.hd-oddhour .intro { top: auto; bottom: 25vh; bottom: 25svh; max-width: 260px; font-size: 14px; left: 20px; }
.hd-oddhour .move-hint { top: 76px; right: auto; left: 20px; text-align: left; font-size: 11px; }
.hd-oddhour .marquee { bottom: 4vh; }
.hd-oddhour .ball { width: 86px; height: 86px; font-size: 15px; right: 18px; bottom: 18px; }
.hd-oddhour .card { right: 16px; bottom: 16px; }
.hd-oddhour.menu-open .ball { visibility: hidden; }
.hd-oddhour .intro p { color: var(--paper); text-shadow: 0 1px 3px rgba(7, 3, 7, .9), 0 0 18px rgba(7, 3, 7, .8); }
.hd-oddhour .wall-in { grid-template-columns: 1fr; }
.hd-oddhour .lit { grid-column: 1; grid-row: auto; max-width: 420px; margin-top: 56px; }
.hd-oddhour .sign { display: flex; flex-wrap: wrap; align-items: center; column-gap: 6px; }
.hd-oddhour .sign-d { flex-basis: 100%; }
.hd-oddhour .cord { width: 40px; }
.hd-oddhour .sign-d { grid-column: 1 / -1; padding: 6px 0 0; }
.hd-oddhour .poster { font-size: 3vw; }
.hd-oddhour .strip-row { flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
.hd-oddhour .ball { animation: none; }
}
.hd-oddhour .intro-link .ln { padding-bottom: 5px; margin-bottom: -5px; }
`

/* static markup — the effect below brings it to life */
const MARKUP = String.raw`
  <div class="ld" id="ld" aria-hidden="true"></div>
  <header class="top" id="top">
    <a class="logo" id="logo" href="#" aria-label="InfluZWorld, replay intro">
      <svg class="logo-o" viewBox="0 0 8 9" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h4v1H2zM1 1h2v1H1zM5 1h2v1H5zM0 2h2v5H0zM6 2h2v5H6zM1 7h2v1H1zM5 7h2v1H5zM2 8h4v1H2z" fill="currentColor"/></svg><span class="logo-w">InfluZWorld</span>
    </a>
    <nav class="nav" id="nav">
      <a href="#work" data-text="talent">talent</a>
      <a href="#services" data-text="services">services</a>
      <a href="#studio" data-text="escrow">escrow</a>
      <a href="#contact" data-text="contact">contact</a>
    </nav>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="nav">menu</button>
  </header>
  <main>
    <section class="hero" id="hero">
      <canvas class="rays" id="rays" aria-hidden="true"></canvas>
      <canvas class="mark-white" id="markCanvas" aria-hidden="true"></canvas>
      <h1 class="sr">InfluZWorld — creative freelancer marketplace</h1>
      <div class="intro" id="intro">
        <p><span class="ln"><span class="ln-i">A creative freelancer marketplace</span></span><span class="ln"><span class="ln-i">for video editors, creators and</span></span><span class="ln"><span class="ln-i">brands. 48-hour delivery SLA,</span></span><span class="ln"><span class="ln-i">escrow-backed payouts, and zero</span></span><span class="ln"><span class="ln-i">missed deadlines from day one.</span></span></p>
        <a class="intro-link" href="#work"><span class="ln"><span class="ln-i"><u>Explore the marketplace</u></span></span></a>
      </div>
      <p class="move-hint" id="hint"><span class="ln"><span class="ln-i">48-hour video edit SLA · Escrow live</span></span></p>
      <div class="marquee" id="marquee" aria-label="48-hour edits, creators and escrow payouts.">
        <svg class="mq-svg" id="mqSvg" aria-hidden="true">
          <defs><path id="oddhour-mqPath" d=""/></defs>
          <text class="mq-text"><textPath id="mqText" href="#oddhour-mqPath"></textPath></text>
        </svg>
      </div>
      <div class="hero-fade"></div>
    </section>
    <section class="wall" id="work">
      <div class="wall-in">
        <p class="wall-tag">what we do</p>
        <h2 class="wall-h">A marketplace built for video editors, creators and brands who need <em>48-hour delivery.</em></h2>
        <div class="signs" id="studio">
          <ul class="sign-list" id="services">
            <li class="sign" data-i="0">
              <span class="neon" data-text="Video editors">Video editors</span>
              <button class="cord" aria-pressed="false" aria-label="Video editors"><span class="cord-line"></span><span class="cord-pull"></span></button>
              <span class="sign-d">48-hour managed delivery SLA</span>
            </li>
            <li class="sign" data-i="1">
              <span class="neon" data-text="Creators">Creators</span>
              <button class="cord" aria-pressed="false" aria-label="Creators"><span class="cord-line"></span><span class="cord-pull"></span></button>
              <span class="sign-d">Vetted talent for brand campaigns</span>
            </li>
            <li class="sign" data-i="2">
              <span class="neon" data-text="Escrow payouts">Escrow payouts</span>
              <button class="cord" aria-pressed="false" aria-label="Escrow payouts"><span class="cord-line"></span><span class="cord-pull"></span></button>
              <span class="sign-d">60 / 20 / 20 milestone protection</span>
            </li>
          </ul>
        </div>
        <figure class="lit" id="lit" aria-live="polite">
          <div class="lit-frame">
            <img crossorigin="anonymous" class="lit-img" data-i="0" src="https://cdn.header.design/assets/oddhour/work-kiln.jpg" alt="Managed video editing showcase for the 48-hour delivery SLA" loading="lazy">
            <div class="lit-img lit-poster-wrap" data-i="1">
              <img crossorigin="anonymous" src="https://cdn.header.design/assets/oddhour/work-nightbus.jpg" alt="InfluZWorld creator campaign poster showcase" loading="lazy">
              <p class="poster"><span>Final cut<br>in 48h.</span><em>Escrow locked.</em><small>InfluZWorld SLA</small></p>
            </div>
            <img crossorigin="anonymous" class="lit-img" data-i="2" src="https://cdn.header.design/assets/oddhour/work-gelato.jpg" alt="Escrow-protected payout showcase on InfluZWorld" loading="lazy">
            <span class="lit-spill"></span>
          </div>
          <figcaption>
            <span class="lit-client" id="litClient">48-Hour Edit SLA</span>
            <span class="lit-what" id="litWhat">Managed video editing, milestone QA</span>
          </figcaption>
        </figure>
      </div>
      <div class="strip" id="contact">
        <a class="strip-mail" href="mailto:hello@influzworld.com">hello@influzworld.com</a>
        <p class="strip-row"><span>InfluZWorld · Creative Freelancer Marketplace</span><a href="/auth">Start a brief</a><span>Escrow payouts protected</span></p>
      </div>
    </section>
  </main>
  <button class="ball" id="ball" aria-haspopup="dialog" aria-controls="card"><span>join</span></button>
  <div class="card" id="card" role="dialog" aria-modal="false" aria-labelledby="cardH" hidden>
    <button class="card-x" id="cardX" aria-label="Close">close</button>
    <h3 id="cardH">Got a brief<br><em>worth shipping?</em></h3>
    <p>Upload raw footage or post a campaign. Vetted video editors deliver in 48 hours with escrow-protected payouts.</p>
    <a class="card-mail" href="mailto:hello@influzworld.com?subject=New%20campaign%20brief">hello@influzworld.com</a>
    <p class="card-small">Ready to start? <a href="/auth">Create an account</a></p>
  </div>
`

export default function CreativeAgencyHeaderOddhour() {
  // bumping the key remounts the hero, which replays its intro
  const [run, setRun] = useState(0)
  return <Scene key={run} onReplay={() => setRun((n) => n + 1)} />
}

function Scene({ onReplay }) {
  const ref = useRef(null)
  useEffect(() => {
    FONTS.forEach((href) => {
      if (document.querySelector(`link[href="${href}"]`)) return
      const l = document.createElement('link')
      l.rel = 'stylesheet'; l.href = href
      document.head.appendChild(l)
    })
    return runHero(ref.current, onReplay)
  }, [])
  return (
    <>
      <style>{CSS}</style>
      <div ref={ref} className="hd-oddhour" dangerouslySetInnerHTML={{ __html: MARKUP }} />
    </>
  )
}

/* =====================================================================
   The hero's original scripts, run against this component only. `document`
   and `window` below are thin wrappers: queries stay inside the hero, the
   old <html>/<body> is this component's root, and every listener, timer and
   animation frame is released when the component unmounts.
   ===================================================================== */
function runHero(rootEl, onReplay) {
  let alive = true
  const cleanups = [], timers = new Set()
  const G = globalThis, D = G.document
  const __replay = () => { G.scrollTo(0, 0); onReplay() }
  const addEventListener = (t, f, o) => { G.addEventListener(t, f, o); cleanups.push(() => G.removeEventListener(t, f, o)) }
  const removeEventListener = (t, f, o) => G.removeEventListener(t, f, o)
  const requestAnimationFrame = (f) => (alive ? G.requestAnimationFrame(f) : 0)
  const cancelAnimationFrame = (id) => G.cancelAnimationFrame(id)
  const setTimeout = (f, ms, ...a) => { const id = G.setTimeout(() => { timers.delete(id); if (alive) f(...a) }, ms); timers.add(id); return id }
  const setInterval = (f, ms, ...a) => { const id = G.setInterval(() => { if (alive) f(...a) }, ms); timers.add(id); return id }
  const clearTimeout = (id) => { timers.delete(id); G.clearTimeout(id) }
  const clearInterval = (id) => { timers.delete(id); G.clearInterval(id) }
  const isRootSel = (s) => /^\s*(html|body|:root)\s*$/.test(s)
  const document = new Proxy(D, {
    get(t, k) {
      switch (k) {
        case 'documentElement': case 'body': return rootEl
        case 'querySelector': return (s) => (isRootSel(s) ? rootEl : rootEl.querySelector(s))
        case 'querySelectorAll': return (s) => rootEl.querySelectorAll(s)
        case 'getElementById': return (id) => rootEl.querySelector('#' + CSS_ESCAPE(id))
        case 'getElementsByClassName': return (c) => rootEl.getElementsByClassName(c)
        case 'getElementsByTagName': return (n) => rootEl.getElementsByTagName(n)
        case 'addEventListener': return (ty, f, o) => { t.addEventListener(ty, f, o); cleanups.push(() => t.removeEventListener(ty, f, o)) }
        case 'createElement': return (tag, o) => { const el = t.createElement(tag, o); if (String(tag).toLowerCase() === 'img') el.crossOrigin = 'anonymous'; return el }
      }
      const v = Reflect.get(t, k)
      return typeof v === 'function' ? v.bind(t) : v
    },
  })
  const LIBS = { gsap }
  const window = new Proxy(G, {
    get(t, k) {
      if (k in LIBS) return LIBS[k]
      switch (k) {
        case 'document': return document
        case 'addEventListener': return addEventListener
        case 'removeEventListener': return removeEventListener
        case 'requestAnimationFrame': return requestAnimationFrame
        case 'setTimeout': return setTimeout
        case 'setInterval': return setInterval
        case 'clearTimeout': return clearTimeout
        case 'clearInterval': return clearInterval
      }
      const v = Reflect.get(t, k)
      return typeof v === 'function' && /^[a-z]/.test(String(k)) ? v.bind(t) : v
    },
    set(t, k, v) { return Reflect.set(t, k, v) },
  })
  const self = window
  // CDN images are CORS-enabled: ask for it so canvases/WebGL can read them
  const Image = function (w, h) { const i = new G.Image(w, h); i.crossOrigin = 'anonymous'; return i }
  const CSS_ESCAPE = (s) => (G.CSS && G.CSS.escape ? G.CSS.escape(s) : s);
  ;

  /* classic (non-module) scripts share this scope, like globals on a page */
  /* Oddhour — light rays cast by the mark (WebGL2).
   *
   * Same idea as the reference's vfx-js shader, written from scratch:
   *   for every pixel, walk 50 steps from the pixel to the light (the pointer), jittering each step a little,
   *   and count how many steps land inside the mark. That share (acc) is how much of the mark sits between the
   *   pixel and the light, so the mark throws long coloured "shadow rays" away from the pointer.
   *   colour = palette(fract(acc · 2)) through four stops: ink → magenta → peach → plum; inside the mark = ink.
   *   The fract makes the strongest rays wrap back to ink, which gives the banded look.
   * The canvas renders at 1 / BLOCK of CSS size and is scaled up with image-rendering: pixelated, so the rays come
   * out in small square blocks (the retro grain), and 50 steps per pixel stays cheap. The crisp mark is drawn on top
   * by app.js. Returns null without WebGL2; app.js then shows the white mark on a CSS bloom. */
  (function () {
    const FRAG = `#version 300 es
  precision highp float;
  uniform vec2 u_res;        // canvas px
  uniform vec2 u_light;      // canvas px, y up
  uniform sampler2D u_mask;  // the mark, white on black, same framing as the canvas
  uniform float u_on;        // light switch 0..1 (flicker in the intro)
  uniform float u_time;
  uniform vec3 u_c0, u_c1, u_c2, u_c3;
  out vec4 o;

  #define SAMPLES 50.0
  #define SPREAD 0.05

  float hash(vec3 p) { return fract(sin(dot(p, vec3(489., 589., 58.))) * 492.) * 2. - 1.; }
  vec2 hash2(vec3 p) { return vec2(hash(p), hash(p + 1.)); }
  float readMask(vec2 uv) { if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.; return texture(u_mask, uv).r; }

  vec3 palette(float t) {
    t = fract(t);
    vec3 c = mix(u_c0, u_c1, smoothstep(0., .33, t));
    c = mix(c, u_c2, smoothstep(.33, .66, t));
    return mix(c, u_c3, smoothstep(.66, 1., t));
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res;
    if (texture(u_mask, uv).r > .001) { o = vec4(u_c0, 1.); return; }
    float asp = u_res.x / u_res.y;
    vec2 p = uv * 2. - 1.; p.x *= asp;
    vec2 m = u_light / u_res * 2. - 1.; m.x *= asp;
    vec2 d = (m - p) / SAMPLES, rp = p;
    float acc = 0., seed = floor(u_time * 12.) * .37;   // jitter re-rolls 12×/s: a live, filmic grain
    for (float i = 0.; i < SAMPLES; i++) {
      rp += d;
      rp += hash2(vec3(rp + seed, i)) * SPREAD / SAMPLES;
      vec2 q = rp; q.x /= asp;
      acc += readMask(q * .5 + .5) / SAMPLES;
    }
    vec3 c = acc > .001 ? palette(acc * 2.) : u_c0;
    o = vec4(mix(u_c0, c, u_on), 1.);
  }`;
    const VERT = `#version 300 es
  in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
    const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

    function create(canvas, opts) {
      const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
      if (!gl) return null;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
      const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return null;
      const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = {}; ['u_res', 'u_light', 'u_mask', 'u_on', 'u_time', 'u_c0', 'u_c1', 'u_c2', 'u_c3'].forEach((n) => U[n] = gl.getUniformLocation(prog, n));
      opts.colors.map(hex).forEach((c, i) => gl.uniform3fv(U['u_c' + i], c));

      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.u_mask, 0);

      let block = opts.block, w = 1, h = 1, cssW = 1, cssH = 1, slow = 0;
      function resize() {
        const r = canvas.getBoundingClientRect();
        cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
        w = Math.max(1, Math.round(cssW / block)); h = Math.max(1, Math.round(cssH / block));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.uniform2f(U.u_res, w, h);
      }
      resize();
      return {
        resize,
        // the mark canvas (any size, same framing as the hero) → texture; flipped so uv matches gl_FragCoord
        setMask(src) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        },
        // light in hero CSS px (y down)
        draw(time, lx, ly, on, dtMs) {
          // a run of slow frames makes the blocks a bit bigger (fewer pixels)
          if (dtMs > 26) { if (++slow > 40 && block < 5) { block += .75; slow = 0; resize(); } } else slow = Math.max(0, slow - 1);
          gl.uniform1f(U.u_time, time); gl.uniform1f(U.u_on, on);
          gl.uniform2f(U.u_light, lx / cssW * w, (1 - ly / cssH) * h);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
      };
    }
    window.OddRays = { create };
  })();

  /* Oddhour — hero.
   *   Mark: "Oh." = an 8×9 pixel O + a Fraunces italic h + a full stop. It is drawn on canvases only:
   *     - #markCanvas (DOM, crisp, device px): white in the intro, then ink once the light is on (white without WebGL);
   *     - an offscreen mask (CSS px) that the ray shader samples (rays.js).
   *   Intro (logo click replays): O pixels pop in 0.15–1.0 s, the h writes in 0.7–1.3 s, the dot lands at 1.3 s;
   *     1.45 s the light flickers on like a tube (0 → .9 → .1 → .7 → 0 → 1) while the mark turns from white to ink;
   *     1.9 s nav glitches in, intro lines rise, the marquee rises, the ball drops in.
   *   Light: follows the pointer (eased, k 4/s); after 2.5 s without a pointer it drifts on a slow lissajous around the
   *     mark so the rays keep sweeping. Touch drags the light.
   *   Ball: the reference's physics (g 2500, bounce 1650 px/s, squash .26 over 120 ms, origin bottom). After 20 s it
   *     loses height and comes to rest; hovering a resting ball kicks it again. Click opens the project card.
   *   Marquee: text on an SVG wave path (2 waves per screen, swing 60 px at 1440), drifts left at 2 px/frame like the
   *     reference; hovering slows it to a crawl, fast scrolling makes the wave swing harder. */
  (() => {
    const { gsap } = window;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    function bezier(x1, y1, x2, y2) {
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t, dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
      return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= (sx(t) - x) / d; } return sy(clamp(t, 0, 1)); };
    }
    const REVEAL = bezier(.18, .66, .18, 1);

    const RAYS = { colors: ['#131A24', '#7973D3', '#F2C8F7', '#577F9C'], block: 2.5 };
    const INK = [7, 3, 7], WHITE = [246, 238, 230];
    const O_BITS = ['..XXXX..', '.XX..XX.', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', '.XX..XX.', '..XXXX..'];
    const O_COLS = O_BITS[0].length;

    const hero = $('#hero'), raysCv = $('#rays'), markCv = $('#markCanvas'), ld = $('#ld');
    const top = $('#top'), logo = $('#logo'), navLinks = $$('#nav a'), menuBtn = $('#menuBtn');
    const introLines = $$('#intro .ln-i'), hintLines = $$('#hint .ln-i'), marquee = $('#marquee');
    const ball = $('#ball'), card = $('#card'), cardX = $('#cardX');
    const phone = () => innerWidth <= 760;

    /* ---------- mark geometry (hero CSS px) ---------- */
    const SERIF = (px) => `italic 400 ${px}px Fraunces`;
    const G = { W: 0, H: 0, cx: 0, cy: 0, cell: 0, ox: 0, oy: 0, hx: 0, base: 0, font: 0, dotx: 0, w: 0 };
    const meas = document.createElement('canvas').getContext('2d');
    function layout() {
      const r = hero.getBoundingClientRect();
      G.W = r.width; G.H = r.height;
      const mh = phone() ? Math.min(G.W * .34, G.H * .2) : Math.min(G.W * .2, G.H * .34);  // O height
      G.cell = mh / 9;
      meas.font = SERIF(100);
      const hm = meas.measureText('h'), dm = meas.measureText('.');
      G.font = 100 * mh / hm.actualBoundingBoxAscent;                                       // h ascender = O height
      const k = G.font / 100;
      const hW = hm.actualBoundingBoxRight * k, hL = hm.actualBoundingBoxLeft * k, dW = dm.width * k;
      const gap = G.cell * .55;
      G.w = O_COLS * G.cell + gap + hL + hW + G.cell * .25 + dW;
      G.cx = G.W / 2; G.cy = G.H * (phone() ? .37 : .47);
      G.ox = G.cx - G.w / 2; G.oy = G.cy - mh / 2; G.base = G.oy + mh;
      G.hx = G.ox + O_COLS * G.cell + gap + hL;
      G.dotx = G.hx + hW + G.cell * .25;
    }
    // order the O pixels pop in: shuffled once, stable across replays
    const cells = [];
    O_BITS.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') cells.push([x, y]); }));
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.abs(Math.sin(i * 91.7)) * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }

    // M = intro progress: o 0..1 pixels, h 0..1 write-in, dot 0/1, col 0 white → 1 ink
    const M = { o: 1, h: 1, dot: 1, col: 1 };
    function drawMark(ctx, s, color, m) {
      ctx.save(); ctx.scale(s, s); ctx.fillStyle = color;
      const n = Math.round(cells.length * m.o), c = G.cell;
      // all pixels in one path, filled once, so their shared edges leave no seams
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const [x, y] = cells[i]; ctx.rect(G.ox + x * c - .2, G.oy + y * c - .2, c + .4, c + .4); }
      ctx.fill();
      ctx.font = SERIF(G.font); ctx.textBaseline = 'alphabetic';
      if (m.h > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(G.hx - G.font * .4, G.oy - G.font * .3, (G.dotx - G.hx + G.font * .4) * m.h, G.font * 1.6); ctx.clip();
        ctx.fillText('h', G.hx, G.base);
        ctx.restore();
      }
      if (m.dot > 0) ctx.fillText('.', G.dotx, G.base);
      ctx.restore();
    }
    const maskCv = document.createElement('canvas'), maskCtx = maskCv.getContext('2d');
    const markCtx = markCv.getContext('2d');
    function paintMask() {
      maskCv.width = Math.round(G.W); maskCv.height = Math.round(G.H);
      maskCtx.fillStyle = '#000'; maskCtx.fillRect(0, 0, maskCv.width, maskCv.height);
      drawMark(maskCtx, 1, '#fff', { o: 1, h: 1, dot: 1 });
      rays && rays.setMask(maskCv);
    }
    function paintMarkDom() {
      const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(G.W * dpr), h = Math.round(G.H * dpr);
      if (markCv.width !== w || markCv.height !== h) { markCv.width = w; markCv.height = h; }
      markCtx.clearRect(0, 0, w, h);
      const t = rays ? M.col : 0;
      const c = WHITE.map((v, i) => Math.round(lerp(v, INK[i], t)));
      // rim light: a peach copy nudged toward the light, under the ink mark, so the edge facing the light glows
      if (t > 0 && L.on > 0) {
        const dx = L.x - G.cx, dy = L.y - G.cy, d = Math.hypot(dx, dy) || 1, off = clamp(G.cell * .16, 1.5, 3.5);
        markCtx.save(); markCtx.translate(dx / d * off * dpr, dy / d * off * dpr);
        drawMark(markCtx, dpr, `rgba(255, 217, 194, ${(.55 * t * L.on).toFixed(3)})`, M);
        markCtx.restore();
      }
      drawMark(markCtx, dpr, `rgb(${c})`, M);
    }

    /* ---------- rays ---------- */
    const rays = window.OddRays && window.OddRays.create(raysCv, RAYS);
    if (!rays) hero.classList.add('no-gl');
    const L = { x: 0, y: 0, tx: 0, ty: 0, on: 0, lastMove: -1e9, pointer: false };
    let visible = true;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);

    function idleTarget(t) {
      return { x: G.cx + Math.cos(t * .33 + 2.4) * G.W * .36, y: G.cy + Math.sin(t * .51 + 1.1) * G.H * .3 };
    }
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      L.tx = e.clientX - r.left; L.ty = e.clientY - r.top; L.lastMove = performance.now(); L.pointer = true;
    });
    hero.addEventListener('pointerdown', (e) => {
      const r = hero.getBoundingClientRect();
      L.tx = e.clientX - r.left; L.ty = e.clientY - r.top; L.lastMove = performance.now(); L.pointer = true;
    });

    /* ---------- marquee ---------- */
    const mqSvg = $('#mqSvg'), mqPath = $('#oddhour-mqPath'), mqText = $('#mqText');
    const ITEM = ['48-hour edits, creators & ', ['it', 'escrow payouts'], ['dot', '.'], '  '];
    const MQ = { fs: 0, amp: 0, r: 0, base: 0, itemW: 1, x: 0, speed: 1, swing: 0, hover: false };
    function buildMarquee() {
      MQ.fs = phone() ? clamp(G.W * .115, 36, 56) : clamp(G.W * .052, 46, 104);
      MQ.amp = phone() ? 22 : clamp(60 * G.W / 1440, 34, 90);
      MQ.r = G.W / 2;                                         // two waves across the screen
      mqSvg.style.height = `${MQ.fs * 1.35 + MQ.amp * 1.6}px`;
      MQ.base = MQ.fs * 1.02;
      // one item, measured, then repeated enough to cover the path
      mqText.textContent = '';
      const add = () => ITEM.forEach((p) => {
        const ts = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        if (Array.isArray(p)) { ts.setAttribute('class', p[0]); ts.textContent = p[1]; } else ts.textContent = p;
        mqText.appendChild(ts);
      });
      $('.mq-text', mqSvg).style.fontSize = `${MQ.fs}px`;
      add();
      pathD(0);
      MQ.itemW = Math.max(50, mqText.getComputedTextLength());
      const pathLen = mqPath.getTotalLength();
      const reps = Math.ceil(pathLen / MQ.itemW) + 1;
      for (let i = 1; i < reps; i++) add();
    }
    // the reference's wave: points every r, alternating base / base + amp, joined by S curves (control .333 r)
    function pathD(extra) {
      const r = MQ.r, o = r * .333, a = -r, amp = MQ.amp * (1 + extra), n = Math.ceil((G.W + 2 * r) / r) + 2;
      let d = `M${a},${MQ.base}`;
      for (let i = 0; i < n; i++) { const x = a + i * r, y = MQ.base + (i % 2 ? amp : 0); d += i === 0 ? ` L${x},${y}` : ` S${x - o},${y} ${x},${y}`; }
      mqPath.setAttribute('d', d);
    }
    marquee.addEventListener('pointerenter', () => { MQ.hover = true; });
    marquee.addEventListener('pointerleave', () => { MQ.hover = false; });
    let lastScroll = scrollY, scrollV = 0, markDirty = true;

    /* ---------- ball ---------- */
    const B = { y: 0, vy: 0, squash: 0, contact: 1e9, on: false, settle: false, rest: false, t0: 0 };
    const BG = () => phone() ? 1700 : 2500, BV = () => Math.sqrt(2 * BG() * Math.min(544, innerHeight * (phone() ? .32 : .5)));  // ref: 1650 px/s ≈ 544 px
    function ballDrop() {
      B.on = true; B.settle = false; B.rest = false; B.y = Math.min(innerHeight * .7, 620); B.vy = 0; B.t0 = performance.now();
      gsap.to(ball, { opacity: 1, duration: .3 });
    }
    function ballTick(dt, now) {
      if (!B.on) return;
      if (reduced) { ball.style.transform = 'none'; return; }
      if (!B.settle && now - B.t0 > 20000) B.settle = true;
      if (!B.rest) {
        B.vy -= BG() * dt; B.y += B.vy * dt;
        if (B.y < 0) {
          B.y = 0; B.contact = 0;
          if (B.settle) { B.vy = Math.abs(B.vy) * .5; if (B.vy < 120) { B.vy = 0; B.rest = true; } }
          else B.vy = BV();
          B.squash = Math.min(.26, .26 * (B.settle ? B.vy / 900 + .2 : 1));
        }
      }
      B.contact += dt * 1000;
      const k = Math.min(1, B.contact / 120), sq = B.squash * (1 - (1 - (1 - k) * (1 - k)));
      ball.style.transform = `translate3d(0, ${(-B.y).toFixed(1)}px, 0) scale(${(1 + sq).toFixed(3)}, ${(1 - sq).toFixed(3)})`;
    }
    ball.addEventListener('pointerenter', () => { if (B.rest && !reduced) { B.rest = false; B.vy = 1100; B.contact = 1e9; } });

    /* ---------- project card ---------- */
    let cardOpen = false;
    function openCard() {
      if (cardOpen) return; cardOpen = true;
      card.hidden = false; ball.setAttribute('aria-expanded', 'true');
      gsap.killTweensOf([card, ball]);
      gsap.to(ball, { scale: 0, opacity: 0, duration: reduced ? .01 : .25, ease: 'power2.in' });
      gsap.fromTo(card, { scale: .3, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: reduced ? .01 : .55, ease: 'back.out(1.5)' });
      setTimeout(() => $('.card-mail', card).focus({ preventScroll: true }), 60);
    }
    function closeCard() {
      if (!cardOpen) return; cardOpen = false;
      ball.setAttribute('aria-expanded', 'false');
      gsap.killTweensOf([card, ball]);
      gsap.to(card, { scale: .3, opacity: 0, y: 30, duration: reduced ? .01 : .3, ease: 'power2.in', onComplete: () => { card.hidden = true; } });
      gsap.fromTo(ball, { scale: 0 }, { scale: 1, opacity: 1, duration: reduced ? .01 : .5, ease: 'back.out(2)', delay: .15, clearProps: 'scale' });
      ballDrop();
    }
    ball.addEventListener('click', openCard);
    cardX.addEventListener('click', closeCard);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCard(); top.classList.remove('open'); document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('pointerdown', (e) => { if (cardOpen && !card.contains(e.target) && e.target !== ball) closeCard(); });

    /* ---------- phone menu ---------- */
    function glitchNav(delay = 0) {
      navLinks.forEach((a, i) => setTimeout(() => { a.classList.remove('glitch'); void a.offsetWidth; a.classList.add('glitch'); }, delay + i * 80));
    }
    menuBtn.addEventListener('click', () => {
      const open = top.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'close' : 'menu';
      document.body.classList.toggle('menu-open', open);
      if (open) glitchNav(60);
    });
    navLinks.forEach((a) => a.addEventListener('click', () => { top.classList.remove('open'); document.body.classList.remove('menu-open'); menuBtn.textContent = 'menu'; menuBtn.setAttribute('aria-expanded', 'false'); }));

    /* ---------- intro ---------- */
    let phase = 'loading', introTl = null;
    const uiBits = () => [logo, ...navLinks, menuBtn];
    function hideAll() {
      gsap.set(uiBits(), { autoAlpha: 0 });
      gsap.set([...introLines, ...hintLines], { yPercent: 110 });
      gsap.set(marquee, { autoAlpha: 0, y: 40 });
      gsap.set(raysCv, { opacity: 0 });
      gsap.set(ball, { opacity: 0 }); B.on = false;
      Object.assign(M, { o: 0, h: 0, dot: 0, col: 0 }); L.on = 0;
      // the light starts low-left of the mark, so the first rays fan up and right
      L.x = L.tx = G.cx - G.W * .3; L.y = L.ty = G.cy + G.H * .28; L.lastMove = -1e9;
    }
    function intro() {
      phase = 'loading';
      introTl && introTl.kill();
      hideAll();
      if (reduced) {
        Object.assign(M, { o: 1, h: 1, dot: 1, col: 1 }); L.on = 1;
        gsap.set(raysCv, { opacity: 1 }); gsap.set(uiBits(), { autoAlpha: 1 });
        gsap.set([...introLines, ...hintLines], { yPercent: 0 }); gsap.set(marquee, { autoAlpha: 1, y: 0 });
        gsap.set(ball, { opacity: 1 }); B.on = true; B.rest = true;
        phase = 'done'; return;
      }
      const tl = introTl = gsap.timeline({ onComplete: () => { phase = 'done'; } });
      tl.to(M, { o: 1, duration: .85, ease: 'none' }, .15)
        .to(M, { h: 1, duration: .6, ease: 'power2.inOut' }, .7)
        .set(M, { dot: 1 }, 1.3)
        // the light switches on like a tube
        .set(raysCv, { opacity: 1 }, 1.45)
        .to(L, { on: .9, duration: .05 }, 1.45).to(L, { on: .1, duration: .07 })
        .to(L, { on: .7, duration: .05 }).to(L, { on: 0, duration: .12 })
        .to(L, { on: 1, duration: .35, ease: 'power2.out' })
        .to(M, { col: 1, duration: .7, ease: 'power2.inOut' }, 1.5)
        .set(uiBits(), { autoAlpha: 1 }, 1.9)
        .add(() => glitchNav(0), 1.9)
        .to(introLines, { yPercent: 0, duration: 1.1, ease: REVEAL, stagger: .06 }, 1.95)
        .to(hintLines, { yPercent: 0, duration: 1.1, ease: REVEAL }, 2.1)
        .to(marquee, { autoAlpha: 1, y: 0, duration: 1.3, ease: REVEAL }, 2.05)
        .add(ballDrop, 2.3);
    }
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      if (phase === 'replay') return;
      phase = 'replay';
      // back to the top of this page (or of the embedded hero), only if we are past it
      const rootTop = document.body.getBoundingClientRect().top + scrollY;
      if (scrollY > rootTop + 1) scrollTo({ top: rootTop, behavior: reduced ? 'auto' : 'smooth' });
      closeCard();
      gsap.to(ld, { opacity: 1, duration: .35, ease: 'power2.in', onComplete: () => {
        intro(); gsap.to(ld, { opacity: 0, duration: .3, delay: .05 });
      } });
    });

    /* ---------- resize ---------- */
    function resize() {
      layout();
      rays && rays.resize();
      paintMask();
      buildMarquee();
      markDirty = true;
    }
    let rT = 0, started = false;
    addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(resize, 120); });
    // the hero can change size without a window resize (embedded in a page or a preview frame)
    if (window.ResizeObserver) new ResizeObserver(() => {
      if (!started) return;
      const r = hero.getBoundingClientRect();
      if (Math.abs(r.width - G.W) > .5 || Math.abs(r.height - G.H) > .5) { clearTimeout(rT); rT = setTimeout(resize, 120); }
    }).observe(hero);
    // the ball and card are fixed: only show them while this page (or the embedded hero) is on screen
    new IntersectionObserver((es) => {
      const away = !es[0].isIntersecting;
      document.body.classList.toggle('odd-away', away);
      if (away) closeCard();
    }, { threshold: 0 }).observe(document.body);

    /* ---------- loop ---------- */
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000), dtMs = now - last; last = now;
      const t = now / 1000;
      // light target: pointer, or the idle drift
      if (phase === 'done' || phase === 'loading') {
        const idle = now - L.lastMove > 2500;
        let tx = L.tx, ty = L.ty;
        if (idle && !reduced && phase === 'done') { const it = idleTarget(t); tx = it.x; ty = it.y; }
        else if (idle && phase === 'loading') { tx = L.tx; ty = L.ty; }
        const k = 1 - Math.exp(-dt * (idle ? 1.2 : 4));
        L.x += (tx - L.x) * k; L.y += (ty - L.y) * k;
      }
      if (rays && visible) rays.draw(t, L.x, L.y, L.on, dtMs);
      if (visible && (rays || phase !== 'done' || markDirty)) { paintMarkDom(); markDirty = false; }

      // marquee
      const sv = (scrollY - lastScroll) / Math.max(dt, 1e-3); lastScroll = scrollY;
      scrollV += (sv - scrollV) * (1 - Math.exp(-dt * 6));
      const sp = MQ.hover ? .22 : 1; MQ.speed += (sp - MQ.speed) * (1 - Math.exp(-dt * 3));
      if (!reduced && visible) {
        MQ.x += 2 * 60 * dt * Math.max(.6, G.W / 1440) * MQ.speed * (1 + Math.min(2, Math.abs(scrollV) / 1200));
        mqText.setAttribute('startOffset', String(-(MQ.x % MQ.itemW)));
        const sw = Math.min(.9, Math.abs(scrollV) / 2200);
        MQ.swing += (sw - MQ.swing) * (1 - Math.exp(-dt * 4));
        if (MQ.swing > .002) pathD(MQ.swing);
      }
      ballTick(dt, now);
      requestAnimationFrame(frame);
    }

    /* ---------- start (fonts first: the mark and marquee are measured) ---------- */
    // fonts.load() resolves empty while the Google Fonts stylesheet is still on its way (embedded, the <link> is added
    // late), so keep asking until the faces exist; if they come after the start, re-measure so the mask matches the mark
    const WANT = [SERIF(100), '400 40px Fraunces', '15px Silkscreen'];
    const fontsIn = () => Promise.all(WANT.map((f) => document.fonts.load(f).catch(() => []))).then((r) => r.every((x) => x.length > 0));
    async function waitFonts(ms) {
      const t0 = performance.now();
      while (performance.now() - t0 < ms) { if (await fontsIn()) return true; await new Promise((r) => setTimeout(r, 100)); }
      return false;
    }
    waitFonts(2500).then((ok) => {
      resize();
      started = true;
      intro();
      requestAnimationFrame(frame);
      if (!ok) waitFonts(10000).then((late) => { if (late) resize(); });
    });
  })();

  /* Oddhour — "what we do" wall.
   *   Three neon signs, each on a pull cord (a real button). Pull a cord (drag the pull down past 24 px and let go,
   *   or just click / press Enter) and its sign flickers on like the hero's light (on .05 · off .07 · on .05 · off .12 · on);
   *   any other sign goes out. The photo frame on the right shows that sign's project, flickering in step, with a
   *   magenta spill from the sign. Pulling the lit sign's cord turns it off and the frame goes dark.
   *   Cords swing when the pointer brushes them (elastic) and spring back after a pull.
   *   The first sign switches itself on the first time the wall scrolls into view. */
  (() => {
    const { gsap } = window;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wall = $('#work'), signs = $$('.sign', wall), lit = $('#lit'), imgs = $$('.lit-img', lit);
    const client = $('#litClient'), what = $('#litWhat'), frame = $('.lit-frame', lit);
    const PROJECTS = [
      { client: '48-Hour Edit SLA', what: 'Managed video editing, milestone QA' },
      { client: 'Creator Campaigns', what: 'Vetted creators & brand briefs' },
      { client: 'Escrow Payouts', what: '60 / 20 / 20 protected releases' },
    ];
    const FLICKER = [[1, 50], [0, 70], [1, 50], [0, 120], [1, 0]];   // [on?, ms until the next step]

    // plaster grain
    (() => {
      const c = document.createElement('canvas'); c.width = c.height = 160;
      const x = c.getContext('2d'), d = x.createImageData(160, 160);
      for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 135; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 14; }
      x.putImageData(d, 0, 0);
      wall.style.setProperty('--plaster', `url(${c.toDataURL()})`);
    })();

    let on = -1, run = 0;
    function setSign(i, state) {
      signs[i].classList.toggle('on', !!state);
      signs[i].style.setProperty('--glow', state ? 1 : 0);
      $('.cord', signs[i]).setAttribute('aria-pressed', String(!!state));
    }
    function setLux(v) { frame.style.setProperty('--lux', v); frame.style.setProperty('--spill', v > .5 ? .85 : 0); }
    function light(i) {
      const id = ++run;
      if (on >= 0) setSign(on, 0);
      if (i === on) {                     // pulled the lit one: lights out
        on = -1; lit.classList.add('dark'); setLux(.12); return;
      }
      on = i;
      lit.classList.remove('dark');
      imgs.forEach((im) => im.classList.toggle('show', +im.dataset.i === i));
      client.textContent = PROJECTS[i].client; what.textContent = PROJECTS[i].what;
      if (reduced) { setSign(i, 1); setLux(1); return; }
      let t = 0;
      FLICKER.forEach(([s, ms]) => {
        setTimeout(() => { if (id !== run) return; setSign(i, s); setLux(s ? 1 : .15); }, t);
        t += ms;
      });
    }

    /* ---------- cords ---------- */
    signs.forEach((sign, i) => {
      const cord = $('.cord', sign), pull = $('.cord-pull', cord), line = $('.cord-line', cord);
      const P = { y: 0 };
      const apply = () => {
        pull.style.transform = `translateY(${P.y.toFixed(1)}px)`;
        const L = line.offsetHeight || 1;
        line.style.transformOrigin = '50% 0'; line.style.transform = `scaleY(${((L + P.y) / L).toFixed(3)})`;
      };
      const springBack = () => gsap.to(P, { y: 0, duration: reduced ? .01 : .9, ease: 'elastic.out(1, .32)', onUpdate: apply });
      function tug() {                     // click / key: a quick pull, then the switch, then the spring
        gsap.killTweensOf(P);
        gsap.timeline()
          .to(P, { y: 30, duration: reduced ? .01 : .12, ease: 'power2.out', onUpdate: apply })
          .add(() => { light(i); springBack(); });
      }
      sign.tug = tug;
      let drag = null;
      cord.addEventListener('pointerdown', (e) => {
        gsap.killTweensOf(P);
        drag = { y0: e.clientY, moved: false };
        cord.setPointerCapture(e.pointerId);
      });
      cord.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dy = Math.max(0, e.clientY - drag.y0);
        if (dy > 3) drag.moved = true;
        P.y = 70 * (1 - Math.exp(-dy / 70));             // rubbery: never more than 70 px
        apply();
      });
      const end = () => {
        if (!drag) return;
        const d = drag; drag = null;
        if (!d.moved) { tug(); return; }
        if (P.y > 24) light(i);
        springBack();
      };
      cord.addEventListener('pointerup', end);
      cord.addEventListener('pointercancel', () => { drag = null; springBack(); });
      cord.addEventListener('click', (e) => { if (e.detail === 0) tug(); });   // keyboard only; pointer handled above
      // brushing past a cord sets it swinging
      let lastX = 0;
      sign.addEventListener('pointermove', (e) => { lastX = e.movementX || lastX; });
      cord.addEventListener('pointerenter', (e) => {
        if (reduced || drag || e.pointerType !== 'mouse') return;
        const dir = (e.movementX || lastX) >= 0 ? 1 : -1;
        gsap.fromTo(cord, { rotation: dir * 7 }, { rotation: 0, duration: 1.6, ease: 'elastic.out(1, .2)', overwrite: true });
      });
    });

    /* ---------- scroll-in ---------- */
    const head = [$('.wall-tag', wall), $('.wall-h', wall)];
    if (!reduced) {
      gsap.set(head, { y: 40, opacity: 0 });
      gsap.set(signs, { y: 30, opacity: 0 });
      gsap.set(lit, { y: 50, opacity: 0 });
    }
    setLux(.12); lit.classList.add('dark');
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      if (!reduced) {
        gsap.to(head, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .08 });
        gsap.to(signs, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .1, delay: .2 });
        gsap.to(lit, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', delay: .35 });
      }
      setTimeout(() => { if (on < 0) signs[0].tug(); }, reduced ? 0 : 1100);
    }, { threshold: .3 });
    io.observe($('.signs', wall));
  })();
  ;
  const modules = [

  ]
  modules.forEach((m) => m().catch((e) => console.error('[CreativeAgencyHeaderOddhour] ' + ((e && e.stack) || e))))

  return () => {
    alive = false
    timers.forEach((id) => { G.clearTimeout(id); G.clearInterval(id) })
    cleanups.forEach((f) => f())
    rootEl.querySelectorAll('canvas').forEach((c) => {
      try { (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext() } catch (_) {}
    })
  }
}
