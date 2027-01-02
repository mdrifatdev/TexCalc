// In-app feedback: opens the mail app with a prefilled mail to the
// developer (mdrifatdevs@gmail.com). Ported 1:1 from Flutter v1.0.33
// lib/core/feedback.dart.

export const FEEDBACK_EMAIL = 'mdrifatdevs@gmail.com';

/**
 * Builds the mailto: link. The subject carries the calculator name for
 * error reports, or is a plain feedback subject. Subject follows the
 * current language via `t`.
 */
export function feedbackHref({ calculatorName = null, details = null, t }) {
  const subject = calculatorName == null
    ? t('feedbackSubject')
    : t('feedbackSubjectReport').replaceAll('{name}', calculatorName);
  const bodyParts = [];
  if (calculatorName != null) bodyParts.push(`Calculator: ${calculatorName}`);
  if (details != null && String(details).length > 0) bodyParts.push(`Inputs: ${details}`);
  bodyParts.push('', 'আপনার মন্তব্য / Your feedback:', '');
  const body = bodyParts.join('\n');
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Opens the mail app via a hidden anchor; calls onFail when it cannot. */
export function openFeedback({ calculatorName = null, details = null, t, onFail }) {
  const href = feedbackHref({ calculatorName, details, t });
  try {
    if (typeof document === 'undefined') throw new Error('no document');
    const a = document.createElement('a');
    a.href = href;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    if (onFail) onFail(t('feedbackNoMail'));
  }
}
