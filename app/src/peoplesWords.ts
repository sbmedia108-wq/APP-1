// The way people really ask, added to the built-in guides' own words.
//
// Found by testing the app as people who are short of patience, who ramble,
// who forget the word for a thing, or who are frightened something has gone
// wrong (scripts/test-personas.ts). Each entry adds:
//   words:  phrases that should lead to this guide
//   boost:  words or phrases that, said anywhere, strongly point to it
//   unless: words that mean it's probably NOT this guide
// Add to this whenever someone's words lead to the wrong place.

export type ExtraWords = { words?: string[]; boost?: string[]; unless?: string[] };

export const PEOPLES_WORDS: Record<string, ExtraWords> = {
  // Emergencies first: these must never be missed.
  "urgent-help": {
    words: ["fallen", "had a fall", "fallen over", "can t get up", "not breathing", "can t breathe", "collapsed", "chest pain", "stroke", "bleeding badly", "unconscious", "need an ambulance", "help quickly"],
    boost: ["fallen", "had a fall", "fell over", "can t get up", "not breathing", "can t breathe", "collapsed", "chest pain", "stroke", "unconscious", "ambulance", "bleeding"],
  },
  "phone-sos": { words: ["emergency button", "sos"] },

  // The TV remote, by its many names. (Not the "remote access" scam.)
  remote: {
    words: ["remote dead", "remote broken", "clicker", "zapper", "doofer", "doofa", "flicker", "the controller", "remote control", "work the telly box", "how to work the telly"],
    boost: ["clicker", "zapper", "doofer", "doofa", "remote control", "tv remote", "remote dead", "remote broken"],
  },
  "safety-remote-access": { unless: ["remote control", "tv remote", "clicker", "zapper", "batteries", "remote dead", "remote broken"] },

  "tv-no-signal": { words: ["not doing anything", "the thing on the wall", "screen gone black", "gone blue", "blue screen", "telly broke"] },
  "tv-apps-loading": { words: ["going round and round", "round and round", "circle going round", "keeps spinning", "spinning circle", "thing for watching films"] },
  "tv-firestick": { boost: ["fire stick", "firestick", "the stick"] },

  "phone-accessibility": { words: ["everything gone massive", "everything is huge", "all gone big", "screen gone massive", "zoomed in", "can t see anything on it", "can t see the screen"], boost: ["massive", "huge", "zoomed in"] },
  "app-home-screen": { words: ["little pictures moved", "icons moved", "apps moved", "moved around", "everything has moved"] },
  "phone-app-missing": {
    words: ["app vanished", "app disappeared", "app gone", "whatsapp vanished", "whatsapp disappeared", "green app disappeared"],
    boost: ["vanished", "disappeared", "has gone"],
    unless: ["photo", "picture", "email", "message", "contact", "channel", "money"],
  },
  charging: { words: ["screen all black on my phone", "screen is black on my phone", "phone screen black", "black screen on my phone", "gone dead", "phone dead", "phone is dead", "battery dead", "won t switch on", "won t come on", "won t turn on", "won t start"], boost: ["won t come on", "won t turn on", "won t switch on", "gone dead", "phone dead", "mobile dead"] },
  "wa-voice-note": { words: ["voice thing", "voice things", "talking message", "record a message", "speak a message"] },
  // "Can't hear" alone could be the telly, a call or a video call: offer those.
  "tv-sound": { words: ["can t hear", "can t hear the telly", "can t hear the tv"] },
  "call-speaker": { words: ["can t hear", "can t hear them on the phone", "can t hear the person"] },
  // People who don't know the words for anything.
  "tv-menu-stuck": {
    words: ["pressed a button telly", "telly all wrong", "writing all over the telly", "writing all over the tv", "can t get rid of it", "don t know what i ve pressed", "pressed something", "pressed the wrong button", "telly gone funny"],
    boost: ["writing all over", "what i ve pressed", "pressed something", "pressed a button", "wrong button", "all wrong"],
    unless: ["photo", "picture", "pictures", "email", "message", "phone"],
  },
  frozen: {
    words: ["gone funny", "phone gone funny", "won t do anything when i touch", "nothing happens when i press", "nothing happens when i touch", "won t respond"],
    boost: ["nothing happens when", "won t do anything", "gone funny"],
    unless: ["telly", "tv", "television", "email", "new tablet"],
  },
  "phone-popups": { words: ["keeps making a noise", "keeps pinging", "keeps beeping", "things popping up", "box came up", "asking me something"], boost: ["making a noise", "keeps beeping", "box came up", "popping up"] },
  "app-install": { words: ["what s an app", "what is an app", "what are apps"], boost: ["what s an app", "what is an app"] },
  "wifi-connect-new": { words: ["get the internet on my phone", "internet on my phone", "put the internet on"], boost: ["get the internet on"] },
  "internet-search": { words: ["go on google", "use google", "look up", "bus times", "find out on the internet"], boost: ["go on google", "look up", "look something up"] },
  "text-size": { words: ["can t see anything on it", "make the phone bigger", "make it bigger", "make the writing bigger"] },
  "verification-code": { words: ["numbers it sends me", "little numbers", "number it texted me", "wants a code"], boost: ["numbers it sends", "little numbers"] },
  "add-contact": { words: ["put someone in my phone", "put a number in my phone", "save a number", "save someone"], boost: ["put someone in my phone", "put a number in"] },
  "answer-call": { words: ["stop it ringing", "couldn t stop it ringing", "answer it when it rings", "how do i answer"], boost: ["stop it ringing"] },
  "text-read": { words: ["get my messages", "see my messages", "read my messages"] },
  "tv-guide": { words: ["work the telly box", "how to work the telly", "use the telly box"] },
  "phone-battery": { words: ["red hot", "phone is hot", "getting hot", "overheating", "battery goes flat"], boost: ["red hot", "overheating", "getting hot"] },
  "send-photo": { words: ["send a video", "send a film", "send a little film", "send a clip"] },
  "photo-print": { words: ["onto paper", "print off", "print out", "photos on paper"], boost: ["onto paper", "print off", "print out"], },
  "call-block": { words: ["not saying anything", "silent calls", "nobody there", "no one there", "keeps phoning", "keeps ringing me"], boost: ["silent call", "not saying anything", "nobody there", "no one there"] },
  password: { words: ["wrong password", "password wrong", "says incorrect password", "password doesn t work"], boost: ["wrong password", "incorrect password"] },
  "contact-edit": { words: ["got a new number", "changed his number", "changed her number", "changed their number", "new number for"] },

  "video-call": { words: ["see the person", "see their face", "face to face", "see each other", "see them when i ring", "on the phone with the picture", "talk with the picture", "see them on the phone"] },
  "wa-video-call": { words: ["see the grandchildren on the phone", "see my grandchildren", "face to face"] },

  "repeat-prescription": { words: ["more medicine", "more of my medicine", "get my medicine", "order my medicine"], boost: ["medicine from the gp", "my medicine"] },

  "whatsapp-message": { words: ["red number on the green app", "red number", "green app", "sent me something on whatsapp", "see it on whatsapp"] },
  "money-send": { words: ["pay back", "pay someone back", "pay my neighbour", "transfer money", "send money", "bank transfer"] },
  "cash-machine": { words: ["insert card", "insert your card", "pin number", "take money out", "get cash out"] },

  // Something has gone wrong: get them to the right "act now" guide.
  "safety-gave-details": {
    words: ["been scammed", "think i ve been scammed", "gave him the numbers", "gave them my details", "gave my details", "told them my pin", "gave my card details", "moved my money"],
    boost: ["been scammed", "gave him", "gave her", "gave them", "told them my", "i gave", "moved my money"],
  },
  "safety-fake-virus": { words: ["been hacked popped up", "says i ve been hacked", "says my phone has a virus", "virus warning"], boost: ["popped up"] },
  "account-hacked": { words: ["got into my email", "got into my account", "someone s got into", "someone got into", "strange messages from me"], boost: ["got into my", "messages from me"] },
  scam: {
    words: ["order i didn t make", "didn t order", "rang about an order", "rang about my account", "said they were from"],
    boost: ["hi mum", "hi dad", "new number", "order i didn t make", "said they were from", "saying she s from", "saying he s from", "click here"],
  },
  "account-google": { words: ["get into my email", "get into my gmail", "locked out of my email", "can t get into my email"] },
};

// Mishearings and spellings to fix before matching (added to the matcher's own).
export const PEOPLES_FIXES: [RegExp, string][] = [
  [/\bwatsapp\b|\bwats app\b|\bwhatsap\b|\bwhat app\b|\bwhats ap\b|\bwhatapp\b/g, "whatsapp"],
  [/\bsub titles\b|\bsubtittles\b|\bsubtitels\b/g, "subtitles"],
  [/\bcontroll\b|\bcontroler\b/g, "control"],
  [/\btelevison\b|\btelivision\b|\btelevsion\b|\btelevisin\b/g, "television"],
  [/\bfroze\b/g, "frozen"],
  [/\bclicker\b|\bzapper\b|\bdoofer\b|\bdoofa\b|\bflicker\b/g, "remote clicker"],
  // "Tablets" from the doctor are medicine, not an iPad.
  [/\b(my|more|take|taking|repeat|order|ordering|need|the doctor s|blood pressure|heart) tablets\b/g, "$1 medicine"],
  [/\btablets from\b/g, "medicine from"],
];
