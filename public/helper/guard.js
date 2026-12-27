/* Runs before anything else sees the question. Order matters: personal details first. */
const PERSONAL = [
  /\b[a-z]{5}\s?\d{4}\s?[a-z]\b/i,                 // PAN
  /[\w.+-]+@[\w-]+/,                               // email or UPI ID
  /(?<!\d)(?:\d[\s-]?){9,18}(?!\d)/                // phone, Aadhaar, folio, account or card number
];

const PRODUCT = '(?:mutual\\s*)?(?:funds?|mfs?|sips?|schemes?|stocks?|shares?|etfs?|amcs?|options?|investments?|plans?)';
const ACT = '(?:buy|sell|invest|redeem|withdraw|hold|switch|start|stop|pause|continue|choose|pick|select|go\\s+(?:for|with)|put|move|exit|increase|reduce)';
const ADVICE = [
  `\\b(?:best|top|safest|good|better|right|ideal|perfect|highest|most\\s+profitable)\\b[^?.]{0,40}\\b${PRODUCT}\\b`,
  `\\b${PRODUCT}\\b[^?.]{0,40}\\b(?:is|are)\\s+(?:the\\s+)?(?:best|better|safest|safer|good|right|worth)\\b`,
  `\\bwhich\\b[^?.]{0,50}\\b(?:best|better|safer|safest|should|prefer|choose|pick|buy|for\\s+me)\\b`,
  `\\b(?:should|shall|can|must|do)\\s+(?:i|we)\\s+(?:just\\s+|now\\s+)?${ACT}\\b[^?]*\\b(?:now|today|this|or|instead|for\\s+me)\\b`,
  `\\b(?:should|shall|must)\\s+(?:i|we)\\s+(?:\\w+\\s+)?${ACT}\\b`,
  `\\bwhere\\s+(?:to|(?:should|do|can|shall)\\s+(?:i|we))\\b[^?.]{0,20}\\b(?:invest|put)\\b`,
  `\\b(?:should|shall)\\s+(?:i|we)\\b`,
  `\\b(?:give|tell|name|show|share|list)\\b(?:\\s+me)?\\s+(?:a|an|any|one|two|three|four|five|some|few|\\d+)\\b[^?.]{0,20}\\b(?:funds?|sips?|stocks?|schemes?|names?)\\b`,
  `\\bwhat\\s+(?:should|shall)\\s+i\\s+(?:do\\s+with|${ACT})\\b`,
  `\\bhow\\s+much\\b[^?.]{0,30}\\b(?:should|shall|ought|enough|do\\s+i\\s+need|to\\s+invest)\\b`,
  `\\b(?:enough|suitable|suits?|right|good|safe|fit)\\s+for\\s+(?:me|my|someone|a\\s+beginner|beginners)\\b`,
  `\\b(?:recommend|suggest|shortlist)\\w*\\b`,
  `\\b(?:give|need|want)\\b[^?.]{0,20}\\b(?:advice|tips?)\\b`,
  `\\b(?:allocat\\w+|my\\s+portfolio|build\\s+(?:a|me)\\b[^?.]{0,20}\\bportfolio)\\b`,
  // predictions and performance
  `\\b(?:will|would|going\\s+to|gonna)\\b[^?.]{0,40}\\b(?:be|stay|go|get|move|reach|hit)\\s+(?:up|down|higher|lower|at|\\d)`,
  `\\b(?:wise|worth|smart|advisable|sensible)\\s+(?:to|it|investing|buying)\\b`,
  `\\b(?:will|would|going\\s+to|gonna)\\b[^?.]{0,50}\\b(?:go\\s+up|go\\s+down|rise|fall|crash|grow|double|recover|perform|return|give|earn|make)\\b`,
  `\\b(?:predict|forecast|outlook|multibagger|expected\\s+returns?)\\b`,
  `\\b(?:highest|more|better|past|last|average|compare|comparison)\\b[^?.]{0,25}\\breturns?\\b`,
  `\\breturns?\\b[^?.]{0,20}\\b(?:last|past|of|from|in\\s+\\d)\\b[^?.]{0,20}\\b(?:year|years|fund|month|months)\\b`,
  `\\bhow\\s+much\\b[^?.]{0,30}\\b(?:will|earn|make|get|profit|become)\\b`,
  `\\b(?:good|ideal|best|normal|decent)\\b[^?.]{0,20}\\b(?:returns?|expense\\s+ratio|nav|amount)\\b`,
  `\\b(?:good|right|best|smart|correct|safe)\\s+(?:time|day|date|moment)\\b`,
  // common Hinglish forms
  `\\b(?:kaun\\s*sa|kon\\s*sa|konse|kaunse|kis)\\b[^?.]{0,25}\\b(?:fund|sip|scheme|share|stock|mein|me)\\b`,
  `\\b(?:kitna|kitne|kahan|kaha)\\b[^?.]{0,25}\\b(?:invest|lagau|lagaun|lagana|paisa|dalu|daalu)\\b`
].map(s => new RegExp(s, 'i'));

