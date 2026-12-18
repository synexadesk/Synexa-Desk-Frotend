// Pure, framework-free routing engine shared by the API (comment ingest + rule
// tests) and anything that needs to explain an AI decision. The classifier is a
// deterministic keyword heuristic standing in for the AI service's
// /classify endpoint until it's wired up.

import type {
  AiDecision,
  AiSettings,
  AiTone,
  CommentIntent,
  CommentPlatform,
  CommentSentiment,
  RoutingRule,
  RuleTestResult,
} from "@/types";
import { RULE_ACTION_META } from "../constants";

interface Classification {
  intent: CommentIntent;
  sentiment: CommentSentiment;
  confidence: number;
}

// Earlier entries win ties, so riskier intents take precedence.
const INTENT_SIGNALS: [Exclude<CommentIntent, "unclear">, RegExp[]][] = [
  ["scam", [/free followers/, /bit\.ly|tinyurl|t\.me\//, /crypto|bitcoin|forex/, /earn \$?\d+|earn money|work from home/, /dm me (to|for) (earn|win|collab)/, /giveaway winner|claim (your )?prize/]],
  ["vulgar", [/\bidiot(s)?\b/, /\bstupid\b/, /\bwtf\b/, /\bcrap\b/, /\bshut up\b/, /\bf+\*+k?\b|\bf\*\*\*/]],
  ["complaint", [/worst/, /terrible|horrible|pathetic/, /disappoint/, /never (again|ordering)/, /poor quality|cheap quality|torn|broken|damaged/, /\bfake\b|\bscammers?\b|fraud/, /refund/, /waste of money/]],
  ["order_issue", [/\border\b/, /#\d{3,}/, /deliver(y|ed)?/, /tracking|parcel|courier|shipping|shipped/, /not (yet )?received|haven'?t received|still waiting/, /\blate\b|delay/, /exchange|return/]],
  ["price", [/\bprice\b|\bpricing\b/, /how much/, /\bcost\b/, /\bpp\b|\bpm\b/, /\brs\.?\b|rupees/, /discount|sale|\boff\b/, /kitn(a|e|y)/]],
  ["question", [/\?/, /\bavailable\b|in stock|restock/, /\bsize(s)?\b/, /\b(do|does|can|will|is|are) (you|it|this|there)\b/, /\b(when|where|how)\b/, /cod\b|cash on delivery/]],
  ["positive", [/love|loved|loving/, /beautiful|gorgeous|stunning|pretty/, /amazing|awesome|perfect|excellent|best/, /\bnice\b|\bgreat\b|\bwow\b/, /😍|❤️|🔥|💛|💚|💗|😻|👏/, /thank(s| you)/]],
];

const POSITIVE_WORDS = /love|beautiful|gorgeous|amazing|awesome|perfect|great|nice|wow|thank|😍|❤️|🔥|💛/;
const NEGATIVE_WORDS = /worst|terrible|bad|disappoint|angry|late|never|broken|fake|poor|waste|not received/;

export function classifyComment(text: string): Classification {
  const normalized = text.toLowerCase();
  const scores = INTENT_SIGNALS.map(([intent, patterns]) => ({
    intent,
    hits: patterns.filter((p) => p.test(normalized)).length,
  }));

  // Stable sort keeps precedence order on ties.
  const ranked = [...scores].sort((a, b) => b.hits - a.hits);
  const [top, runnerUp] = ranked;

  if (!top || top.hits === 0) {
    const words = normalized.split(/\s+/).filter(Boolean).length;
    return { intent: "unclear", sentiment: "neutral", confidence: Math.min(45, 20 + words * 3) };
  }

  // Confidence grows with signal strength and the margin over the runner-up.
  const margin = top.hits - (runnerUp?.hits ?? 0);
  const confidence = Math.min(98, 52 + top.hits * 12 + margin * 8);

  return { intent: top.intent, sentiment: sentimentFor(top.intent, normalized), confidence };
}

function sentimentFor(intent: CommentIntent, text: string): CommentSentiment {
  if (intent === "positive") return "positive";
  if (intent === "complaint" || intent === "vulgar" || intent === "scam") return "negative";
  if (NEGATIVE_WORDS.test(text)) return "negative";
  if (POSITIVE_WORDS.test(text)) return "positive";
  return "neutral";
}

const REPLY_TEMPLATES: Record<AiTone, { positive: string; price: string }> = {
  friendly: {
    positive: "Thank you so much, {name}! 💛 We're so happy you love it!",
    price: "Hi {name}! Thanks for asking 😊 Tap the product tag to see today's price — happy to help with sizing too!",
  },
  professional: {
    positive: "Thank you for your kind words, {name}. We truly appreciate your support.",
    price: "Thank you for your interest, {name}. Current pricing is available via the product tag on this post.",
  },
  casual: {
    positive: "Aww thanks {name}! Glad you're vibing with it 🔥",
    price: "Hey {name}! Price is on the product tag 👆 lmk if you need help!",
  },
};

export function buildReply(kind: "positive" | "price", tone: AiTone, authorName?: string) {
  const template = REPLY_TEMPLATES[tone][kind];
  const first = authorName?.trim().split(" ")[0];
  // Without a name, drop the placeholder and its leading separator ("Hi {name}!" → "Hi!").
  return first ? template.replace("{name}", first) : template.replace(/[ ,]*\{name\}/, "");
}

/** Platform-specific rules beat "all" rules for the same intent. */
function findRule(rules: RoutingRule[], intent: CommentIntent, platform: CommentPlatform) {
  const candidates = rules.filter(
    (r) => r.enabled && r.intent === intent && (r.platform === "all" || r.platform === platform)
  );
  return candidates.find((r) => r.platform === platform) ?? candidates.find((r) => r.platform === "all") ?? null;
}

interface RouteInput {
  text: string;
  platform: CommentPlatform;
  authorName?: string;
  rules: RoutingRule[];
  settings: AiSettings;
}

export function routeComment({ text, platform, authorName, rules, settings }: RouteInput): RuleTestResult {
  const { intent, sentiment, confidence } = classifyComment(text);
  const base = { intent, sentiment, confidence };
  const silent = (reason: string, extra: Partial<AiDecision> = {}): RuleTestResult => ({
    decision: { ...base, action: "needs_review", ruleId: null, reason, ...extra },
    resultingStatus: "new",
    rule: null,
  });

  // 1. Blocked topics always bypass AI replies and go to a human.
  const normalized = text.toLowerCase();
  const blockedTopic = settings.blockedTopics.find((t) => t.trim() && normalized.includes(t.trim().toLowerCase()));
  if (blockedTopic) {
    return {
      decision: {
        ...base,
        action: "escalate",
        ruleId: null,
        blockedTopic,
        reason: `Mentions blocked topic "${blockedTopic}" — AI replies are bypassed and a human is assigned.`,
      },
      resultingStatus: "assigned",
      rule: null,
    };
  }

  // 2. Global confidence floor.
  if (confidence < settings.minConfidence) {
    return silent(`Confidence ${confidence}% is below the global minimum of ${settings.minConfidence}%.`);
  }

  // 3. Matching rule.
  const rule = findRule(rules, intent, platform);
  if (!rule) return silent(`No active rule for intent "${intent}" on ${platform}.`);
  if (confidence < rule.threshold) {
    return silent(`Confidence ${confidence}% is below this rule's threshold of ${rule.threshold}%.`, { ruleId: rule.id });
  }

  // 4. Apply the rule's action.
  let replyText: string | undefined;
  if (rule.action === "public_reply") {
    replyText = buildReply(intent === "price" ? "price" : "positive", settings.tone, authorName);
  }

  return {
    decision: {
      ...base,
      action: rule.action,
      ruleId: rule.id,
      replyText,
      reason: `Rule matched: ${RULE_ACTION_META[rule.action].description}`,
    },
    resultingStatus: RULE_ACTION_META[rule.action].resultingStatus,
    rule,
  };
}
