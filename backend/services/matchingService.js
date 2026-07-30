const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

/**
 * Builds a bag-of-words token list from an item's key fields.
 * Category is included as an ObjectId string so it contributes to the
 * vector space as an exact-match signal alongside the free text.
 */
const tokenize = (item) => {
  const text = [item.title, item.description, item.brand, item.color, item.category?.toString()]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
  return text;
};

const buildVector = (tokens, vocabulary) => {
  const counts = {};
  tokens.forEach((t) => {
    counts[t] = (counts[t] || 0) + 1;
  });
  return vocabulary.map((word) => counts[word] || 0);
};

const cosineSimilarity = (vecA, vecB) => {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    magA += vecA[i] ** 2;
    magB += vecB[i] ** 2;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
};

/**
 * Adds a bonus to the text-similarity score for matching structured
 * attributes (category, color, brand) and closeness of dates/locations.
 */
const attributeBonus = (a, b) => {
  let bonus = 0;
  if (a.category?.toString() === b.category?.toString()) bonus += 0.25;
  if (a.color && b.color && a.color.toLowerCase() === b.color.toLowerCase()) bonus += 0.15;
  if (a.brand && b.brand && a.brand.toLowerCase() === b.brand.toLowerCase()) bonus += 0.15;

  const dateA = new Date(a.dateLost || a.dateFound);
  const dateB = new Date(b.dateLost || b.dateFound);
  const daysApart = Math.abs(dateA - dateB) / (1000 * 60 * 60 * 24);
  if (daysApart <= 3) bonus += 0.15;
  else if (daysApart <= 14) bonus += 0.05;

  const locA = a.location?.address?.toLowerCase() || '';
  const locB = b.location?.address?.toLowerCase() || '';
  if (locA && locB) {
    const wordsA = new Set(locA.split(/\s+/));
    const overlap = locB.split(/\s+/).filter((w) => wordsA.has(w)).length;
    if (overlap > 0) bonus += 0.1;
  }

  return bonus;
};

/**
 * Finds candidate matches for a given lost item among found items
 * (or vice versa) using cosine similarity over a shared vocabulary,
 * combined with structured-attribute bonuses. Returns items scoring
 * above the threshold, sorted descending.
 */
const findMatches = async (sourceItem, sourceType, { limit = 10, threshold = 0.2 } = {}) => {
  const targetModel = sourceType === 'LostItem' ? FoundItem : LostItem;
  const candidates = await targetModel
    .find({ status: 'open' })
    .limit(200)
    .populate('category', 'name')
    .lean();

  if (!candidates.length) return [];

  const sourceTokens = tokenize(sourceItem);
  const vocabularySet = new Set(sourceTokens);
  candidates.forEach((c) => tokenize(c).forEach((t) => vocabularySet.add(t)));
  const vocabulary = Array.from(vocabularySet);

  const sourceVector = buildVector(sourceTokens, vocabulary);

  const scored = candidates.map((candidate) => {
    const candidateVector = buildVector(tokenize(candidate), vocabulary);
    const textScore = cosineSimilarity(sourceVector, candidateVector);
    const bonus = attributeBonus(sourceItem, candidate);
    const finalScore = Math.min(textScore + bonus, 1);
    return { item: candidate, score: Number(finalScore.toFixed(3)) };
  });

  return scored
    .filter((s) => s.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

module.exports = { findMatches, cosineSimilarity, tokenize };
