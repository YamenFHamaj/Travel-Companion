export const formatDate = (value, language, options) => new Intl.DateTimeFormat(language, options).format(new Date(value));
export const formatNumber = (value, language, options) => new Intl.NumberFormat(language, options).format(value);
export const formatCurrency = (value, language, currency) => new Intl.NumberFormat(language,{style:'currency',currency}).format(value);
