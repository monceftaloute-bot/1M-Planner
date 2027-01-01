# 1M-Planner

A daily planner for iPhone and Mac. It plans work, training and meals around prayer times. Data stays on the device.

- `planner/`: the app. There is no build step. To put it online, upload this folder to any static host, such as Netlify.
- `tests/`: `rules.js` checks prayer times and planning rules, and `screens.js` clicks through the app. Run `npm install`, then `npm test`.

When the app changes, raise the number in `planner/sw.js` (`planner-2`) so that installed copies refresh their offline version.
