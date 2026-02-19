const vibeSentences = [
  "Main character energy detected 💅✨ — the timeline is obsessed.",
  "You are giving premium aura, no ads, just vibes 🌸😌.",
  "Your glow-up has a glow-up. Stay iconic 🔥🫶.",
  "Bestie, your confidence just raised everyone's Wi‑Fi bars 📶💖.",
  "Today you are 10/10, no notes, straight slay mode 👑⚡.",
  "Your vibe is so immaculate, even Mondays are blushing 🩷🌈.",
  "Soft launch? Nah. You're in full world-tour era 🎤✨.",
  "You walked in and the universe said: serve 💃🌟."
];

const roastSentences = [
  "Your phone battery has more motivation than you right now 🔋😭.",
  "You're buffering in 4K while life is on live stream 🌀📉.",
  "Bestie, that decision was giving expired milk energy 🥛💀.",
  "You said 'new era' but the plot is still in beta 🧪🤡.",
  "Your to-do list saw you and filed a missing person report 📝🚨.",
  "If delulu was a sport, you'd be on the national team 🏅😵.",
  "That outfit is brave... like opening a group project alone 🎒😬.",
  "You brought chaos to a calm room like a typo in production 🧯😅."
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

module.exports = {
  vibeSentences,
  roastSentences,
  pickRandom
};
