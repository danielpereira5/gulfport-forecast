# Gulfport Demo Weather Look Ahead

A 10-day weather forecast dashboard for the Gulf Test Range in Gulfport, MS, built for demo scheduling decisions. Combines Open-Meteo weather and marine APIs to show demo feasibility.

## Prerequisites

- Node.js 18+
- Git

## Setup

Clone the repo and install dependencies. Only two commands are required to run the app locally:

```bash
git clone <repository-url>
cd gulfport-forecast
npm install
npm run dev
```

Open the URL shown in the terminal (typically http://localhost:5173).

## Features

- 10-day forecast for Gulfport (30.3674, -89.0928)
- Wind (knots), wave height (feet), precipitation, weather code, and visibility
- Demo window aggregation: 8 AM – 5 PM Central
- Per-day GO / IFFY / NO-GO based on operational thresholds

## Data source

[Open-Meteo](https://open-meteo.com/)
