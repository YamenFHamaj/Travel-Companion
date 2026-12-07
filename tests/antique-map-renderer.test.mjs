import test from 'node:test';
import assert from 'node:assert/strict';
import { AntiqueMapRenderer } from '../js/visual/antique-map-renderer.js';

test('antique renderer consumes map data without calculating geography', () => {
  const renderer = new AntiqueMapRenderer();
  const container = {innerHTML:'', querySelectorAll:() => []};
  const stop = {name:'ساحة الجمهورية',travelFromPrevious:'بداية اليوم'};
  renderer.render({container, mapData:{embedUrl:'https://example.test/map',target:'يريفان',stopLocations:[{latitude:40.1772,longitude:44.5126,stopIndex:0,stop}],bounds:{north:40.2,south:40.1,east:44.6,west:44.4}}, stops:[stop], selectedStopIndex:null, language:'ar', onStopSelect:() => {}});
  assert.match(container.innerHTML, /google-map-frame/);
  assert.match(container.innerHTML, /antique-cartography/);
});
