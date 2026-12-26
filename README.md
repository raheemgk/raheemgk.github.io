# raheemgk.github.io

The website of Koueider R, by Raheem Koueider: https://raheemgk.github.io

Plain HTML, CSS and JavaScript. No framework, no build step, no trackers, no cookies. Built with Claude Code.

## How it works

- The star dial is a small WebGL shader over pictures rendered in Blender. Without WebGL the pictures still turn. Without JavaScript there is one still picture, and every project is still listed.
- `index.html` holds the only list of projects, and the dial reads it. A new project is one `<li class="project">` block with a free star: `altair`, `denebola`, `hamal`, `alphecca` or `vega`. `data-done` marks a finished one.
- It works by dragging, tapping or keyboard, and cuts the motion for people who ask for less.

## Credits

- Sky: NASA/Goddard Space Flight Center Scientific Visualization Studio. Gaia DR2: ESA/Gaia/DPAC.
- Fonts: Instrument Serif and Hanken Grotesk, under the SIL Open Font License (texts in `fonts/`).
- The star dial was modelled and rendered in Blender for this site.
