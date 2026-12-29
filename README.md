# Beach Plum

Plum Island weather, daylight, tides, alerts, power and refuge parking: https://outandaboutpi.github.io/beachplum/

- Forecast, temperature and alerts: National Weather Service, read live by the page.
- Power: National Grid's outage list for Newbury and Newburyport. Browsers can't read it directly, so it is saved to `data.json` every hour.
- Water temperature: NOAA buoys, saved to `data.json` every hour by `.github/workflows/update.yml`.
- Tides: NOAA station 8440452, worked out ahead through 2036 in `tides.json`.

Files: `index.html` is the page, `feeds.js` reads the weather service, `update.js` is the hourly job, `sw.js` keeps a copy for weak signals.

Setup: Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
