/* Monthly values follow the month order in each reporting period.
   Copy a complete { ... }, entry inside clients to add a client.
   Delete its entire entry to remove it. The first client opens by default.
   Use demo: false for real data and remove "Demo ·" from the name.
   Set period to a key from periods below, or define it in the client record:
   period: { label: 'January–March 2026', months: ['Jan', 'Feb', 'Mar'] },
   Enter numbers without comma separators, e.g. reach: 1600000.
   Reach is the unique total for the period. Views, leads, impressions and
   engagements accept monthly arrays or a single period total.
   Charts use the monthly arrays. Use null for unavailable values.
   Engagement rate uses engagements divided by impressions. */
const clientPerformanceData = {
    periods: {
        spring: { label: 'January–June 2026', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] },
        autumn: { label: 'July–November 2026', months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', ] }
    },
    clients: [
        {
            name: 'Travel, Tourism & Hospitality', demo: true, period: 'autumn', reach: 486320,
     
            views: [72450, 104680, 96320, 168450, 242350],
            leads: [142, 218, 186, 326, 412],
            clicks: [1840, 2680, 2340, 4280, 6420],
            impressions: [5100, 6400, 5800, 7600, 6800],
            engagements: [480, 580, 505, 710, 620, 940]
        },
        {
            name: 'Demo · Cedar & Co.', demo: true, period: 'autumn', reach: 21460,
            views: [4600, 4100, 6600, 5900, 8000],
            leads: [33, 27, 46, 39, 57],
            clicks: [1360, 1010, 2020, 1690, 2250],
            impressions: [6800, 6500, 9700, 8700, 10800],
            engagements: [630, 560, 920, 800, 1080]
        },
        {
            name: 'Demo · Fieldwork Goods', demo: true, period: 'spring', reach: null,
            views: [1800, 2500, 3800, 3500, 4700, 5800],
            leads: null,
            clicks: [400, 710, 960, 880, 1110, 1550],
            impressions: [2800, 3700, 5200, 4900, 6200, 7400],
            engagements: null
        },
        {
            name: 'Demo · Orbit House', demo: true, period: 'autumn', reach: 9800,
            views: [2900, 3700, 2700, 4900, 4600],
            leads: [12, 19, 0, 24, 22],
            clicks: [680, 1070, null, 1450, 1320],
            impressions: [4600, 5700, 4300, 6900, 6100],
            engagements: [380, 470, 320, 590, 560]
        }
    ]
};
