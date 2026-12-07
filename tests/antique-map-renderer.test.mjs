import test from 'node:test';
import assert from 'node:assert/strict';
import { AntiqueMapRenderer } from '../js/visual/antique-map-renderer.js';

test('antique renderer consumes map data without calculating geography', () => {
  const renderer = new AntiqueMapRenderer();
  const container = {innerHTML:'', querySelectorAll:() => []};
  renderer.render({container, mapData:{embedUrl:'https://example.test/map',target:'يريفان'}, stops:[{name:'ساحة الجمهورية',travelFromPrevious:'بداية اليوم'}], selectedStopIndex:null, language:'ar', onStopSelect:() => {}});
  assert.match(container.innerHTML, /google-map-frame/);
  assert.match(container.innerHTML, /خريطة المغامرة/);
});
