# MMM-AmbientBackground

A browser-only [MagicMirror²](https://magicmirror.builders/) module that gently
cycles the mirror background from black to a very dark accent color and back.
It renders no visible content, occupies no layout space, and has no server-side
component or dependencies.

## Compatibility

Designed for MagicMirror² 2.36.x and standard modern browsers.

## Installation

From your MagicMirror `modules` directory:

```bash
git clone https://github.com/kryzbell2/MMM-AmbientBackground.git
```

No `npm install` step is required.

## Configuration

Add the module to `config/config.js`. Because the module has no visible region,
its `position` should be omitted.

```js
{
  module: "MMM-AmbientBackground",
  config: {
    enabled: true,
    scheduleEnabled: false,
    schedule: {
      weekdays: [1, 2, 3, 4, 5],
      startTime: "09:30",
      endTime: "16:00"
    },
    cycleSeconds: 45,
    blackColor: "#000000",
    accentColor: "#001207"
  }
}
```

All configuration values are optional.

| Option | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Enables background control. |
| `scheduleEnabled` | `false` | Restricts the effect to the configured schedule. |
| `schedule.weekdays` | `[1, 2, 3, 4, 5]` | Start days; `0` is Sunday and `6` is Saturday. |
| `schedule.startTime` | `"09:30"` | Inclusive local start time in 24-hour `HH:MM` format. |
| `schedule.endTime` | `"16:00"` | Exclusive local end time in 24-hour `HH:MM` format. |
| `cycleSeconds` | `45` | Duration of one complete black → accent → black cycle. |
| `blackColor` | `"#000000"` | Base background color. |
| `accentColor` | `"#001207"` | Dark accent color at the midpoint of the cycle. |

Schedules may cross midnight. For example, Monday with `startTime: "22:00"`
and `endTime: "02:00"` remains active until 02:00 Tuesday. Invalid time values
keep the effect inactive when scheduling is enabled.

The animation respects the browser's `prefers-reduced-motion` setting by using
the configured black color without cycling.

## Testing visibility

The default accent is intentionally subtle and may be difficult to see through
mirror glass. To confirm that the animation is working, temporarily use a short
cycle and a brighter green:

```js
scheduleEnabled: false,
cycleSeconds: 8,
accentColor: "#00aa22"
```

After confirming the effect, restore `accentColor` to `"#001207"` and
`cycleSeconds` to the desired production value.

## How it works

The module returns an empty `DocumentFragment`, so it creates no visible element
and cannot affect MagicMirror layout. While active, it sets MagicMirror's
`--color-background` variable to the configured base color and adds a class and
animation variables to the document root. The original inline background
variable is restored exactly when the effect becomes inactive.

## License

MIT
