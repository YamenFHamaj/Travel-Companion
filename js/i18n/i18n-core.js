import { localizationCache } from './localization-cache.js';
import { getBundle } from './localization-api-client.js';

const valueAt = (object, key) => key.split('.').reduce((value, part) => value && value[part], object);
const interpolate = (value, params) => String(value).replace(/\{(\w+)\}/g, (_, key) => params[key] ?? `{${key}}`);

export class I18n {
  constructor({baseUrl='/api/v1/localization', defaults}) { this.baseUrl=baseUrl; this.defaults=defaults; this.language=localizationCache.language(); this.bundle=null; this.listeners=new Set(); }
  t(key, params={}) { return interpolate(valueAt(this.bundle?.translations, key) ?? valueAt(this.defaults[this.language]?.translations, key) ?? key, params); }
  getLanguage() { return this.language; }
  getDirection() { return this.bundle?.direction || this.defaults[this.language]?.direction || (this.language === 'ar' ? 'rtl' : 'ltr'); }
  formatDate(value, options={dateStyle:'medium'}) { return new Intl.DateTimeFormat(this.language, options).format(new Date(value)); }
  formatNumber(value, options={}) { return new Intl.NumberFormat(this.language, options).format(value); }
  formatCurrency(value, currency) { return new Intl.NumberFormat(this.language, {style:'currency',currency}).format(value); }
  onLanguageChanged(callback) { this.listeners.add(callback); return () => this.listeners.delete(callback); }
  apply(root=document) { root.querySelectorAll('[data-i18n]').forEach(node => node.textContent=this.t(node.dataset.i18n)); root.querySelectorAll('[data-i18n-placeholder]').forEach(node => node.placeholder=this.t(node.dataset.i18nPlaceholder)); root.querySelectorAll('[data-i18n-title]').forEach(node => node.title=this.t(node.dataset.i18nTitle)); root.querySelectorAll('[data-i18n-aria-label]').forEach(node => node.setAttribute('aria-label',this.t(node.dataset.i18nAriaLabel))); document.documentElement.lang=this.language; document.documentElement.dir=this.getDirection(); }
  async initialize() { const cached=localizationCache.read(this.language); this.bundle=cached?.bundle || this.defaults[this.language] || this.defaults.ar; this.apply(); void this.refreshTranslations(); return this; }
  async setLanguage(language) { this.language=language; localizationCache.setLanguage(language); const cached=localizationCache.read(language); this.bundle=cached?.bundle || this.defaults[language] || this.defaults.ar; this.apply(); this.listeners.forEach(listener=>listener(this.language)); void this.refreshTranslations(); }
  async refreshTranslations() { try { const cached=localizationCache.read(this.language); const result=await getBundle(this.baseUrl,this.language,cached?.etag); if (result.notModified) return false; if (!result.bundle?.translations || !result.bundle?.languageCode) return false; this.bundle=result.bundle; localizationCache.write(this.language,{bundle:result.bundle,etag:result.etag,updatedAt:Date.now()}); this.apply(); this.listeners.forEach(listener=>listener(this.language)); return true; } catch { return false; } }
}
