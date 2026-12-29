# Ambient Smart Home

Explore three rooms with the Sunrise theme. Try **Evening** in Living Room, adjust the shades, then open Kitchen and start the cooking timer. Return to Living Room to see how the rooms share state.

| Room | Try it | Where to edit |
| --- | --- | --- |
| Living Room | Lighting presets, shades, temperature dial, humidity and hourly chart | `pages/living-room/` |
| Bedroom | Bedside lamps, night light, shades and climate modes | `pages/bedroom/` |
| Kitchen | Cooking timer, fan speeds, lights and sample appliance readings | `pages/kitchen/` |

## Open the project

1. Install the AVstudio extension in VS Code and complete its account setup if prompted.
2. Clone this repository, use **Use this template** on GitHub or extract a project ZIP. Open the folder containing `AVstudio UI/` in VS Code.
3. Open `AVstudio UI/pages/living-room/living-room.page` and start **Live Preview**. No build step or controller is required for the sample controls.
4. Tap the room name at the top or swipe down from the top edge to open Rooms. Select a room, or dismiss the menu with the close button, the bottom chevron or an upward swipe from the bottom edge. Swipe inward from either side to switch rooms directly.

Paths below are relative to `AVstudio UI/`. The project uses local variables and sample readings. The optional music players require a configured Autonomic MMS server for playback.

Each room folder contains its page, stylesheet and local cards. Living Room and Bedroom both use `pages/shared/shades.page`.

The top slot in `global.slots` loads `pages/shared/header/header.page`. The current page drives both the header label and the check mark in the room list. Edit the list in `pages/shared/rooms/rooms.page`. Its responsive wrapper, `pages/shared/room-picker.page`, sizes the overlay to the full panel.

## Living Room

| Variable | What it controls |
| --- | --- |
| scene | Last scene pressed |
| brightness | Light level, from 0 to 100% |
| shades | Shared shade position, from 0% to 100% |
| temperature | Target in °C, from 16 to 28 in steps of 0.1 |

## Change a scene

Open `pages/living-room/cards/scenes.page`, select a button and open Actions. Each button
sets four variables and plays Success at the volume on its audio action. Manual adjustments
keep the last scene highlighted. Press a scene again to restore its values.

On an AVS-10 or AVS-15, pressing a scene also turns on the panel’s RGB backlight.
Edit the **RGB Backlight** action to change the light color and the button’s matching
mode to change its gradient. In a browser, the button changes color and the hardware action is skipped.

| Scene | Brightness | Shade position | Target | Panel backlight |
| --- | ---: | ---: | ---: | --- |
| Morning | 75% | 0% | 22.5°C | Turquoise `#00B8D4` |
| Evening | 35% | 75% | 23.0°C | Amber `#FF8A32` |
| Away | 0% | 100% | 18.0°C | Violet `#7C3AED` |

## Edit a card

Open `pages/living-room/cards/lighting.page`. The slider reads brightness in Value and
writes it back through its onChange action. The three presets write to the
same variable. Shades and Climate follow the same pattern.

Select Humidity on Living Room to edit its three input values.
Each Climate card accepts insideTemperature. Edit the inputs on the room page. The card defaults are for standalone previews. The temperature formatter
keeps one decimal place on the target. Outside is ordinary text on Living Room.
## Temperature history

The Living Room chart reads the root array of
`datasources/temperatureHistory/temperatureHistory.datasource`.
Edit `datasources/temperatureHistory/readings.json` to change the sample.
Each number is a temperature in °C, one hour apart, oldest first.
The 25 readings cover 24 hours. The chart uses the latest 169 readings
and shows No data if fewer than two valid readings are available or the
selected range contains a nonnumeric value.

To reconnect the chart, select Temperature history on Living Room, attach
the temperatureHistory datasource, then choose **Root** for **Temperatures** in Content.

## Bedroom

Open `pages/bedroom/bedroom.page`. The two lamp sliders write to leftLamp
and rightLamp. The night light uses nightLight. Heat, Auto and Cool select
climateMode. The room temperature is a sample parameter. Wake up, Reading
and Good night set bedroomScene, the lamps, the night light and the shared
shades position.

## Kitchen

Open `pages/kitchen/kitchen.page`. Breakfast, Cooking and Dinner set
kitchenScene, ceiling, worktop, island and fanSpeed. Edit sample appliance
readings on the Appliances subpage instance in Kitchen. No appliances are connected.

Select Cooking timer to edit the heading, default minutes and up to four
comma-separated presets (whole minutes from 1 to 99). Selecting a preset
stops the previous countdown. Reset restores the selected duration.
The timer uses a deadline stored in the browser tab when session storage
is available. Return to Kitchen to see the remaining time. There is no
background alarm or device action. The source and runtime are in
`elements/cookingTimer`.

## Optional room players

Each room includes an Autonomic player for the **Main MMS** device. The empty `env/audio.example.env` keeps the demo disconnected. A setup message is expected.

To enable playback, copy that file to `env/audio.env`, set `MMS_URL` to your server’s HTTP or HTTPS base URL and select the local environment in AVstudio. Leave the example blank. Never publish a build made with private device settings.

## Customize the interface

- Edit the grid in each room’s CSS file. The layout reacts to the device frame. Check both AVS-10 orientations and a phone after moving a card.
- Project Settings → Background draws one video behind the rooms and the shared header. Each room sets `roomVideo`, `roomOpacity` (0–100) and `roomGradient` in its page `onLoad` actions. Edit those actions to customize the room. Keep the page backgrounds transparent. The global defaults match Living Room.
- Both custom elements include source and compiled bundles. Keep `src/entry.js` and `dist/component.min.js` together when distributing changes.
- The timer ring changes to 60 equal marks while running. Elapsed marks dim as the active color shifts from blue to amber to coral.

## License

Original project code and configuration are available under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for icons, branding and background media.
