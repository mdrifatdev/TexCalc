// Offline textile glossary (Knowledge Base) — ported 1:1 from Flutter
// v1.0.33 lib/core/knowledge_base.dart + kb_terms_a/b/c.dart.
// 249 original concise definitions in Bangla and English.
import terms from './kb-terms.js';

/** One Knowledge Base category (calculator categories + fibres/fabric/general). */
export const kbCategories = [
  { id: 'spinning', titleBn: 'স্পিনিং', titleEn: 'Spinning' },
  { id: 'weaving', titleBn: 'উইভিং', titleEn: 'Weaving' },
  { id: 'knitting', titleBn: 'নিটিং', titleEn: 'Knitting' },
  { id: 'dyeing', titleBn: 'ডাইং', titleEn: 'Dyeing' },
  { id: 'finishing', titleBn: 'ফিনিশিং', titleEn: 'Finishing' },
  { id: 'printing', titleBn: 'প্রিন্টিং', titleEn: 'Printing' },
  { id: 'garments', titleBn: 'গার্মেন্টস', titleEn: 'Garments' },
  { id: 'ttqc', titleBn: 'কোয়ালিটি', titleEn: 'Quality (TTQC)' },
  { id: 'ie', titleBn: 'আই.ই.', titleEn: 'IE' },
  { id: 'fibres', titleBn: 'ফাইবার ও সুতা', titleEn: 'Fibres & Yarns' },
  { id: 'fabric', titleBn: 'ফ্যাব্রিকের ধরন', titleEn: 'Fabric Types' },
  { id: 'general', titleBn: 'সাধারণ', titleEn: 'General' },
];

/** The full glossary, in the same order as the Flutter part files. */
export const knowledgeBaseTerms = terms;

export function kbTermTitle(term, isBn) {
  return isBn ? term.termBn : term.termEn;
}

export function kbTermDefinition(term, isBn) {
  return isBn ? term.definitionBn : term.definitionEn;
}

export function kbCategoryById(id) {
  return kbCategories.find((c) => c.id === id) || null;
}

export function kbCategoryTitle(id, isBn) {
  const cat = kbCategoryById(id);
  if (!cat) return id;
  return isBn ? cat.titleBn : cat.titleEn;
}

/**
 * Case-insensitive substring search over term + definition in BOTH
 * languages: a Bangla query finds Bangla terms, an English query finds
 * English ones, and a word inside a definition matches too.
 */
export function searchKbTerms(query, category = null) {
  const q = String(query ?? '').trim().toLowerCase();
  return knowledgeBaseTerms.filter((t) => {
    if (category && t.category !== category) return false;
    if (q === '') return true;
    return (
      t.termBn.toLowerCase().includes(q) ||
      t.termEn.toLowerCase().includes(q) ||
      t.definitionBn.toLowerCase().includes(q) ||
      t.definitionEn.toLowerCase().includes(q)
    );
  });
}

/** Look up one term by its stable id; null when unknown. */
export function kbTermById(id) {
  return knowledgeBaseTerms.find((t) => t.id === id) || null;
}
