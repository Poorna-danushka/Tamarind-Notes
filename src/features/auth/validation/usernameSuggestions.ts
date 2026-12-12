// The login handle uses the same alphabet as the registration validator.
export function usernameSuggestions(name: string): string[] {
  const text = name.trim().toLowerCase();
  if (!text) return [];
  const words = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g);
  const number = Array.from(text).reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)!) % 10000, 17);
  const suffix = String(number).padStart(4, '0');
  if (!words) return ['cook_' + suffix, 'kitchen_' + suffix];
  const stem = words.join('_');
  const fullName = (stem.length >= 3 ? stem : stem + '_cook').slice(0, 20);
  const cookingName = words[0].slice(0, 14) + '_cooks';
  return [fullName, cookingName === fullName ? words[0].slice(0, 15) + '_' + suffix : cookingName];
}
