/**
 * web/src/engines/xyzScorer.ts
 * Google XYZ Bullet Validation Engine with The Qualitative Metric Escape Hatch.
 * Formula: [Action Verb] + [Context/Problem] + [Methodology/Tool] + [Quantified Metric OR Qualitative Escape Hatch]
 */

export interface XYZAnalysis {
  bulletText: string;
  hasActionVerb: boolean;
  actionVerb: string | null;
  hasToolOrMethod: boolean;
  hasQuantifiedMetric: boolean;
  hasQualitativeEscapeHatch: boolean;
  score: number; // 0 to 100
  feedback: string[];
}

// Common active engineering/business impact action verbs
const ACTIVE_ACTION_VERBS = new Set([
  'architected', 'engineered', 'scaled', 'optimized', 'built', 'deployed',
  'restructured', 'standardized', 'analyzed', 'automated', 'delivered',
  'directed', 'commanded', 'programmed', 'spearheaded', 'managed',
  'integrated', 'negotiated', 'formulated', 'aligned', 're-architected',
  'maintained', 'troubleshot', 'configured', 'developed', 'authored'
]);

// Metric detection regex patterns ($, %, RPS, ms, hours, numbers with multipliers)
const METRIC_REGEX = /(\$?\d+(?:\.\d+)?\s*(?:%|k|M|B|RPS|ms|s|hours|days|x|users|endpoints|clients|CVEs)?\b|\[Metric:[^\]]+\])/i;

// Placeholder tag for candidates with qualitative experience
const ESCAPE_HATCH_PLACEHOLDER = /\[Metric:[^\]]+\]/i;

/**
 * Evaluates an experience bullet against the Google XYZ and Qualitative Grounding standards.
 */
export function scoreXYZBullet(bullet: string): XYZAnalysis {
  const cleanBullet = bullet.replace(/^[-*•\s]+/, '').trim();
  const feedback: string[] = [];

  if (!cleanBullet) {
    return {
      bulletText: '',
      hasActionVerb: false,
      actionVerb: null,
      hasToolOrMethod: false,
      hasQuantifiedMetric: false,
      hasQualitativeEscapeHatch: false,
      score: 0,
      feedback: ['Bullet point is empty.'],
    };
  }

  // 1. Detect Action Verb (first word)
  const firstWordMatch = cleanBullet.match(/^[A-Za-z\-]+/);
  const firstWord = firstWordMatch ? firstWordMatch[0].toLowerCase() : '';
  const hasActionVerb = ACTIVE_ACTION_VERBS.has(firstWord) || /^[A-Z][a-z]+ed\b/.test(cleanBullet);
  const actionVerb = firstWordMatch ? firstWordMatch[0] : null;

  if (!hasActionVerb) {
    feedback.push(`Start with a strong past-tense action verb (e.g., "Engineered", "Scaled", "Standardized") instead of "${actionVerb || 'passive phrasing'}".`);
  }

  // 2. Detect Tool, Methodology, or Technology Context
  // Checks for technical keywords, capitalized tools, or methodology indicators (using, via, with, utilizing)
  const hasToolOrMethod = /\b(using|utilizing|via|with|through|in)\b|[A-Z][a-zA-Z0-9+#]+|\b(SQL|API|REST|React|Go|Redis|Kafka|Docker|Kubernetes|AWS|Spring|MySQL|VBA|LMS)\b/i.test(cleanBullet);
  if (!hasToolOrMethod) {
    feedback.push('Specify the exact tool, methodology, or system utilized (e.g. "using Spring Boot and PostgreSQL").');
  }

  // 3. Detect Metric OR Qualitative Escape Hatch
  const hasEscapeHatch = ESCAPE_HATCH_PLACEHOLDER.test(cleanBullet);
  const hasRawMetric = METRIC_REGEX.test(cleanBullet) && !hasEscapeHatch;
  const hasQuantifiedMetric = hasRawMetric;
  const hasQualitativeEscapeHatch = hasEscapeHatch;

  if (!hasQuantifiedMetric && !hasQualitativeEscapeHatch) {
    feedback.push('No measurable metric detected. Add a quantified outcome or insert a bracketed candidate placeholder like "[Metric: specify % improvement or scale]".');
  }

  // Compute composite score
  let score = 0;
  if (hasActionVerb) score += 35;
  if (hasToolOrMethod) score += 30;
  if (hasQuantifiedMetric || hasQualitativeEscapeHatch) score += 35;

  return {
    bulletText: cleanBullet,
    hasActionVerb,
    actionVerb,
    hasToolOrMethod,
    hasQuantifiedMetric,
    hasQualitativeEscapeHatch,
    score,
    feedback,
  };
}
