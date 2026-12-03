(() => {
    const dashboard = document.querySelector('#client-performance');
    const { clients, periods } = clientPerformanceData;
    const number = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
    const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });
    const unavailable = 'Not available';
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const seriesNames = { views: 'Views', clicks: 'Clicks', leads: 'Leads' };
    const clientList = dashboard.querySelector('.cp-clients');
    const metrics = dashboard.querySelectorAll('[data-cp-metric]');
    const charts = dashboard.querySelectorAll('[data-cp-chart]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animationDuration = 900;
    const chartBaseline = 96;
    let animationFrame;
    let metricValues = {};

    const hasValue = (value) => Number.isFinite(value) && value >= 0;
    const format = (value, formatter = number) => hasValue(value) ? formatter.format(value) : unavailable;
    const monthlyValues = (client, key, months) =>
        months.map((_, index) => Array.isArray(client[key]) ? client[key][index] : null);

    function periodTotal(client, key, months) {
        if (hasValue(client[key])) return client[key];
        const values = monthlyValues(client, key, months);
        return values.length && values.every(hasValue)
            ? values.reduce((sum, value) => sum + value, 0)
            : null;
    }

    function reportingPeriod(client) {
        return typeof client.period === 'object' && client.period
            ? client.period
            : periods[client.period] ?? { label: '', months: [] };
    }

    function svgElement(tag, attributes) {
        const element = document.createElementNS(svgNamespace, tag);
        Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
        return element;
    }

    function renderChart(container, client, months) {
        const type = container.dataset.cpChart;
        const keys = type === 'activity' ? ['views', 'clicks'] : [type];
        const series = keys.map((key) => monthlyValues(client, key, months));
        const values = series.flat().filter(hasValue);
        if (!values.length) {
            const message = document.createElement('p');
            message.className = 'cp-unavailable';
            message.textContent = unavailable;
            container.replaceChildren(message);
            return;
        }

        const width = 600;
        const baseline = chartBaseline;
        const step = width / months.length;
        const max = values.reduce((highest, value) => Math.max(highest, value), 1);
        const svg = svgElement('svg', {
            class: 'cp-chart',
            viewBox: '0 0 600 100',
            preserveAspectRatio: 'none',
            role: 'img',
            'aria-label': keys.map((key, index) => {
                const monthly = months.map((month, monthIndex) =>
                    `${month} ${format(series[index][monthIndex])}`).join(', ');
                return `${seriesNames[key]} by month. ${monthly}.`;
            }).join(' ')
        });

        [6, 36, 66, baseline].forEach((y) => {
            svg.append(svgElement('line', { x1: 0, x2: width, y1: y, y2: y, class: 'cp-chart-grid' }));
        });

        series.forEach((monthly, seriesIndex) => {
            const group = svgElement('g', {
                class: seriesIndex ? 'cp-chart-series cp-chart-series--secondary' : 'cp-chart-series'
            });
            const points = monthly.map((value, index) => hasValue(value)
                ? { x: (index + 0.5) * step, y: baseline - (value / max) * 90 }
                : null);

            if (type === 'leads') {
                const barWidth = Math.min(step * 0.55, 50);
                points.filter(Boolean).forEach(({ x, y }) => {
                    group.append(svgElement('rect', {
                        x: x - barWidth / 2, y, width: barWidth, height: baseline - y, rx: 3,
                        class: 'cp-chart-bar'
                    }));
                });
            } else {
                let segment = [];
                for (const point of [...points, null]) {
                    if (point) {
                        segment.push(point);
                        continue;
                    }
                    if (!segment.length) continue;
                    const first = segment[0];
                    const last = segment[segment.length - 1];
                    const line = 'M ' + segment.map(({ x, y }) => `${x} ${y}`).join(' L ');
                    if (type === 'activity' && segment.length > 1) {
                        group.append(svgElement('path', {
                            d: `${line} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`,
                            class: 'cp-chart-area'
                        }));
                    }
                    group.append(svgElement('path', {
                        d: segment.length > 1 ? line : `${line} h 0.01`,
                        class: 'cp-chart-line',
                        'stroke-linecap': 'round'
                    }));
                    segment = [];
                }
            }
            svg.append(group);
        });

        const labels = document.createElement('ul');
        labels.className = 'cp-months';
        labels.setAttribute('aria-hidden', 'true');
        months.forEach((month) => {
            const label = document.createElement('li');
            label.textContent = month;
            labels.append(label);
        });
        container.replaceChildren(svg, labels);
    }

    function updatePerformance(progress, chartSeries) {
        metrics.forEach((element) => {
            const key = element.dataset.cpMetric;
            const value = metricValues[key];
            const formatter = key === 'engagementRate' ? percent : number;
            const display = hasValue(value) ? formatter.format(value * progress) : unavailable;
            if (element.textContent !== display) element.textContent = display;
        });
        chartSeries.forEach((series) => {
            if (progress === 1) {
                series.removeAttribute('transform');
            } else {
                series.setAttribute('transform',
                    `translate(0 ${chartBaseline * (1 - progress)}) scale(1 ${progress})`);
            }
        });
    }

    function animatePerformance() {
        cancelAnimationFrame(animationFrame);
        const chartSeries = dashboard.querySelectorAll('.cp-chart-series');
        if (reducedMotion.matches) {
            updatePerformance(1, chartSeries);
            return;
        }

        updatePerformance(0, chartSeries);
        let startedAt;
        function frame(now) {
            startedAt ??= now;
            const elapsed = Math.min((now - startedAt) / animationDuration, 1);
            updatePerformance(1 - (1 - elapsed) ** 3, chartSeries);
            if (elapsed < 1) animationFrame = requestAnimationFrame(frame);
        }
        animationFrame = requestAnimationFrame(frame);
    }

    const introObserver = 'IntersectionObserver' in window && !reducedMotion.matches
        ? new IntersectionObserver((entries, observer) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            animatePerformance();
        })
        : null;

    reducedMotion.addEventListener('change', (event) => {
        if (!event.matches) return;
        introObserver?.disconnect();
        cancelAnimationFrame(animationFrame);
        updatePerformance(1, dashboard.querySelectorAll('.cp-chart-series'));
    });

    function selectClient(index, announce) {
        const client = clients[index];
        const { label, months } = reportingPeriod(client);
        const impressions = periodTotal(client, 'impressions', months);
        const engagements = periodTotal(client, 'engagements', months);
        metricValues = {
            views: periodTotal(client, 'views', months),
            leads: periodTotal(client, 'leads', months),
            reach: client.reach,
            impressions,
            engagements,
            engagementRate: impressions > 0 && hasValue(engagements) ? engagements / impressions : null
        };

        clientList.querySelectorAll('button').forEach((button, buttonIndex) => {
            button.setAttribute('aria-pressed', String(buttonIndex === index));
        });
        dashboard.querySelector('[data-cp-source]').textContent =
            client.demo ? 'Demo data for illustrative purposes' : 'Client reporting';
        dashboard.querySelector('[data-cp-client]').textContent = client.name;
        dashboard.querySelector('[data-cp-period]').textContent = ` · ${label || unavailable}`;
        charts.forEach((chart) => renderChart(chart, client, months));
        if (announce) {
            introObserver?.disconnect();
            animatePerformance();
            dashboard.querySelector('[data-cp-status]').textContent =
                `Showing performance for ${client.name}, ${label}.`;
        } else if (introObserver) {
            updatePerformance(0, dashboard.querySelectorAll('.cp-chart-series'));
            introObserver.observe(dashboard);
        } else {
            animatePerformance();
        }
    }

    function renderClients() {
        clients.forEach((client, index) => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = client.name;
            button.addEventListener('click', () => selectClient(index, true));
            item.append(button);
            clientList.append(item);
        });

        if (clients.length) {
            selectClient(0, false);
            return;
        }
        introObserver?.disconnect();
        cancelAnimationFrame(animationFrame);
        metricValues = {};
        updatePerformance(1, []);
        dashboard.querySelector('[data-cp-source]').textContent = 'No client data available';
        dashboard.querySelector('[data-cp-period]').textContent = '';
        const item = document.createElement('li');
        item.textContent = 'No clients added';
        clientList.append(item);
        charts.forEach((chart) => renderChart(chart, {}, []));
    }

    renderClients();
})();
