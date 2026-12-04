// Example adapter: a tiny rule-based study-tips assistant.
// In a real project, this file calls the actual feature (e.g. an AI coach endpoint)
// and returns its text output.

const ANSWERS = [
  { match: /focus|concentrat/i, text: "Work in 25-minute blocks with a 5-minute break, and silence notifications." },
  { match: /memor|remember/i, text: "Use spaced repetition: review after 1 day, 3 days, then 1 week." },
  { match: /motivat/i, text: "Set one small goal for today and track a daily streak." },
];

export default async function adapter(input) {
  const hit = ANSWERS.find((a) => a.match.test(input));
  return hit ? hit.text : "I can help with focus, memory or motivation. Which one?";
}
