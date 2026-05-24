# TWINMIND ♊

> The hyper-personalized app for Gemini zodiacs. Built around the *real* problems of the dual-minded.

## 🌟 Project Overview

- **Name**: TWINMIND
- **Tagline**: Built for the dual-minded
- **Target Audience**: People born May 21 – June 20 (Gemini zodiac)
- **Goal**: Solve the real, day-to-day struggles that Geminis face — indecision, scattered focus, mood swings, social burnout, and overthinking — through tools designed *specifically* for their dual-natured psychology.

## 🧠 The Deep Research Behind It

Based on research into Gemini psychology, the most common pain points are:

| Problem | How TWINMIND Solves It |
|---|---|
| 🌀 **Indecisiveness** | **Twin Decider** — Lets both inner twins debate, gives a verdict + decision framework |
| 🦋 **Scattered focus** | **Scatter Catcher** — Capture fleeting thoughts, auto-categorize, get instant action plan |
| 🎭 **Surface vs Inner mood mismatch** | **Mood Twin Tracker** — Logs both moods, surfaces the gap, gives an honest reality check |
| 🚀 **Need for stimulation** | **Curiosity Snack** — One weird, brain-feeding fact per day |
| 💀 **Doom-scrolling & anxiety** | **Micro Mission** — One small, completable action per day. Tiny wins, tiny dopamine. |
| 🌙 **Energy swings** | **Twin Energy Split** — Visualizes today's Twin A (social) vs Twin B (deep) balance |
| ⭐ **Need for meaning** | **Daily Gemini Horoscope** — Personalized, no-BS Mercury reading |

## ✨ Completed Features

1. **♊ Daily Twin Vibe Card** — Today's mood/energy archetype with cosmic gradient
2. **⚡ Twin Energy Split** — Visual % split of Twin A (extrovert) vs Twin B (introvert) energy
3. **📊 Live Stats** — Focus score, Social battery, Moon phase
4. **🎯 Daily Micro Mission** — One small, completable task with done-tracking (localStorage)
5. **⚖️ Twin Decider** — Input 2 options, get a debate between Twin A & Twin B + framework + verdict
6. **❤️‍🔥 Mood Twin Tracker** — Dual-slider (surface vs inner mood) with gap analysis & recent log history
7. **💡 Scatter Catcher** — Capture thoughts, auto-categorize (purchase/social/curiosity/project/anxiety/random), each with a specific action prescription
8. **🐙 Curiosity Snack** — Daily brain-food fact
9. **⭐ Gemini Horoscope** — Daily mood, theme, lucky number, lucky color, avoid/embrace
10. **🎨 Cosmic UI** — Animated starfield, drifting gradients, glassmorphism, fully responsive

## 🗺️ Functional Entry URIs

### Pages
- `GET /` — Main app (single-page experience)

### API Endpoints
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/daily` | — | Daily vibe, mission, curiosity, twin energy split, stats |
| GET | `/api/horoscope` | — | Today's Gemini horoscope (mood, theme, lucky #, color, avoid, embrace) |
| POST | `/api/decide` | `{optionA, optionB, context?}` | Twin debate, winner, framework, final nudge |
| POST | `/api/mood` | `{surface, inner, note?}` | Gap analysis & honest insight |
| POST | `/api/capture` | `{idea}` | Auto-categorized idea with action prescription |

## 🛠 Tech Stack

- **Backend**: [Hono](https://hono.dev/) on Cloudflare Workers (edge runtime)
- **Frontend**: JSX SSR via Hono renderer, TailwindCSS (CDN), vanilla JS + Axios
- **Storage**: Client-side `localStorage` (no PII server-side)
- **Build**: Vite + `@hono/vite-build/cloudflare-pages`
- **Deploy**: Cloudflare Pages
- **Fonts**: Space Grotesk + Instrument Serif (Google Fonts)
- **Icons**: Font Awesome 6

## 📦 Data Architecture

- **Server**: 100% stateless. All daily content is deterministically generated from `day-of-year` so every Gemini in the world sees the same horoscope today.
- **Client (localStorage)**:
  - `twinmind_ideas` — Captured scatter thoughts (last 20)
  - `twinmind_moods` — Mood logs (last 10)
  - `twinmind_mission_done` — Today's mission completion stamp
- **No accounts, no tracking, no backend DB** — privacy-first by design.

## 👤 User Guide

1. Open the app. You'll land on today's **Twin Vibe** card.
2. Check your **Twin Energy Split** — are you Twin A (social) or Twin B (deep) leaning today?
3. Read your **Micro Mission** — knock it out and tap "Mark as Done".
4. **Stuck on a decision?** Scroll to Twin Decider, type your two options, hit "Ask The Twins".
5. **Feeling off?** Use Mood Twin Tracker — drag the surface mood slider (what you show people) and inner mood slider (what you actually feel). Log it. Spot patterns.
6. **Random idea pops up?** Drop it into Scatter Catcher. It'll auto-categorize and tell you exactly what to do (or NOT do) about it.
7. Read your daily **Curiosity Snack** and **Horoscope** for that Gemini-brain dopamine hit.

## 🚧 Features Not Yet Implemented

- [ ] Multi-day mood trend chart (visualize twin gap over time)
- [ ] Daily push notifications (web push API)
- [ ] Compatibility scanner (test relationships with other zodiac signs)
- [ ] Twin Journal mode (long-form writing with AI-generated prompts)
- [ ] Audio horoscope (TTS narration)
- [ ] Cloudflare D1 backend for cross-device sync (currently localStorage-only)
- [ ] Social share cards (export daily vibe as image)
- [ ] Gemini birthday countdown
- [ ] Mercury retrograde alerts

## 🔮 Recommended Next Steps

1. **Add D1 storage** for opt-in cross-device sync of mood/ideas
2. **Build PWA manifest** so it can be installed as a phone app
3. **Add Mercury retrograde calendar API** for time-aware horoscopes
4. **Open AI integration** for fully personalized decision reasoning (currently algorithmic)
5. **Growth loop**: Daily share card → users invite their non-Gemini friends to send to their Gemini bestie
6. **Affiliate**: Curated Gemini-vibe products (journals, crystals, etc.)

## 🌐 URLs

- **🚀 Production**: https://twinmind-gemini.pages.dev
- **🚀 Deployment URL**: https://bd5858d8.twinmind-gemini.pages.dev
- **📦 GitHub**: https://github.com/ganihypha/Gemini.app
- **🧪 Sandbox Preview**: https://3000-iyjvtblruft7hkyu3vmmf-5634da27.sandbox.novita.ai

## 📅 Deployment Status

- **Production**: ✅ Live at https://twinmind-gemini.pages.dev
- **Local Sandbox**: ✅ Running on port 3000 via PM2 + Wrangler Pages dev
- **GitHub**: ✅ Pushed to `main` branch
- **Last Updated**: 2026-05-24

---

♊ *You contain multitudes. This app gets it.*
