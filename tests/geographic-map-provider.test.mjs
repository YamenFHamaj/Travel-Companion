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

test('map embed pins the selected stop at its coordinates and leaves the route to a directions link', () => {
  const provider = new DemoGeographicMapProvider();
  const mapData = provider.getMapData({destination:{city:'Surif'}, selectedStop:{name:'Sokho', latitude:31.6789, longitude:35.0012}, previousStop:{name:'Khirbet Qeiyafa', latitude:31.6963, longitude:34.9573}, country:'Palestine'});
  assert.equal(mapData.embedUrl, 'https://www.google.com/maps?q=31.6789,35.0012&z=16&output=embed');
  assert.doesNotMatch(mapData.embedUrl, /saddr|daddr/);
  assert.equal(mapData.directionsUrl, 'https://www.google.com/maps/dir/?api=1&origin=31.6963%2C34.9573&destination=31.6789%2C35.0012');
});

test('map embed searches by name when a stop has no coordinates', () => {
  const provider = new DemoGeographicMapProvider();
  const mapData = provider.getMapData({destination:{city:'يريفان'}, selectedStop:{name:'ساحة الجمهورية'}, country:'أرمينيا'});
  assert.match(mapData.embedUrl, /q=.+&z=15&output=embed$/);
  assert.equal(mapData.directionsUrl, null);
});
