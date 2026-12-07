import { escapeMapHtml } from '../shared/map-contracts.js';

/** Antique Visual Layer: renders map appearance only; it receives map data and does no geographic work. */
export class AntiqueMapRenderer {
  render({container, mapData, stops, selectedStopIndex, language, onStopSelect}) {
    if (!container) return;
    const copy = language === 'ar';
    const selectedStop = selectedStopIndex === null ? null : stops[selectedStopIndex];
    const previousStop = selectedStop && selectedStopIndex > 0 ? stops[selectedStopIndex - 1] : null;
    const label = previousStop ? `${previousStop.name} ← ${selectedStop.name}` : (selectedStop?.name || mapData.target);
    const trail = stops.length ? `<div class="treasure-trail" aria-label="${copy?'مسار محطات اليوم':'Today\'s stop trail'}"><span class="treasure-trail-title">${copy?'خريطة المغامرة':'Adventure trail'}</span><div class="treasure-stops">${stops.map((stop, index) => `<button type="button" class="treasure-stop ${index===selectedStopIndex?'active':''} ${stop.stay?'stay':''}" data-treasure-stop="${index}" title="${escapeMapHtml(stop.name)}"><span>${stop.stay?'🏨':index + 1}</span><b>${escapeMapHtml(stop.name)}</b></button>`).join('<i class="treasure-dash" aria-hidden="true"></i>')}</div></div>` : '';
    container.innerHTML = `<iframe class="google-map-frame" title="${copy?'خريطة Google لموقع الرحلة':'Google map for the trip location'}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapData.embedUrl}"></iframe><div class="google-map-status"><strong>Google Maps</strong><span>${escapeMapHtml(label)}</span>${selectedStop ? `<small>${escapeMapHtml(selectedStop.travelFromPrevious || (copy?'وقت تقديري':'Estimated time'))}</small>` : ''}</div>${trail}`;
    container.querySelectorAll('[data-treasure-stop]').forEach(button => button.addEventListener('click', () => onStopSelect(Number(button.dataset.treasureStop))));
  }
}
