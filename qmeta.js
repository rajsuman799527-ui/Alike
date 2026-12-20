// Presentation only. Answers still go to the API as the exact option strings, so matching is unchanged.
// Unknown or new questions fall back to a clean default for their type.
export const SECTIONS = ['goals', 'lifestyle', 'interests', 'values', 'personality'];

export const META = {
  q1: { sub: 'Pick the one that feels most like you.', desc: {
    'Chilling at home': 'Cozy, quiet and no plans needed.',
    'Going out and exploring': 'New places, long walks, happy detours.',
    'Partying with friends': 'Loud music and a full group chat.',
    'Learning something new': 'A class, a skill or a good rabbit hole.' } },
  q2: { sub: 'Pick everything that sounds like you.' },
  q3: { sub: 'The one thing you will not compromise on.', desc: {
    Honesty: 'Say it straight, even when it is hard.',
    Humour: 'If we cannot laugh together, what is the point.',
    Respect: 'Space, boundaries and kindness.',
    Loyalty: 'Showing up, every single time.' } },
  q4: { title: 'How social are you?', lo: 'Very quiet', hi: 'Very social', steps: ['Mostly solo time', 'A small, quiet circle', 'Depends on the day', 'Usually out and about', 'Life of the party'] },
  q5: { sub: 'Be honest. It helps us find the right people.', desc: {
    Friendship: 'Real friends to talk to and hang out with.',
    'A partner': 'Someone to build something meaningful with.',
    Both: 'Open to wherever it goes.',
    'Not sure yet': 'Just exploring for now.' } },
  q6: { sub: 'Your playlist says a lot about you.' },
  q7: { deck: true, sub: 'Swipe right on the ones you watch.', cards: {
    Comedy: ['😂', 'Rewatching favourites for the laughs.'], Thriller: ['🕵️', 'Plot twists keep me up at night.'], Romance: ['💞', 'Slow burns and happy endings.'],
    Anime: ['🌸', 'One more episode, always.'], Horror: ['👻', 'Lights off, volume up.'], Documentary: ['🎞️', 'Real stories with real stakes.'], 'Sci-fi': ['🚀', 'Other worlds and big ideas.'] } },
  q8: { sub: 'Your natural body clock.', desc: {
    'Early sleeper': 'In bed early, up before the sun.',
    'A little late': 'Around midnight, give or take.',
    'Night owl': 'The best ideas show up after 1 am.' } },
  q9: { sub: 'What makes you hungry just thinking about it?' },
  q10: { sub: 'What do you keep choosing, again and again?', desc: {
    Career: 'Growth, goals and getting ahead.',
    Family: 'The people who come first.',
    Freedom: 'Living on my own terms.',
    Peace: 'A calm mind and a simple life.',
    Adventure: 'Saying yes to the unknown.' } },
  q11: { sub: 'Where would you go if the tickets were free?', desc: {
    Mountains: 'Fresh air, views and long treks.',
    Beaches: 'Sun, sand and zero schedule.',
    'City trips': 'Food, culture and street corners.',
    'Road trips': 'Playlist on, destination optional.',
    Homebody: 'Home is the best destination.' } },
  q12: { sub: 'How you actually spend your spare hours.' },
  q13: { title: 'Where do you land between introvert and extrovert?', lo: 'Introvert', hi: 'Extrovert', steps: ['I recharge alone', 'On the reserved side', 'A bit of both', 'Fairly outgoing', 'Pure extrovert'] },
  q14: { title: 'Are you a planner or spontaneous?', lo: 'Planner', hi: 'Spontaneous', steps: ['Everything is scheduled', 'Mostly planned', 'A healthy balance', 'Mostly go with the flow', 'Fully spontaneous'] },
  q15: { sub: 'When things get tense, you usually…', desc: {
    'Talk it out directly': 'Say what is wrong and sort it out.',
    'Stay calm and quiet': 'Keep the peace and let it pass.',
    'Take some time first': 'Cool down, then talk.',
    'Joke it off': 'Lighten the mood first.' } },
  q16: { title: 'How important is fitness to you?', lo: 'Not a priority', hi: 'Part of my life', steps: ['Not really my thing', 'Now and then', 'A regular habit', 'Quite important', 'A big part of my life'] },
  q17: { sub: 'No pressure. Dream a little.', desc: {
    'Building my career': 'Levelling up in what I do.',
    'Settled down': 'A home, a partner, a steady rhythm.',
    'Exploring the world': 'Passport full, bags half packed.',
    'Running a business': 'My own idea, my own rules.',
    'Not sure yet': 'Figuring it out as I go.' } },
  q18: { sub: 'Choose your side.', desc: {
    'Dog person': 'Loyal, loud and happy to see you.',
    'Cat person': 'Independent, cozy and a little dramatic.',
    Both: 'All animals are welcome.',
    'No pets': 'Love them from a distance.' } },
  q19: { deck: true, sub: 'Swipe right if it sounds like you.', cards: {
    Sarcastic: ['🙃', 'Dry, quick and a little savage.'], 'Dad jokes': ['🥸', 'Groan-worthy and proud of it.'], Dark: ['🖤', 'Gallows humour with no filter.'],
    'Meme-lover': ['🐸', 'Fluent in internet.'], Silly: ['🤪', 'Goofy for no reason at all.'] } },
  q20: { sub: 'How you show up in the chat.', desc: {
    'Instant replies': 'Phone in hand, always on.',
    'Whenever I can': 'I will get back to you, promise.',
    'Prefer calls': 'Just call me, it is faster.',
    'Night-time chats': 'The best talks happen after dark.' } },
};

export const DECK_COLORS = [
  'linear-gradient(160deg,#dcff4d,#9fd100)', 'linear-gradient(160deg,#ffc08f,#ff7a1f)', 'linear-gradient(160deg,#d6ecff,#86bdf2)',
  'linear-gradient(160deg,#f6d6ff,#c188f2)', 'linear-gradient(160deg,#ffeaa0,#f2bb3a)',
];

// Stable presentation order: goals first, then the rest. Unknown categories go last.
export function orderQuestions(qs) {
  const rank = (c) => { const i = SECTIONS.indexOf(c); return i < 0 ? SECTIONS.length : i; };
  return qs.map((q, i) => ({ q, i })).sort((a, b) => rank(a.q.category) - rank(b.q.category) || a.i - b.i).map((x) => x.q);
}
