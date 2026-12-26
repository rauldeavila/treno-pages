// Brazilian IANA zones. A UTC offset alone is shared by many countries.
const brazilZones = new Set([
  'America/Araguaina', 'America/Bahia', 'America/Belem', 'America/Boa_Vista',
  'America/Campo_Grande', 'America/Cuiaba', 'America/Eirunepe', 'America/Fortaleza',
  'America/Maceio', 'America/Manaus', 'America/Noronha', 'America/Porto_Velho',
  'America/Recife', 'America/Rio_Branco', 'America/Santarem', 'America/Sao_Paulo',
  'America/Porto_Acre', 'Brazil/Acre', 'Brazil/DeNoronha', 'Brazil/East', 'Brazil/West'
]);

export function visitorDefaults(timeZone, locale) {
  const regionalZone = timeZone?.includes('/') && !timeZone.startsWith('Etc/');
  const brazilLocale = /^[a-z]{2,3}(?:-[a-z]{4})?-BR(?:-|$)/i.test(locale);
  const inBrazil = regionalZone ? brazilZones.has(timeZone) : brazilLocale;
  return {
    language: inBrazil || /^pt-BR(?:-|$)/i.test(locale) ? 'pt' : 'en',
    email: inBrazil ? 'contato@trenosoftware.com' : 'hello@trenosoftware.com'
  };
}

export function preferredLanguage(saved, fallback) {
  return saved === 'pt' || saved === 'en' ? saved : fallback;
}
