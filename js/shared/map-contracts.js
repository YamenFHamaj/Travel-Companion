export const MAP_THEMES = Object.freeze({ ANTIQUE: 'antique', MODERN: 'modern' });

export const escapeMapHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

export const createMapLocation = ({id, name, latitude, longitude, kind = 'destination'}) => ({
  id, name, latitude: Number(latitude), longitude: Number(longitude), kind
});

export const isCoordinate = value => Number.isFinite(value) && value >= -180 && value <= 180;