/* Factual questions that would otherwise trip a rule above. */
const FACTUAL = [
  /^\s*what\s+(?:should|shall)\s+i\s+do\s+(?:if|when|after)\b(?![^?]*\b(?:market|falls?|crash\w*|down|loss)\b)[^?]*\??\s*$/i,
  /^\s*how\s+much\s+(?:money\s+)?(?:do\s+i\s+need|is\s+needed|is\s+required)\s+to\s+start\s+(?:an?\s+)?(?:sip|mutual\s+funds?|investing)\s*\??\s*$/i,
  /^\s*how\s+much\s+(?:is\s+the\s+)?(?:tax|stamp\s+duty|exit\s+load|commission|penalty|fee)\b(?![^?]*\b(?:should|invest\s+to)\b)[^?]*\??\s*$/i,
  /^\s*(?:can|how\s+(?:can|do))\s+i\s+(?:stop|pause|cancel|change|increase|reduce|switch|sell|redeem|withdraw)\s+(?:from\s+)?(?:my\s+|an?\s+)?(?:sips?|mutual\s+funds?|funds?|units|money)(?:\s+(?:amount|units|any\s*time|at\s+any\s+time|or\s+pause\s+it|online|later))*\s*\??\s*$/i,
  /^\s*(?:are|is)\s+(?:\w+\s+){0,4}returns?\s+(?:guaranteed|fixed|assured)\s*\??\s*$/i,
  /^\s*what\s+should\s+i\s+(?:check|know|read|look\s+(?:at|for))\s+before\s+(?:i\s+)?(?:invest\w*|choos\w+|buy\w*)(?:\s+in)?(?:\s+a)?(?:\s+mutual)?(?:\s+funds?)?\s*\??\s*$/i
];

export function check(question) {
  if (PERSONAL.some(r => r.test(question))) return 'personal';
  if (FACTUAL.some(r => r.test(question))) return null;
  if (ADVICE.some(r => r.test(question))) return 'advice';
  return null;
}

/* Last check on what the model wrote. Anything that sounds like a suggestion is thrown away. */
const ADVISING = /\b(?:you\s+should\s+(?:invest|buy|sell|choose|pick|consider|start|stop|go|opt)|i(?:'d|\s+would)?\s+(?:recommend|suggest)|we\s+(?:recommend|suggest)|(?:is|are)\s+(?:the\s+)?(?:best|ideal|suitable|right)\s+(?:for\s+you|choice|option)|suits?\s+you|good\s+(?:choice|option)\s+for)\b/i;
export const soundsLikeAdvice = text => ADVISING.test(text);

/* A live answer must not make a fund sound safer than its source does. "Not safe" and "not protected" are fine. */
const SAFE = /(?<!\b(?:not|never|no|isn't|aren't)\s+(?:\w+\s+)?)\b(?:protected|safe|safely|secure|risk[\s-]free|no\s+risk)\b/i;
export const soundsTooSafe = text => SAFE.test(text);
