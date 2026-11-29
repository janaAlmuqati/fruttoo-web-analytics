# Früttö — Website Performance Analytics with GA4

A fresh-juice e-commerce website built with **Flask**, tracked with **Google Analytics 4**, and analyzed against business KPIs to measure how well it converts visitors into orders.

> Team project — Web Data Analysis course, Umm Al-Qura University (1st Semester 1447 H)
> Reporting period: May 26 – June 1, 2026

## The Website

An Arabic-language juice shop website with:

- Home, Menu, About, Contact, and Checkout pages
- Shopping cart and order form
- SQLite database for orders and messages
- Admin dashboard to view, update, and delete orders
- GA4 tracking on every page

## KPIs

| KPI | Value | Why it matters |
|---|---|---|
| **Session Conversion Rate** | **31.2%** (74 orders ÷ 237 sessions) | Directly measures whether the site achieves its goal — far above the typical 2–4% e-commerce average |
| **Engagement Rate** | 67.5% (Mobile 66.2% · Desktop 85%) | Reflects traffic quality and visitor interest |
| **Active Users by City** | 190 users · Jeddah leads (61.6%) | Guides local marketing and delivery zones |

## Key Findings

- **Mobile-first audience:** 92.4% of sessions came from mobile devices.
- **The ordering funnel works:** engagement time rises from Home (13.6s) → Menu (50.8s) → Checkout (79.1s), with 87.1% form completion.
- **Traffic depends on one channel:** 97% Direct traffic and no organic search — the site is not yet visible on Google.
- **Snapchat brings the highest-quality visitors** despite low volume.
- **About and Contact pages are underused** (~12–16s average engagement).

## Recommendations

1. **Diversify traffic** — regular Snapchat activity and a Google Business Profile with local keywords (SEO).
2. **Optimize the mobile experience** — test across iOS devices, keep the order button visible, improve load speed, add order tracking.
3. **Redesign secondary pages** — better content on About and Contact to increase engagement.

## Run Locally

```bash
cd website
pip install -r requirements.txt

# Set secrets as environment variables (never hard-code them)
export ADMIN_PASSWORD="choose-a-strong-password"
export SECRET_KEY="any-long-random-string"
export GA_MEASUREMENT_ID="G-XXXXXXXXXX"   # optional — enables Google Analytics

python app.py
```

Then open `http://127.0.0.1:8888`. On Windows, use `set` instead of `export`.

## Tech Stack

Python · Flask · SQLite · HTML · CSS · JavaScript · Google Analytics 4

## Team

Amnh Alahdal · Manar Almatrafi · Juri Alsolami · Jana Musaed Almuqati

*Product images are used for educational purposes only as part of a university project.*
