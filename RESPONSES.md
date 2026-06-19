# Written Responses — Saronic Take-Home

## 1. Walk us through your decisions

What did you prioritize and why?
I started with the demo window. The app focuses on the working hours between 8 AM and 5 PM Central (configurable in one place in the project). Within that window, each day card is summarized using worst case values where it matters across the demo hours(maximum wind, maximum wave height, minimum visibility, total precipitation). This gives a quick 10 second summary of possible conditions that would change scheduling judgement in a meaningful way.

Next I prioritized the status classification logic, as it will dictate the effectiveness of the assessment. Wind and wave thresholds come directly from Tara's Slack message (Below 15 knots is a go, 15 to 20 is iffy, and above 20 is a no-go, For waves, below 2 feet is a go, 2 to 4 feet is iffy, and above 4 feet is a no-go). Boundaries for rain or visibility were not given, so I added reasonable defaults (Any measurable rain in the demo window marks the day as iffy, and heavier rain marks it as no-go, used 2 millimeters total in the window or 1 millimeter in a single hour as the heavy rain cutoff). For visibility, 10 kilometers or more is a go, 5 to 10 kilometers is iffy, and below 5 kilometers is a no-go (metrics based on https://www.theyachtmarket.com/en/articles/boating-techniques/how-to-handle-low-visibility-on-the-water/).

I also added WMO weather codes from Open-Meteo as a scoring input. (Rainfall in millimeters alone can miss convective weather. I saw that a thunderstorm can show zero millimeters of rain in the hourly data, which should be a no-go even though there is no rainfall). Fog and heavy rain codes are a no-go. Light drizzle and moderate rain are iffy. Thunderstorms are always a no-go regardless of measured rain. Unknown codes default to iffy as a conservative fallback.

Every day and every hour within the demo window gets one of three statuses: go, iffy, or no-go. The day takes the worst status across all five metrics and across all demo hours for quick 10 second judgement. Beside each status is the start time in which the day became a no-go or iffy. From there, Tara can explore the hourly breakdown to see the ranges where a demo could still be scheduled. 

The business logic is located in src/lib, separate from the React UI. Thresholds, aggregation, metric scoring, weather code mapping, and status each have their own module. 

What did you leave out?
I deliberately did not build frontend support for multiple locations, historical data storage for later reference, mobile-native apps, Slack alerts, or CSS framework styling / graphs / charts. Those are real next steps but outside the scope of the assessment. I also did not add integration with the calendar or scheduling tool Tara uses today.

What would you ask before building the next version? 
I would want to confirm a few things before continuing: 
Are 8 AM to 5 PM Central the right demo hours year round, or do winter/summer demos start earlier? 
Do optics demos need stricter rain rules than general sea trials? 
Is the 10 kilometer visibility cutoff right for how far customers need to see the vessel? 
Does the WMO weather code mapping match how she thinks about borderline days?
When is a forecast good enough to confirm versus hold?

## 2. How would you evolve this tool?

I would prioritize by impact, effort, and how much the current codebase already supports each request. All three features are worth building, but they are not equal in urgency or in how much new infrastructure each one requires.

First is the additional site support for Panama City, Norfolk, and San Diego. This is what I would build next. Tara is the primary user of this tool and her immediate gap is that the dashboard only covers Gulfport today. The project is already set up for this. Location and timezone are in thresholds.ts and the Open-Meteo fetch layer passes those values into every request. The scoring logic in src/lib does not care about location, and will return go, iffy, or no-go. Adding the other sites is mostly a configuration and frontend problem. I would define a sites list with name, coordinates, and timezone for each range, add a site selector to the header, and refetch when the user switches. This is a small, low-risk change with a clear payoff.

Second is a mobile version for boat captains. I would put this after multi site support, since the foundation should work everywhere before optimizing how it is delivered. The app already uses a responsive layout, so captains can open it on a phone as is and get the same day cards and hourly breakdown. What they are really asking for is a field ready experience. That means a progressive web app (PWA), a quick layout showing today and tomorrow rather than scanning ten days, and offline caching so a spotty connection does not block a morning check. That is a meaningful UX and infrastructure layer on top of the same React app, but it does not require a new data pipeline or a native app rewrite. I would ship multi site support first so captains at every range get the same mobile experience in one release.

Third is historical weather patterns for leadership scheduling. The current app answers whether a specific demo day looks go or no-go in the next ten days. Historical data answers whether a whole week or month is a bad time to schedule demos in the first place. That is valuable for PMs and for Tara pushing back on leadership, but it is the largest effort of the three. It needs a new data source such as Open-Meteo historical or archive APIs, new aggregation logic to compute things like percent of demo window hours above wind thresholds by month, and new UI such as monthly charts or a storm season summary. It also needs product input before engineering starts. Which years count, which metrics matter most, and what threshold defines a bad week are questions a PM should answer so we are not building charts nobody trusts. I would start that work in parallel with design and data exploration while multi site support ships, but I would not block the captain and Tara requests on it.
