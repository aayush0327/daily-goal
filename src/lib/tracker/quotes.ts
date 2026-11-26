export const QUOTES = [
  "Small steps every day add up to big results.",
  "Discipline is choosing what you want most over what you want now.",
  "You don't have to be extreme, just consistent.",
  "The only bad workout is the one that didn't happen.",
  "Progress, not perfection.",
  "Your body can stand almost anything. It's your mind you have to convince.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Motivation gets you started. Habit keeps you going.",
  "One more done. Keep the streak alive.",
  "Hydrated, fuelled and moving. That's a win.",
  "Strong today, stronger tomorrow.",
  "Every rep, every sip, every step counts.",
  "You showed up. That's what champions do.",
  "Don't count the days, make the days count.",
  "The pain you feel today is the strength you feel tomorrow.",
  "Consistency beats intensity.",
  "Future you is already grateful.",
  "Great things never come from comfort zones.",
  "Done is better than perfect.",
  "Make yourself proud.",
  "Little by little, a little becomes a lot.",
  "You're building a body and a mind that don't quit.",
  "Fall in love with taking care of yourself.",
  "Results happen over time, not overnight.",
  "Take care of your body. It's the only place you have to live.",
  "The hardest part is starting. You already did.",
  "Push yourself, because no one else is going to do it for you.",
  "Good habits are worth being fanatical about.",
  "Win the day.",
  "Keep going. You're doing great.",
]

export function randomQuote(rng: () => number = Math.random): string {
  return QUOTES[Math.floor(rng() * QUOTES.length)]
}

export function statusLine(percent: number): string {
  if (percent >= 100) return "All done today 🎉"
  if (percent >= 50) return "You're almost there 🔥"
  if (percent > 0) return "Good start, keep going"
  return "Let's get started"
}
