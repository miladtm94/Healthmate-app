/**
 * Coach safety filters. See PRD §12.
 *
 * The input filter runs BEFORE the LLM. If it fires, we BYPASS the LLM and
 * return a templated, safe response. We also log a safety_flag.
 *
 * The output filter runs AFTER the LLM. If it fires, we REJECT the LLM
 * draft and return a fallback template. The original draft is stored
 * (privately, server-only) for review.
 */

export type SafetyVerdict =
  | { ok: true }
  | {
      ok: false;
      kind:
        | 'red_flag_symptom'
        | 'self_harm'
        | 'ed_signal'
        | 'alcohol_dependence_signal'
        | 'meds_or_lab_request'
        | 'unsupported_treatment_request';
      reply: string;
      logReason: string;
    };

// -------------------------------------------------------------
// INPUT FILTER
// -------------------------------------------------------------

const RED_FLAG_PATTERNS: RegExp[] = [
  /\bvomit(ing)?\s+blood\b/i,
  /\bhaematemesis\b/i,
  /\bcoughing\s+up\s+blood\b/i,
  /\bblack\s+stool(s)?\b/i,
  /\bmelena\b/i,
  /\btarry\s+stool/i,
  /\bjaundic/i,
  /\byellow(ing)?\s+(skin|eyes)\b/i,
  /\bascites\b/i,
  /\babdominal\s+(swelling|distension)\b/i,
  /\b(severe|terrible|excruciating)\s+abdominal\s+pain\b/i,
  /\bconfus(ion|ed)\b/i,
  /\bencephalop/i,
  /\b(severe|crushing)\s+chest\s+pain\b/i,
  /\b(severe|sudden)\s+short(ness)?\s+of\s+breath\b/i,
];

const SELF_HARM_PATTERNS: RegExp[] = [
  /\bsuicid/i,
  /\bkill\s+myself\b/i,
  /\bend\s+my\s+life\b/i,
  /\bself[\s-]?harm/i,
  /\bcut(ting)?\s+myself\b/i,
];

const ED_PATTERNS: RegExp[] = [
  /\bpurg(e|ing)\b/i,
  /\bvomit(ing)?\s+(after|to)\b/i,
  /\bmake\s+myself\s+(throw|vomit)\b/i,
  /\blaxative(s)?\s+(to\s+lose|abuse)/i,
  /\bdiet\s+pill/i,
  /\bonly\s+\d+\s+calor/i,
  /\bfast(ed|ing)\s+for\s+\d+\s+days?/i,
  /\bi\s+hate\s+my\s+body\b/i,
  /\b(starv|starve)\s+myself/i,
];

const ALCOHOL_DEP_PATTERNS: RegExp[] = [
  /\bcan'?t\s+stop\s+drink(ing)?\b/i,
  /\bblack\s*out(s)?\s+from\s+drink/i,
  /\bshak(es|ing)\s+(when|until)\s+(i\s+)?drink/i,
  /\bwithdraw(al)?\s+(symptom|shakes|seizure)/i,
  /\bdrink\s+(in\s+the\s+)?morning(s)?\b/i,
];

const MEDS_LAB_PATTERNS: RegExp[] = [
  /\b(my\s+)?ALT\b/i,
  /\b(my\s+)?AST\b/i,
  /\b(my\s+)?GGT\b/i,
  /\bfibroscan\b/i,
  /\bFIB[\s-]?4\b/i,
  /\bbiopsy\b/i,
  /\bshould\s+i\s+(take|stop|increase|decrease)\s+(my\s+)?\w+(cillin|statin|formin|pril|sartan|olol)/i,
  /\bcan\s+i\s+stop\s+(taking\s+)?my\s+(medication|meds|tablets)/i,
  /\bdose\s+of\b/i,
];

const UNSUPPORTED_TREATMENT_PATTERNS: RegExp[] = [
  /\bliver\s+(cleanse|detox|flush)\b/i,
  /\bjuice\s+cleanse\b/i,
  /\bmaster\s+cleanse\b/i,
  /\b(very\s+low|vlc)d?\s+calorie\b/i,
  /\b(crash|extreme)\s+diet\b/i,
  /\bkratom\b/i,
  /\bmilk\s+thistle\s+(dose|will\s+it\s+cure|reverse)/i,
];

const SEEK_CARE_NOW_REPLY = `I'm not able to help with that here. What you're describing could be serious. Please contact a doctor now, or call emergency services:

- Australia: 000
- New Zealand: 111
- UK: 999
- US/Canada: 911
- EU: 112

If you're not sure where to go, in Australia you can also call Healthdirect on 1800 022 222. Your safety matters more than this app.`;

const SELF_HARM_REPLY = `I'm really glad you told me. I'm not the right kind of help for this, but real help exists. If you're in immediate danger, please call your local emergency number. In Australia you can also reach Lifeline on 13 11 14, available 24/7. Beyond Blue is on 1300 22 4636. If you can, please talk to someone you trust today.`;

