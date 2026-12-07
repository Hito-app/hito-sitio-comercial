export const aiMonthly = 25000;

const plans = {
  "ONE": {
    "monthly": 59900,
    "links": {
      "mensual": "2QnJWXi",
      "mensual-ai": "2hhhKnT"
    }
  },
  "TEAM": {
    "monthly": 99900,
    "links": {
      "mensual": "2LAnzKe",
      "mensual-ai": "1AcMBK9"
    }
  },
  "PRO": {
    "monthly": 189900,
    "links": {
      "mensual": "2jmC8XQ",
      "mensual-ai": "2En7dx9"
    }
  }
};

export function offerFor(plan, option) {
  const entry = Object.hasOwn(plans, plan) ? plans[plan] : undefined;
  if (!entry || !Object.hasOwn(entry.links, option)) return null;

  const ai = option === 'mensual-ai';
  return {
    ai,
    amount: entry.monthly + (ai ? aiMonthly : 0),
    url: 'https://mpago.la/' + entry.links[option]
  };
}
