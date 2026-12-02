# USABS 2026 company profiles

- `public/index.html` is the page. It calls `/.netlify/functions/get-companies` on load.
- `netlify/functions/get-companies.js` reads `data/companies.csv` and returns JSON.
- `data/companies.csv` is the data. Edit it and push to update the page.
- `netlify.toml` tells Netlify where the page and the function live.
