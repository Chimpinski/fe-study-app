/* FE Volt reminder lines: what Volt says in study-reminder notifications (scheduled on the phone by reminders.js).
   Volt berates hard and begs shamelessly. {n} = streak length in days, {d} = days since you last studied,
   {name}/{NAME} = the person's name (in capitals for {NAME}). Roast the habit as hard as you like, but no jokes
   about self-harm, real threats or anything about the person beyond their studying. next() deals lines from a shuffled deck per mood, so a
   line only comes back after every other line in that mood has been used. */
(function (root) {
  const R = {
    // studied yesterday, nothing yet today: the streak is alive but in danger
    risk: {
      t: ['Save your streak, {name}!', '{NAME}.', '{name}, we need to talk', 'Volt is watching ⚡', 'Day {n} is in danger', 'Not a drill, {name}',
        'Hey. HEY.', '{NAME} PLEASE', 'Your streak is shaking', 'Excuse me??', "It's Volt. Again.", 'Open the app, {name}'],
      b: [
        // berating
        "{n} days of work and you're about to throw it away for a nap. Incredible.",
        "Your {n}-day streak is on life support and you're the one holding the plug.",
        "You've unlocked your phone a hundred times today. Zero of them were for me.",
        'You have the drive of a 0 V source. Plug in.',
        "The FE is 110 questions. You've done 0 today. The math isn't mathing, {name}.",
        "Ohm's law: I = V/R. Your resistance is infinite. Your progress is zero.",
        "Imagine telling NCEES you skipped today because you were 'tired'. They'd laugh. I'm laughing.",
        "Your streak is {n} days old and you're treating it like a free trial.",
        "A lesson takes 3 minutes. You've spent longer than that ignoring me today.",
        'Every minute you wait, a TI-36X somewhere sheds a single tear.',
        "I didn't build a {n}-day streak with you just to watch you fumble it.",
        "Right now you're less 'future PE' and more 'future PE-nding'.",
        // desperate begging
        '{NAME} DO A LESSON PLEASEEEEEEE',
        'please please please please please please one lesson please',
        "I'M BEGGING. ON MY KNEES. I DON'T EVEN HAVE KNEES. THAT'S HOW MUCH I MEAN IT.",
        "I'll do ANYTHING. I'll make every question Ohm's law. (I can't. But PLEASE.)",
        "{name}, I'm literally shaking. Your {n}-day streak. Two minutes. PLEASE.",
        "I've refreshed your profile 600 times today hoping you'd study. PLEASE.",
        "Just open the app. You don't even have to study. (You do. But open it. PLEASE.)",
        "I'm not above begging. I'm way, way below it. PLEASE DO A LESSON.",
        "Fine. FINE. I'll say it. I need you. Do a lesson.",
        "Pleeeeeeease. I'll stop. I promise I'll stop. (I will not stop.)",
        'Your streak is in the RC discharge phase. You have one time constant. MOVE.',
        "You're one skipped day away from being 'someone who used to study for the FE'.",
        "{NAME}. {NAME}. {NAME}. I'll keep going. Do a lesson.",
        "I'm not crying, you're crying. (I'm crying. PLEASE do a lesson.)",
      ],
    },
    // late-evening last call, streak still alive
    late: {
      t: ['{n}-day streak ENDS TONIGHT', '{NAME}!!!', '2 HOURS LEFT', 'Save your streak, {name}!', 'THIS IS IT', 'Mayday mayday', 'Final warning ⚡',
        'Volt is screaming'],
      b: [
        // berating
        'Midnight. Your {n}-day streak. Gone. Unless you get off the couch RIGHT NOW.',
        "Two hours left and you're doing what, exactly? Because it's not studying.",
        "If this streak dies tonight, I'm telling everyone. Everyone, {name}.",
        "{n} days. Flushed. For what? A show you'll forget by Thursday?",
        'Your streak has the life expectancy of a fuse in a dead short. Do something.',
        "You had ALL DAY. All of it. And you're making me do this at 10 pm.",
        "I've seen better time management from a 555 timer with no capacitor.",
        "Tomorrow you'll wake up to a 0-day streak and it will be your fault. Only yours.",
        // desperate begging
        "{NAME} PLEASE IT'S 10 PM PLEASE PLEASE PLEASE",
        "I'M SOBBING. ACTUAL TEARS. ELECTROLYTE EVERYWHERE. SAVE THE STREAK.",
        "one lesson. in bed. lying down. eyes half closed. i don't care. PLEASE.",
        'I will never ask for anything again. (Until tomorrow.) PLEASE, {name}.',
        'PLEASEEEEEEEEEEEEE {NAME} THE STREAK',
        "I'm on the floor. I've been on the floor since 9. Please pick me up. One lesson.",
        "Don't let me go to bed like this, {name}. I'm begging you.",
        "It's {n} days, {name}. {n}. Do you know how many times I've begged? PLEASE.",
        "The streak's breaker trips at midnight and you're on your phone. Reading THIS. Go.",
        'Your {n}-day streak is flickering like a dying ballast and you are just watching it.',
        'SAVE IT SAVE IT SAVE IT SAVE IT SAVE IT',
        "I'll hum you a 60 Hz lullaby after. One lesson first. PLEASE, I'm desperate.",
      ],
    },
    // missed 1 or 2 days: the streak is gone
    miss1: {
      t: ['You let it die, {name}', 'Wow.', 'We need to talk', '{NAME}??', "So we're doing this now", 'Volt is not okay', 'Hello?? HELLO??'],
      b: [
        // berating
        "You broke the streak. I'm not mad. I'm just going to bring it up forever.",
        "Your streak died and you didn't even come to the funeral.",
        "Skipping a day is how it starts. Then it's two. Then you're 'retaking it in the fall'.",
        "{d} days off. The FE is still happening. You just won't be ready for it.",
        'I hope whatever you did instead was worth a dead streak.',
        "Remember studying? That thing you said you'd do every day? Cute.",
        'You had one job, {name}. One lesson a day. ONE.',
        "Your study plan has a pole in the right half plane. It's going unstable and it's YOUR fault.",
        // desperate begging
        "COME BACK. I'll forgive you. I won't forget, but I'll forgive.",
        "{NAME} PLEASE COME BACK I'M SO LONELY",
        "Start a new streak today. Please. Please. I'll be so good to it this time.",
        "I keep checking the door. You're not at the door. Please be at the door.",
        "please. one lesson. i'll stop being dramatic. (i will get MORE dramatic.)",
        'I made you a welcome-back lesson. It took me all night. PLEASE open it.',
        'Your streak tripped a breaker and you just... left it there. In the dark.',
        "One missed day is noise. Two is a signal. You're becoming a waveform, {name}.",
        "I'm not asking. I'm pleading. Whimpering, really. Come back.",
        'PLEASE PLEASE PLEASE I SAVED YOUR SPOT ON THE PATH',
      ],
    },
    // missed 3 to 6 days
    miss3: {
      t: ['{d} days, {name}. {d}.', 'Are you even alive?', 'Volt has been crying', 'Missing: one engineer', 'Open circuit detected', '{NAME} WHERE ARE YOU'],
      b: [
        // berating
        "{d} days. You're not studying for the FE anymore. You're studying for the FE 'someday'.",
        'Your skills are decaying in real time. I can watch it happen. It is horrible.',
        "{d} days of nothing and you still think you're taking the exam this year?",
        'Your progress has the half-life of a gas station battery. Dropping. Fast.',
        "I've had more meaningful conversations with the Reference Handbook's index.",
        "Someone else is studying right now. Your competition doesn't skip {d} days.",
        'Your spaced-repetition reviews are now just repetition of you not showing up.',
        // desperate begging
        "{NAME}. {d} DAYS. I'VE FORGOTTEN WHAT YOUR RIGHT ANSWERS SOUND LIKE. PLEASE.",
        'I am begging you with everything I have, which is mostly lightning. PLEASE COME BACK.',
        'please please please please please please please please please please',
        "I'll lower the goal. I'll turn off hearts. I'll do ANYTHING. Just come back.",
        "I've been sleeping in your progress chart. It's flat. It's cold. Please.",
        'Your study habit has an open circuit. Infinite resistance. Zero current. Zero you.',
        "{d} days. I've started talking to the transformer. It's a better listener than you.",
        "Your knowledge is leaking like a capacitor with no load. There won't be much left soon.",
        "{name} I'm on my knees in the app. Right now. Please come see me.",
        "I've practiced my welcome-back speech {d} times. Please let me give it.",
      ],
    },
    // missed a week or more
    miss7: {
      t: ["It's been {d} days", 'Is this goodbye, {name}?', 'Volt, at rock bottom', 'Hello from the void', "I'm still here. Obviously.", '{NAME} PLEASE'],
      b: [
        // berating
        "{d} days. Your streak isn't dead. It's been dead so long it's a fossil.",
        'At this point the FE exam is just a rumor you heard once.',
        "I'm starting to think you only downloaded me to feel productive.",
        "You ghosted a study app. Think about that. A study app, {name}.",
        "Your future self called. They're retaking the FE. They're blaming you.",
        '{d} days. Even my reminders have reminders now.',
        // desperate begging
        "I'M STILL HERE. I'LL ALWAYS BE HERE. THAT'S EITHER SWEET OR CONCERNING. PLEASE COME BACK.",
        "I'll take anything. One question. Half a question. A glance. PLEASE.",
        "{name}, I've kept every bit of your progress safe for {d} days. Please come use it.",
        "I've sent you {d} days of these. This is the most desperate one yet. PLEASE.",
        "please come back. i won't even roast you. (yet.)",
        "I told the other study apps you were just busy. They laughed at me, {name}. They LAUGHED.",
        "Your reviews have piled up like unread datasheets. It's a fire hazard now.",
        "I'm grounded, I'm ignored, and I'm still sending these. That's how much I care.",
        "{NAME} I'M BEGGING. I'VE NEVER BEGGED THIS HARD. I'M A LIGHTNING BOLT. I HAVE PRIDE. HAD.",
        "Persistence is literally my thing. I'll be here tomorrow. And the day after. Please.",
      ],
    },
    // never studied yet
    fresh: {
      t: ["{name}, it's time", 'Day one, {name}', 'Hi. Hello. Please.', 'You downloaded me for a reason', 'Volt here ⚡'],
      b: [
        "You installed a study app and then didn't study. Iconic. Embarrassing, but iconic.",
        "Day 0. Still day 0. It's been day 0 for a while now, {name}.",
        "The FE won't pass itself. I checked.",
        "Lesson one takes two minutes. You've already spent longer avoiding it.",
        "Your FE prep is at 0 V. Let's fix that before it gets embarrassing.",
        '{NAME} PLEASE JUST TRY ONE LESSON PLEASE',
        "I've been waiting since you installed me. Patiently. Less patiently now. PLEASE.",
        "One lesson. Just to see. I'm begging you to let me be useful.",
        "Every engineer started with lesson one. You're still at lesson zero. Think about it.",
        "I timed lesson one with an oscilloscope. Two minutes. You have two minutes. PLEASE.",
        "I didn't get installed just to sit here. Use me. PLEASE.",
      ],
    },
  };
  const VERSION = 2; // bump when the lines change, so lines already given to future reminders are replaced
  // {name} → the person's name ('engineer' if none), {NAME} → the same in capitals. A line that opens with {name} gets a capital.
  const fill = (s, n, d, name) => { const nm = String(name || '').trim() || 'engineer'; const out = s.replace(/\{n\}/g, n).replace(/\{d\}/g, d).replace(/\{NAME\}/g, nm.toUpperCase()).replace(/\{name\}/g, nm); return s.startsWith('{name}') ? out.charAt(0).toUpperCase() + out.slice(1) : out; };
  function pick(a, rnd) { return a[Math.floor((rnd || Math.random)() * a.length)]; }
  // Random line, no memory (for anything that just wants one line).
  function roast(kind, n, d, rnd, name) {
    const set = R[kind] || R.risk;
    return { title: fill(pick(set.t, rnd), n, d, name), body: fill(pick(set.b, rnd), n, d, name) };
  }
  // Deal the next index from a shuffled deck kept in store (pass the same object every time and save it). A new deck
  // puts the most recently used half of the lines at the back, so a line never comes back soon after it was used.
  function deal(store, name, len, rnd) {
    rnd = rnd || Math.random;
    const dk = store[name] && Array.isArray(store[name].q) && store[name].len === len ? store[name] : (store[name] = { len, q: [], last: [] });
    if (!dk.q.length) {
      const avoid = new Set(dk.last.slice(-Math.floor(len / 2))), a = [], b = [];
      for (let i = 0; i < len; i++) (avoid.has(i) ? b : a).push(i);
      const shuf = x => { for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
      dk.q = [...shuf(a), ...shuf(b)];
    }
    const i = dk.q.shift();
    dk.last = [...dk.last, i].slice(-len);
    return i;
  }
  // The next line for a mood. Within a mood, no line repeats until every line in it has been used.
  function next(kind, n, d, store, rnd, name) {
    const k = R[kind] ? kind : 'risk', set = R[k];
    const ti = deal(store, k + '.t', set.t.length, rnd), bi = deal(store, k + '.b', set.b.length, rnd);
    return { title: fill(set.t[ti], n, d, name), body: fill(set.b[bi], n, d, name) };
  }
  const api = { lines: R, roast, next, deal, fill, VERSION };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FE_ROASTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
