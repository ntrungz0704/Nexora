# 28 — INDUSTRY RESEARCH (ACCESSED 2026-12-03)

1. **PCPartPicker & Newegg PC Builder** (accessed `2026-12-03` via web search: `newegg.com`, `pcgamer.com`):
   - _Best Practices Observed:_ Proactive filtering (hide/grey out incompatible sockets/RAM rather than post-selection error), tiered warnings (Critical Blocker vs Physical Clearance Caution vs Info), sticky wattage/budget summary, and one-click full-build bulk cart transfer.
   - _Value for Nexora:_ Upgrade `PcBuilderPage.tsx` (`def_rt_02`) from post-selection alerts to proactive incompatible-part dimming + PSU headroom calculator.
2. **Micro Center & Best Buy Hardware E-Commerce** (accessed `2026-12-03` via `uxmag.com`, `contentsquare.com`, `wisepim.com`):
   - _Best Practices Observed:_ Component-level faceted filters (socket, chipset, form factor, TDP), explicit return-window display directly near PDP Add-to-Cart CTA, and mobile-friendly comparison tables.
   - _Value for Nexora:_ Add faceted technical attributes on `/search` / `/category/:slug` and surface Nexora's 7-day return eligibility policy clearly on `ProductDetailPage.tsx`.
