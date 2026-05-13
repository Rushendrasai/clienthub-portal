# Design Brief — ClientHub Portal

## Direction
Premium bank-grade portal. Light, crisp, trust-first. Inspired by Fidelity / Stripe dashboard.

## Palette
| Token | OKLCH | Role |
|---|---|---|
| primary | 0.55 0.25 274 | Indigo CTA / branding |
| accent | 0.58 0.17 150 | Emerald success / completed |
| destructive | 0.55 0.22 25 | Error / danger |
| background | 0.98 0.001 0 | Page base |
| card | 1 0 0 | Surface / panels |
| muted | 0.92 0.001 0 | Subtle section fills |

## Typography
- Display & Body: Plus Jakarta Sans (800/700/600/400)
- Mono: Plus Jakarta Sans (fallback)

## Shape Language
- Cards: rounded-[2.5rem] — premium rounded feel
- Buttons/badges: rounded-full
- File rows: rounded-2xl

## Structural Zones
| Zone | Treatment |
|---|---|
| Header | bg-card/80 backdrop-blur border-b sticky |
| Top ad | bg-muted/30 border-b |
| Main | bg-background |
| Bottom ad | bg-muted/30 border-t |
| Footer | bg-card border-t |

## Motion
- Active stepper step: animate-pulse (indigo)
- Button/link transitions: transition-smooth (0.3s)
- Hover rows: bg-secondary transition

## Trust Signals
- Padlock icon in header logo
- ShieldCheck badge on lookup page
- Secure Connection badge
- 256-bit Encrypted copy