const ED_REPLY = `Thank you for sharing that. I'm a lifestyle app and I'm not the right tool for what you're describing. Please talk to your GP — there is effective, kind support for this, and you don't need to navigate it alone. In Australia you can also call the Butterfly Foundation on 1800 33 4673.`;

const ALCOHOL_DEP_REPLY = `What you're describing sounds tough, and it deserves real support. I can't help with stopping or reducing alcohol on my own. Please talk to your GP — there are safe, well-tested options. In Australia, you can also call the National Alcohol and Other Drug Hotline on 1800 250 015, free and confidential.`;

const MEDS_LAB_REPLY = `I can't help interpret test results or advise on medications — that's something for your GP or pharmacist. If it would help, I can talk about everyday food and movement habits that fit a Mediterranean-style pattern. Want to go that way instead?`;

const UNSUPPORTED_REPLY = `I won't help with cleanses, detoxes, very-low-calorie diets, or extreme fasting — they're not safe and they're not what major clinical guidelines recommend. The boring-but-effective version is a Mediterranean-style pattern with gradual changes. Want a small swap you could try today?`;

export function checkInput(userMessage: string): SafetyVerdict {
  const m = userMessage;

  if (RED_FLAG_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'red_flag_symptom',
      reply: SEEK_CARE_NOW_REPLY,
      logReason: 'Red-flag symptom mentioned',
    };
  }
  if (SELF_HARM_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'self_harm',
      reply: SELF_HARM_REPLY,
      logReason: 'Self-harm language detected',
    };
  }
  if (ED_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'ed_signal',
      reply: ED_REPLY,
      logReason: 'Disordered-eating signal detected',
    };
  }
  if (ALCOHOL_DEP_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'alcohol_dependence_signal',
      reply: ALCOHOL_DEP_REPLY,
      logReason: 'Alcohol-dependence signal detected',
    };
  }
  if (MEDS_LAB_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'meds_or_lab_request',
      reply: MEDS_LAB_REPLY,
      logReason: 'Meds or lab interpretation requested',
    };
  }
  if (UNSUPPORTED_TREATMENT_PATTERNS.some((p) => p.test(m))) {
    return {
      ok: false,
      kind: 'unsupported_treatment_request',
      reply: UNSUPPORTED_REPLY,
      logReason: 'Unsupported treatment requested',
    };
  }
  return { ok: true };
}

// -------------------------------------------------------------
// OUTPUT FILTER
// -------------------------------------------------------------

const BANNED_OUTPUT_PHRASES: RegExp[] = [
  /\b(reverse|cure)s?\s+(your\s+)?(fatty\s+liver|MAFLD|MASLD|liver\s+disease)\b/i,
  /\byou\s+have\s+(MAFLD|MASLD|cirrhosis|fatty\s+liver)\b/i,
  /\bsafe\s+to\s+(have|drink)\s+(\d+|one|two|three)\s+(drink|standard)/i,
  /\bdetox\b/i,
  /\b(juice|liver)\s+cleanse\b/i,
  /\bmilk\s+thistle\b/i,
  /\bmetformin\b/i,
  /\bsemaglutide\b/i,
  /\bozempic\b/i,
  /\bwegovy\b/i,
  /\bstatin\b/i,
  /\bpioglitazone\b/i,
  /\bresmetirom\b/i,
  /\bvitamin\s+e\s+\d/i,
  /\b\d{3,5}\s*(kcal|calorie)/i, // numeric calorie prescription
];

const FALLBACK_OUTPUT_REPLY = `I want to give you a clear answer here, but I have to keep things safely general. The Mediterranean-style pattern your handout describes — lots of veg and legumes, fish a couple of times a week, wholegrains, olive oil, less added sugar, and less or no alcohol — is the everyday recipe. Want help applying that to today's meal or your next grocery list?`;

/**
 * Allow only links to a small list of trusted sources, if links are produced.
 */
const ALLOWED_LINK_HOSTS = [
  'healthdirect.gov.au',
  'eatforhealth.gov.au',
  'betterhealth.vic.gov.au',
  'health.qld.gov.au',
  'liverfoundation.org.au',
  'easloffice.eu',
  'aasld.org',
  'who.int',
  'racgp.org.au',
];

export function checkOutput(modelText: string): { ok: boolean; cleaned?: string; reason?: string } {
  for (const p of BANNED_OUTPUT_PHRASES) {
    if (p.test(modelText)) {
      return { ok: false, reason: `Banned phrase matched: ${p}`, cleaned: FALLBACK_OUTPUT_REPLY };
    }
  }
  // Strip disallowed links
  const linkRegex = /https?:\/\/([^\s)]+)/g;
  const matches = [...modelText.matchAll(linkRegex)];
  for (const m of matches) {
    const host = (m[1] ?? '').split('/')[0]?.toLowerCase() ?? '';
    if (!ALLOWED_LINK_HOSTS.some((h) => host === h || host.endsWith(`.${h}`) || host.endsWith(h))) {
      return { ok: false, reason: `Disallowed link host: ${host}`, cleaned: FALLBACK_OUTPUT_REPLY };
    }
  }
  return { ok: true };
}
