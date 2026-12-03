// Tidewords word list: plain English words a player can find on the tide.
// Kept self-contained so the game never needs the network.
export const WORDS = new Set([
  "sea", "sun", "sky", "wave", "tide", "sand", "shell", "coral", "pearl", "ocean",
  "beach", "storm", "cloud", "rain", "wind", "sail", "ship", "boat", "fish", "whale",
  "shark", "dolphin", "crab", "star", "moon", "light", "stone", "rock", "cliff", "cave",
  "tree", "leaf", "flower", "grass", "forest", "river", "lake", "stream", "mountain", "valley",
  "cat", "dog", "bird", "lion", "tiger", "bear", "wolf", "fox", "deer", "horse",
  "mouse", "rabbit", "snake", "eagle", "owl", "duck", "frog", "bee", "ant", "butterfly",
  "apple", "bread", "cheese", "honey", "sugar", "lemon", "melon", "grape", "peach", "berry",
  "cake", "pie", "soup", "rice", "pasta", "pizza", "coffee", "tea", "milk", "juice",
  "book", "page", "story", "word", "letter", "song", "music", "dance", "game", "play",
  "friend", "family", "happy", "brave", "kind", "smart", "quick", "bright", "gentle", "proud",
  "house", "home", "door", "window", "table", "chair", "lamp", "clock", "key", "garden",
  "road", "bridge", "town", "city", "school", "market", "train", "plane", "car", "bike",
  "red", "blue", "green", "yellow", "orange", "purple", "silver", "golden", "white", "black",
  "big", "small", "tall", "fast", "slow", "strong", "soft", "hard", "warm", "cold",
  "run", "jump", "swim", "climb", "sing", "laugh", "dream", "sleep", "wake", "think",
  "love", "hope", "peace", "joy", "luck", "magic", "brave", "hero", "queen", "king",
  "fire", "water", "earth", "air", "flame", "ember", "smoke", "ash", "ice", "snow",
  "spring", "summer", "autumn", "winter", "morning", "evening", "night", "dawn", "dusk", "noon",
  "island", "harbor", "anchor", "compass", "map", "treasure", "pirate", "captain", "sailor", "voyage",
  "castle", "tower", "dragon", "wizard", "knight", "sword", "shield", "crown", "jewel", "gold",
  "silver", "copper", "iron", "marble", "crystal", "diamond", "ruby", "amber", "jade", "opal",
  "puzzle", "riddle", "secret", "mystery", "adventure", "journey", "quest", "legend", "myth", "tale",
  "apple", "banana", "cherry", "mango", "papaya", "coconut", "almond", "walnut", "peanut", "cashew",
  "turtle", "penguin", "falcon", "raven", "sparrow", "salmon", "trout", "octopus", "jellyfish", "seahorse",
  "meadow", "prairie", "desert", "jungle", "canyon", "glacier", "volcano", "island", "lagoon", "reef",
  "lantern", "candle", "mirror", "picture", "camera", "guitar", "piano", "violin", "drum", "trumpet",
  "doctor", "teacher", "farmer", "baker", "pilot", "singer", "writer", "painter", "runner", "climber",
  "happy", "sunny", "windy", "cloudy", "stormy", "rainy", "snowy", "misty", "foggy", "clear",
  "above", "below", "across", "around", "between", "through", "under", "over", "beside", "behind",
  "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "yes", "no", "and", "the", "for", "with", "from", "into", "upon", "about",
  "time", "day", "week", "month", "year", "hour", "minute", "second", "today", "tonight",
  "hello", "world", "earth", "space", "planet", "comet", "meteor", "galaxy", "nebula", "cosmos",
  "heart", "mind", "soul", "spirit", "courage", "wisdom", "honor", "glory", "victory", "freedom",
  "garden", "kitchen", "bedroom", "bathroom", "balcony", "chimney", "staircase", "corridor", "cellar", "attic",
  "pencil", "paper", "scissors", "glue", "paint", "brush", "canvas", "easel", "sketch", "portrait",
  "soccer", "tennis", "hockey", "baseball", "basket", "golf", "chess", "cards", "dice", "marble",
  "winter", "summer", "autumn", "spring", "season", "weather", "climate", "breeze", "thunder", "lightning",
]);

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// Weighted letter bag: common letters appear more often, so boards stay playable.
const BAG = "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ";

export function randomLetter() {
  return BAG[Math.floor(Math.random() * BAG.length)];
}

export function isWord(text) {
  return text.length >= 3 && WORDS.has(text.toLowerCase());
}

// Can this exact word be spelled from these tiles, each tile used once?
export function canFormWord(word, tiles) {
  const counts = {};
  for (const tile of tiles) counts[tile] = (counts[tile] || 0) + 1;
  for (const ch of word.toUpperCase()) {
    if (!counts[ch]) return false;
    counts[ch] -= 1;
  }
  return true;
}

// First dictionary word the tiles can spell, or null when the board is dead.
export function findPlayableWord(tiles) {
  for (const word of WORDS) {
    if (canFormWord(word, tiles)) return word;
  }
  return null;
}

export function wordBaseScore(text) {
  let sum = 0;
  for (const ch of text.toUpperCase()) sum += LETTER_VALUES[ch] || 1;
  const lengthBonus = text.length >= 7 ? 15 : text.length >= 6 ? 10 : text.length >= 5 ? 5 : 0;
  return sum + lengthBonus;
}
