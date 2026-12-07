export const aiMonthly = 25000;

const plans = {
  "ONE": {
    "monthly": 59900,
    "links": {
      "mensual": "2QnJWXi",
      "mensual-ai": "2hhhKnT",
      "anual": "33moxWw",
      "anual-ai": "1rkRvhf"
    }
  },
  "TEAM": {
    "monthly": 99900,
    "links": {
      "mensual": "2LAnzKe",
      "mensual-ai": "1AcMBK9",
      "anual": "2BiUm3m",
      "anual-ai": "2nMCgZB"
    }
  },
  "PRO": {
    "monthly": 189900,
    "links": {
      "mensual": "2jmC8XQ",
      "mensual-ai": "2En7dx9",
      "anual": "12FNuAP",
      "anual-ai": "2ZPhLRv"
    }
  }
};

export function offerFor(plan, option) {
  const entry = Object.hasOwn(plans, plan) ? plans[plan] : undefined;
  if (!entry || !Object.hasOwn(entry.links, option)) return null;

  const annual = option.startsWith('anual');
  const ai = option.endsWith('-ai');
  const billedMonths = annual ? (plan === 'PRO' && ai ? 9 : 10) : 1;
  return {
    annual,
    ai,
    bonusMonths: annual ? 12 - billedMonths : 0,
    amount: (entry.monthly + (ai ? aiMonthly : 0)) * billedMonths,
    url: 'https://mpago.la/' + entry.links[option]
  };
}
