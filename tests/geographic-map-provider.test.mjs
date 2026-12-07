import test from 'node:test';
import assert from 'node:assert/strict';
import { DemoGeographicMapProvider } from '../js/geographic/demo-geographic-map-provider.js';

test('geographic provider returns Armenia destination coordinates and bounds', () => {
  const provider = new DemoGeographicMapProvider();
  const yerevan = provider.getDestinationCoordinates({id:'yerevan', city:'يريفان'});
  const garni = provider.getDestinationCoordinates({id:'garni', city:'غارني'});
  assert.equal(yerevan.latitude, 40.1792);
  assert.equal(garni.longitude, 44.73);
  const bounds = provider.calculateBounds([yerevan, garni]);
  assert.ok(bounds.north > bounds.south);
  assert.ok(bounds.east > bounds.west);
});

test('geographic provider isolates Google embed URL creation', () => {
  const provider = new DemoGeographicMapProvider();
  const mapData = provider.getMapData({destination:{city:'يريفان',country:'أرمينيا'}, selectedStop:{name:'ساحة الجمهورية'}, previousStop:{name:'سوق فيرنيستاج'}, country:'أرمينيا'});
  assert.match(mapData.embedUrl, /google\.com\/maps/);
  assert.equal(mapData.route.coordinates.length, 2);
});
