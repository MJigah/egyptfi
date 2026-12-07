# Figma snapshot: NAXUS - EGYPFI dashboard

Local copy of what was read from Figma, so work does not depend on the Figma MCP call limit (Starter plan; it ran out on 2026-12-07). Read this and the files here first. Call Figma only for a frame marked **not captured**, and save the result here when you do.

- File key `RNkcGA6sPVg7pyWDpDIZmV`, section `1461:4460` ("MARCHANT DASH BOARD"). Captured 2026-12-07. Design files change: if a frame looks out of date, re-capture it.
- `frames-1461-4460.xml`: the full frame tree (ids, names, positions, sizes, child layers) for the whole section. Use it to find any node id offline: `grep -n 'name="PAYMENT' frames-1461-4460.xml`.
- Screenshots are 1024 px wide renders of the 1440 px frames (scale 0.711).

## Captured

| Frame | Node | File |
|---|---|---|
| Payment (list) | `1454:3597` | `payment-list-1454-3597.png` |
| Create payment | `1491:979` | `create-payment-1491-979.png` |
| Settlement (history) | `1454:3748` | `settlement-1454-3748.png` |

## Not captured (the 2026-12-07 call limit stopped these)

Desktop: Overview `1451:3299`, Create payment (second) `1519:1028`, Payment details `1547:1484` and `1547:1571`, Settlement details `1455:3887`, Treasury `1456:4044`, Select treasury `1457:4186` and `1457:4285`, Integration `1460:4389`, Verification `1472:836`, `1477:1149`, `1477:1335`, nav bar `1453:3555` and collapsed `1453:3556`.
Mobile (390 px): Overview `1965:1706`, Payment `1990:1874`, Create payment `1992:2209` and `1992:2373`, Payment details `1992:1992`, Settlement `1992:2467`, Settlement details `1992:2555`, Treasury `1992:2639` and `1992:2831`, Product list `1992:2727` and `1992:2792`, Verification `1992:2927`, nav bar `2248:2258`.
**Settings and Branding have no frame in the file.**

## To finish the snapshot when the limit resets

For each frame above, one `get_screenshot` (saves a PNG) and one `get_design_context` (returns reference code; paste the layout facts into the section below). Save as `docs/figma/<screen>-<node with dash>.png`. Do it in a single batch, then commit. Doing it from a Figma personal access token and the REST API (`GET /v1/images/:key?ids=...`) avoids the MCP limit, but that needs a token you create; do not paste one into a chat or commit it.

## Design facts from the captured frames

Shared chrome (desktop, 1440 frame): content column starts 20 px from the left and 41 px from the top, 1400 px wide. Nav bar 264 px wide, `#f8f8f8`, padding 20/30, wordmark "EGYPTFI" (Open Sans SemiBold 16), items 24 px icon + 18 px Open Sans with 30/20 padding, active item `#f2f2f2`, Setting pinned at the bottom. Right section 1116 px wide, 40 px gap. Heading row: title (Manrope 22, `#444242`; Inter 26 on Create payment) left, tier pill (60 px tall, `#f8f8f8`, Inter 16 "Tier 2 verified") then theme, bell and profile icons (24 px) right.

**Payment list.** Toolbar 80 px tall: search pill (334 wide, `#f9f9f9`, magnifier, "Search payment, Network, Price"), Filter pill (122 wide, `#dfdfdf`), "Create Payment" (240 x 76, `#1a1c20`, Inter 16, white). Table header Open Sans 20 `#8a8989`, bottom border `#edecec` 0.6 px, columns 250 / 174 / 209 / 209 / 209 px: Payment (title 20 px over reference 14 px), Amount, Asset Network ("USDC · Ethereum"), Status, Created ("Sept 5"). Status is a pill 209 x 80, radius 40: Awaiting payment `#fbf1e6` text `#d97706`; Blocked `#fbe9e9` text `#dc2626`; Settled `#e8f6ed` text `#166534`. Rows have 14 px bottom padding and a hairline.

**Create payment.** Heading "Create a Payment". Form block 908 px wide centred: two columns of 424 px with a 60 px gap, rows 86 px tall, 60 px apart. Outlined pill fields (border `#b4b4b4` 0.6 px, radius 36, padding 30/10) with the label sitting on the top border (16 px `#807f7f` on `#fafafa`). Fields: Amount (`$` prefix, "0", hint "Customer pays the USDC equivalent at checkout."), Description (optional, placeholder "e.g. Homepage redesign - final milestone"), Your reference (optional, "e.g. INV-0114"), Link expire after (select, "24 hours"). Buttons: Cancel (296 x 76, outlined `#6a6666`) and Create Payment (558 x 76, `#1a1c20`), 74 px side padding. The whole form block is at 60 % opacity in the frame, which looks like a placeholder state, not a spec.

**Settlement (history).** Same chrome. Toolbar: search pill (334 x 80, "Search payment, Network, Price") and a Filter pill (122 x 80, `#dfdfdf`); there is no balance card and **no withdraw action** on this frame. Table columns 180 / 160 / 174 / 180 / 180 / 150 px: Payment Ref, Gross, Fee, Net settled, Status, Created. Status pills 180 x 80: Settled (`#e8f6ed` / `#166534`) and Delayed (`#fbf1e6` / `#d97706`). A delayed row shows "-" for Fee and Net. Sample rows: INV-0113 $3,000.00 / $27.00 / $2,973.00 Settled Sept 12; INV-0114 $1,200.00 / - / - Delayed Sept 5; INV-0112 $2,450.00 / $22.00 / $2,427.00 Settled Sept 10 (mock numbers; the fee there is 0.9%).

## Where the code departs from this (and why)

Control height 56 px (64 px from md) instead of 76 to 80 (proportion, matches the Overview buttons); placeholder "Search payments" (the longer text is cut off at 360 px); status pill colours come from tokens, not these hex values (contrast of `#d97706` on `#fbf1e6` is below 4.5:1); the form is at full opacity; the description placeholder is shortened because the route limits it to 31 characters; no currency or expiry control (the route has neither). Settlement: no Filter button and no Delayed state (the API has no delayed or filterable settlement data, and the Filter would have one option), fee and net are derived from the 0.5% the create route adds because the API returns neither, and only settled payments are listed. Icons are lucide, as in the rest of the app, not the Phosphor assets in the file.
