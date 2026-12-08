# Linear Gauge Card

A modern, highly customizable linear gauge card for [Home Assistant](https://www.home-assistant.io/) dashboards.

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)

## Features

- **Horizontal and vertical** orientation
- **Colored segments** — value ranges in theme colors or any CSS color, solid or blended
- **Automatic scale** — tick interval, minor ticks and labels adapt to the range and the card size
- **Five indicator styles** — bar fill, needle, line, triangle, dot, with animated movement
- **Warning ranges** — fill, hatch or border overlays that can tint the card and send a notification
- **History markers** — min/max, average or individual readings from the recorder
- **Full visual editor** — built on Home Assistant's own form controls, no YAML needed
- **Sections dashboard support** — resizes with the grid, suggests itself for numeric entities in the card picker
- **Actions** — tap, hold and double tap, with every action Home Assistant supports
- **Theme aware** — follows light/dark themes and theme colors

## Requirements

Home Assistant **2025.1** or newer.

## Installation

### HACS (recommended)

1. Open **HACS** and choose **Custom repositories** from the three-dot menu
2. Add `https://github.com/maeneak/linear-gauge-ha` with the type **Dashboard**
3. Search for **Linear Gauge Card** and download it
4. Reload the browser

### Manual

1. Download `linear-gauge-card.js` from the [latest release](https://github.com/maeneak/linear-gauge-ha/releases)
2. Copy it to `config/www/linear-gauge-card.js`
3. Add the resource in **Settings → Dashboards → Resources**:
   - URL: `/local/linear-gauge-card.js`
   - Type: JavaScript module

## Usage

Edit a dashboard, choose **Add card** and pick an entity — **Linear Gauge Card** is offered for numeric
entities — or find it under **By card**. Everything below can be set from the visual editor.

### Minimal

```yaml
type: custom:linear-gauge-card
entity: sensor.temperature
```

The range defaults to 0–100 and the tick interval is chosen automatically.

### Zones with a warning range

```yaml
type: custom:linear-gauge-card
entity: sensor.fuel_rate
name: Fuel Rate
min: 0
max: 300
dial:
  color: segment
segments:
  - from: 0
    to: 100
    color: green
  - from: 100
    to: 200
    color: yellow
  - from: 200
    to: 300
    color: red
warnings:
  - from: 250
    to: 300
    color: red
    style: hatch
    cardBackgroundColor: red
```

### Compact

```yaml
type: custom:linear-gauge-card
entity: sensor.humidity
condensed: true
```

### Value in a box beside the gauge

```yaml
type: custom:linear-gauge-card
entity: sensor.temperature
dial:
  valuePosition: box-end   # or box-start
```

### Centered on zero

```yaml
type: custom:linear-gauge-card
entity: sensor.rudder_feedback
name: Rudder
min: -45
max: 45
start_at_zero: true
dial:
  color: segment
segments:
  - from: -45
    to: -5
    color: red
  - from: -5
    to: 5
    color: grey
  - from: 5
    to: 45
    color: green
```

### Vertical with a needle and history

```yaml
type: custom:linear-gauge-card
entity: sensor.tank_level
orientation: vertical
height: 300
dial:
  style: needle
history:
  enabled: true
  hours: 12
  mode: both
```

## Configuration

### General

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity` | string | **required** | Entity with a numeric state |
| `name` | string / false | entity name | Card title; `false` hides it |
| `show_name` | boolean | true | Hide the name without removing `name` |
| `unit` | string | from entity | Overrides the unit of measurement |
| `min` | number | 0 | Gauge minimum |
| `max` | number | 100 | Gauge maximum |
| `orientation` | string | horizontal | `horizontal` or `vertical` |
| `height` | number | 250 | Gauge length in px for the vertical orientation |
| `condensed` | boolean | false | Compact layout: tighter spacing and a slimmer gauge |
| `start_at_zero` | boolean | false | For `bar-fill`: fill from zero instead of from `min` (when zero is inside the range) |

The value is formatted by Home Assistant, so it follows your number format and the entity's display precision.

### Colors

Every color option accepts either

- a **theme color** name — `primary`, `accent`, `red`, `pink`, `purple`, `deep-purple`, `indigo`, `blue`,
  `light-blue`, `cyan`, `teal`, `green`, `light-green`, `lime`, `yellow`, `amber`, `orange`, `deep-orange`,
  `brown`, `light-grey`, `grey`, `dark-grey`, `blue-grey`, `black`, `white` — which follows the active theme, or
- any **CSS color**, such as `"#4CAF50"`, `"rgb(0 150 136)"` or `"var(--my-color)"`.

### Segments

`segments` is a list of colored value ranges.

| Option | Type | Description |
|--------|------|-------------|
| `from` | number | Start value |
| `to` | number | End value |
| `color` | string | Segment color |

### Ticks

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `ticks.major.interval` | number | automatic | Distance between major ticks. `0` hides the scale. An interval too fine to draw falls back to automatic |
| `ticks.major.size` | number | 12 | Tick length |
| `ticks.major.width` | number | 2 | Tick line width |
| `ticks.major.color` | string | text color | Tick color |
| `ticks.major.labels` | boolean | true | Show tick labels |
| `ticks.major.labelFontSize` | number | 11 | Label font size |
| `ticks.major.labelColor` | string | text color | Label color |
| `ticks.major.labelSuffix` | string | "" | Text appended to each label |
| `ticks.minor.count` | number | 4 | Minor ticks between two major ticks |
| `ticks.minor.size` | number | 6 | Minor tick length |
| `ticks.minor.width` | number | 1 | Minor tick line width |
| `ticks.minor.color` | string | secondary text color | Minor tick color |

When the range includes 0, ticks are counted from 0, so 0 always has a tick; otherwise they are counted from
`min`. The automatic interval prefers a step that also puts a tick on both ends: a −45 to 45 gauge gets
−45, −30, −15, 0, 15, 30, 45. With your own interval the ends only get a tick if the interval divides them.

Labels that would overlap are thinned out automatically. In compact mode tick lengths and the label size are fixed.

### Indicator

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `dial.style` | string | bar-fill | `bar-fill`, `needle`, `line`, `triangle` or `dot` |
| `dial.color` | string | primary | A color, or `segment` to use the color of the segment the value is in |
| `dial.size` | number | 4 | Thickness (`needle`, `line`), size (`triangle`) or radius (`dot`) |
| `dial.length` | number | 14 | Length of the `needle` / `line` |
| `dial.showValue` | boolean | true | Show the value |
| `dial.valuePosition` | string | right | `right` or `left` (in the header), `below`, `box-start` or `box-end` (a box beside the gauge) |
| `dial.valueFontSize` | number | 14 | Value font size in px |
| `dial.valueColor` | string | text color | Value color |

### Warnings

`warnings` is a list of ranges drawn over the gauge.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `from` | number | — | Start value |
| `to` | number | — | End value |
| `color` | string | — | Warning color |
| `style` | string | fill | `fill`, `hatch` or `border` |
| `cardBackgroundColor` | string | — | Card background while the value is in the range. Theme colors give a soft tint, other CSS colors are used as written |
| `headerTextColor` | string | — | Name color while the value is in the range |
| `notification.enabled` | boolean | false | Send a notification when the value enters the range |
| `notification.service` | string | persistent_notification.create | Notify action to call, for example `notify.mobile_app_phone` |
| `notification.title` | string | card name | Notification title |
| `notification.message` | string | value and range | Notification message |

Notifications are sent by the browser showing the dashboard, once each time the value enters the range. For
alerts that must always arrive, use an automation instead.

### History

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `history.enabled` | boolean | false | Show history markers |
| `history.hours` | number | 24 | Look-back period |
| `history.mode` | string | minmax | `minmax`, `average`, `dots` or `both` (min/max and dots) |
| `history.minColor` | string | blue | Minimum marker color |
| `history.maxColor` | string | red | Maximum marker color |
| `history.avgColor` | string | purple | Average marker color (readings of exactly 0 are left out of the average) |
| `history.dotColor` | string | accent | Dot color |
| `history.dotSize` | number | 3 | Dot radius |

### Display

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `display.trackColor` | string | divider color | Track background |
| `display.thickness` | number | 12 (8 compact) | Track thickness |
| `display.segmentFill` | string | solid | `solid`, or `gradient` to blend each segment into the next |
| `display.segmentOpacity` | number | automatic | 0–1. Segments are dimmed to 0.3 behind a bar fill so the fill stays readable, and fully opaque otherwise |
| `display.roundedEnds` | boolean | true | Round the ends of the track |
| `display.endRadius` | number | 4 | Corner radius when `roundedEnds` is on (`display.borderRadius` is still accepted) |
| `display.scale` | number | automatic | Fixed zoom of the gauge, `1` = true pixels. See [Sizing](#sizing) |
| `display.padding` | number | — | Card padding in px |
| `display.backgroundColor` | string | — | Card background |

### Actions

| Option | Default | Description |
|--------|---------|-------------|
| `tap_action` | more-info | Action on tap |
| `hold_action` | none | Action on hold |
| `double_tap_action` | none | Action on double tap |

These take Home Assistant's standard [action configuration](https://www.home-assistant.io/dashboards/actions/)
(`more-info`, `navigate`, `url`, `perform-action`, `assist`, `none`, including `confirmation`).

## Sizing

- **Horizontal** gauges fill the card width. Sizes are in gauge units: one unit is one pixel on a 300 px wide
  gauge, and the whole gauge — track, ticks and labels — grows with wider cards, up to twice that size. Set
  `display.scale` for a fixed size instead. Compact gauges are always drawn at scale 1 unless `display.scale` is set.
- **Vertical** gauges are `height` px long.
- In a **sections** dashboard the card follows the size you give it in the **Layout** tab; a vertical gauge
  fills the rows it is given.

## Upgrading from 1.0

Existing configurations keep working. A few defaults changed:

- With no `ticks.major.interval` the interval is now chosen from the range (it used to be 10, which was
  unreadable on large ranges). A 0–100 gauge still gets 10.
- When the range crosses zero, ticks are counted from 0 instead of from `min`, so 0 always has a tick. This
  moves the ticks only if `min` is not a multiple of the interval: −45 to 45 with an interval of 10 used to
  show −45, −35 … 45 and now shows −40, −30 … 0 … 40. Use an interval of 15 there to tick both ends as well.
- Segments behind a `bar-fill` indicator are dimmed so the fill stands out. Set `display.segmentOpacity: 1`
  for the previous look.
- The gauge no longer reserves empty space above the track, so cards are a little shorter.
- `dial.valuePosition: below` now places the value below the gauge. `above` shows it in the header and
  `inside` hides it.
- Warning notifications are sent only when the value enters a range, not on every dashboard load.
- History marker colors default to the theme's blue, red and purple.

## Development

```bash
npm install
npm run build      # production build → dist/linear-gauge-card.js
npm run dev        # rebuild on change
npm run lint       # type check
npm start          # build, start a Home Assistant dev container on :8123 and watch
```

The dev container (`docker-compose.yml`) mounts `dist/linear-gauge-card.js` into `ha-dev-config/www`, with
template sensors and an example dashboard in `ha-dev-config`.

## License

MIT
