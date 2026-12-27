# IE RTB Rent & Notice Calc

An offline-first calculator for **Ireland (`IE`)** residential tenancies under Residential Tenancies Board (RTB) rules (`2025–2026`):

- **RPZ / National Rent Cap**: Calculates maximum allowable rent increases under the 2% per year pro-rata cap or lower HICP / CPI inflation, plus the mandatory **90 clear days** Rent Review notice effective date.
- **Upfront Deposit & Advance Rule**: Verifies the *Residential Tenancies (No. 2) Act 2021* cap of **1 month's rent security deposit + 1 month's rent in advance** (2 months total, holding deposit included), with an optional student-specific accommodation toggle.
- **RTB Termination Notice Periods**: Computes exact tenancy duration via `Date.UTC()`, selects the statutory landlord or tenant notice tier (90–224 days for landlords; 28–112 days for tenants, plus breach/student exceptions), excludes the day of service, and outputs both the earliest statutory termination date and a +2 day safety buffer.

> **Region Scope & Disclaimer**: Built exclusively for **Ireland (`data-region="IE"`)**. Calculations run 100% locally in your browser with integer Euro-cent math and zero uploads. Output is for local estimation only and is not formal legal or financial advice; confirm figures with the [Residential Tenancies Board (RTB)](https://www.rtb.ie).

## Updates and offline use

- Browser tabs check for updates when opened. Installed apps keep an isolated copy and update only via **? → Check for updates and install**.
- Press `Ctrl+S` / `⌘S` or open **? → Download offline HTML** to save a standalone `offline.html` file that works completely offline.

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [TaiOne Web Apps Directory](https://peterkuo.github.io/webApps/)
