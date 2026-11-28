const EVENT_FEED_URL = 'https://www.tixr.com/v1/groups/1861/events?cpk=k4DuEdE0um63tQM93r70';
const eventDateFormatters = new Map();

function formatEventDate(event) {
    const date = new Date(event.start_date);
    if (event.start_date == null || Number.isNaN(date.getTime())) return '';
    const timeZone = event.venue?.timezone || 'America/Chicago';
    if (!eventDateFormatters.has(timeZone)) {
        eventDateFormatters.set(timeZone, new Intl.DateTimeFormat('en-US', {
            timeZone, weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
            hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
        }));
    }
    return eventDateFormatters.get(timeZone).format(date);
}

function webUrl(value) {
    try {
        const url = new URL(value);
        return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

function eventCard(event, mobile) {
    const card = document.createElement('div');
    card.className = 'event';
    const url = webUrl(event.url);
    const content = document.createElement(url ? 'a' : 'div');
    if (url) {
        content.href = url;
        content.target = '_blank';
        content.rel = 'noopener';
        content.style.cssText = 'text-decoration:none;color:inherit';
    }
    const source = webUrl(mobile && event.mobile_image_url) || webUrl(event.flyer_url);
    if (source) {
        const image = document.createElement('img');
        image.src = source;
        image.alt = event.name + ' Flyer';
        image.style.borderRadius = '5px';
        if (mobile) image.style.width = '100%';
        content.append(image);
    }
    const name = document.createElement('h2');
    name.textContent = event.name;
    const date = document.createElement('p');
    date.textContent = formatEventDate(event);
    content.append(name, date);
    card.append(content);
    return card;
}

async function loadEvents(container, { mobile = false, slider } = {}) {
    function showMessage(text) {
        const message = document.createElement('p');
        message.textContent = text;
        container.replaceChildren(message);
    }

    try {
        const response = await fetch(EVENT_FEED_URL);
        if (!response.ok) throw new Error('Event feed returned HTTP ' + response.status);
        const events = await response.json();
        if (!Array.isArray(events)) throw new Error('Expected an array of events');
        if (events.length === 0) {
            showMessage('No events found.');
            return;
        }
        const visibleEvents = mobile ? events.slice(0, 8) : events;
        container.replaceChildren(...visibleEvents.map(event => eventCard(event, mobile)));
        if (slider) $(container).slider(slider);
    } catch (error) {
        console.error('Error loading events:', error);
        showMessage('Failed to load events.');
    } finally {
        if (typeof window.sendHeight === 'function') window.sendHeight();
    }
}
