/**
 * Ingredient name matching used by the recommendation engine.
 *
 * Names are compared as sets of whole words, not raw substrings, so that
 * "Salt" does not match "Unsalted Butter" and an empty pantry name does not
 * match every ingredient. A parenthetical part is treated as an alias:
 * "Curd (Yogurt)" matches both "Curd" and "Greek Yogurt".
 */

const singularize = (word: string): string => {
  if (word.length > 4 && word.endsWith('oes')) return word.slice(0, -2); // tomatoes -> tomato
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
};

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(singularize);

/** Returns the word sets for a name and for each parenthetical alias it carries. */
export const nameVariants = (name: string): string[][] => {
  if (!name) return [];
  const variants: string[][] = [];
  const main = tokenize(name.replace(/\([^)]*\)/g, ' '));
  if (main.length) variants.push(main);
  for (const match of name.matchAll(/\(([^)]*)\)/g)) {
    const alias = tokenize(match[1]);
    if (alias.length) variants.push(alias);
  }
  return variants;
};

const isSubset = (small: string[], large: string[]) => small.every(w => large.includes(w));

/** True when every word of the shorter name appears as a whole word in the longer one. */
export const ingredientNamesMatch = (a: string, b: string): boolean => {
  const va = nameVariants(a);
  const vb = nameVariants(b);
  for (const x of va) {
    for (const y of vb) {
      if (x.length <= y.length ? isSubset(x, y) : isSubset(y, x)) return true;
    }
  }
  return false;
};

/**
 * True when `text` mentions the allergen, either as a raw substring or with
 * all of the allergen's words present (singular/plural folded), so
 * "Peanuts" is caught in "Peanut Butter".
 */
export const mentionsAllergen = (text: string, allergen: string): boolean => {
  const a = allergen.toLowerCase().trim();
  if (!a) return false;
  if (text.toLowerCase().includes(a)) return true;
  const allergenWords = tokenize(a);
  const textWords = tokenize(text);
  return allergenWords.length > 0 && isSubset(allergenWords, textWords);
};
