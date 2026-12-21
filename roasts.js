/* FE Volt reminder lines: what Volt says in study-reminder notifications (scheduled on the phone by reminders.js).
   Volt roasts, berates and, when that fails, begs. {n} = streak length in days, {d} = days since you last studied.
   Keep them funny and never actually mean about the person. next() deals lines from a shuffled deck per mood, so a
   line only comes back after every other line in that mood has been used. */
(function (root) {
  const R = {
    // studied yesterday, nothing yet today: the streak is alive but in danger
    risk: {
      t: ['Volt here ⚡', 'Your streak is nervous', 'Ahem.', 'Friendly reminder (it is not friendly)', 'Volt, again', 'Quick favor?',
        'Psst', 'A small request', 'Daily check-in', 'Volt is pacing', 'Not to be dramatic', 'Hey you', 'Please read this', 'Knock knock'],
      b: [
        // roasts
        'Your {n}-day streak is running on fumes. One lesson. Two minutes. Go.',
        'You have the internal resistance of a dead battery today. Prove me wrong.',
        "The FE exam doesn't care that you're tired. Neither do I. Lesson time.",
        "Kirchhoff says the current into a node equals the current out. You've put nothing in today.",
        'Your {n}-day streak called. It wants to know if you still love it.',
        "Ohm's law: V = IR. Your motivation is V, your couch is R, and I am currently 0.",
        "I'm not mad. I'm just at a very high potential. Do a lesson.",
        "{n} days in a row and you're going to stop now? Bold. Wrong, but bold.",
        'Today you have the duty cycle of a broken PWM: 0%. Fix it.',
        "Your study plan has a pole in the right half plane. It's going unstable. Intervene.",
        "A {n}-day streak is a lot of stored energy. Don't dump it into a short.",
        'Even a diode lets current through in one direction. Let a lesson through.',
        'Your phone has been on all day. Your brain is in standby. Let\'s swap that.',
        'Somewhere an engineer with a {n}-day streak is studying right now. Be that engineer.',
        // begging
        "Please. I'm begging you. One lesson. I'll stop sending these. (I won't.)",
        "I'm on my knees. Do I have knees? Unclear. But I'm on them.",
        'Just one lesson. Two minutes. I will never ask for anything again. (I will ask tomorrow.)',
        'Pretty please, with a resistor color code on top. Brown, black, orange. That is 10k pleases.',
        "Your {n}-day streak and I have been through so much together. Please don't let it end today.",
        "I'm not desperate. (I am extremely desperate.) One lesson?",
        'I will personally derive every Laplace transform in the Handbook for you. Just open the app.',
        "Please study. I've already told the other study apps you're the reliable one.",
        "I'll be good. I'll stop roasting you. For one whole notification. Please do a lesson.",
        'Five questions. That is all I want. Five. I am a simple bolt with simple needs.',
        "Do a lesson now and the next question might be an easy Ohm's law one. (I can't promise that. Please.)",
        "I've been holding this streak up all day like a pull-up resistor. My arms are tired. Please help.",
        'Do it for me. Do it for the streak. Do it for future you, who has to pass this thing.',
        "I'm sending this with my last few millivolts. Please. One lesson.",
      ],
    },
    // late-evening last call, streak still alive
    late: {
      t: ['Last call ⚡', 'Streak emergency', 'This is not a drill', 'Final warning', 'Volt is panicking', 'Mayday', 'Two hours left', 'URGENT (kind of)'],
      b: [
        // roasts
        'Your {n}-day streak dies at midnight. I will be at the funeral. I will say things.',
        'Midnight is coming and your streak has no surge protection. One lesson.',
        'Two hours left. Your {n}-day streak is flickering like a bad ballast.',
        'Tick tock. A quick lesson now or I tell the PE board you skipped Kirchhoff.',
        'Your streak is in the RC discharge phase. One time constant left. Save it.',
        "It's 10 pm. Your streak's breaker is about to trip. Reset it.",
        'At midnight your {n}-day streak becomes a {n}-day memory. Your call.',
        'The clock is a ramp function and your streak is about to hit the rail.',
        // begging
        "PLEASE. I am begging. It's 10 pm and your {n}-day streak is all I have.",
        "I'm not crying, my capacitor is leaking. Please save the streak. One lesson.",
        "I can't watch. I'm covering my eyes. Tell me when you've done a lesson. Please.",
        'One lesson before bed. I will hum you a lullaby at 60 Hz. Please, please, please.',
        "I've been good all day. I only sent one other notification. Please, the streak.",
        "If the streak dies, I'll have to tell it myself. Don't make me do that. Please.",
        "Lie in bed, open the app, tap five answers. You don't even have to sit up. I'm begging.",
        'One lesson and I go quiet until tomorrow. Deal? Please say deal.',
      ],
    },
    // missed 1 or 2 days
    miss1: {
      t: ['Hey. Hi. Remember me?', 'Volt misses you', 'So that happened', 'Hello? Anyone?', 'Volt is fine (Volt is not fine)', 'Come back', 'About yesterday'],
      b: [
        // roasts
        'You skipped a day. I noticed. The capacitors noticed. Everyone noticed.',
        'Your streak tripped a breaker. Reset it with one lesson.',
        "It's been {d} days. I've been staring at the same Bode plot this whole time.",
        "One missed day is noise. Two is a signal. Don't let it become a waveform.",
        "Phasors don't rotate themselves. Well, they do. But you should be watching.",
        "You took a day off. The FE exam did not. Let's catch up.",
        'A missed day is just a glitch. Two in a row is a design flaw. Patch it today.',
        'Your study signal dropped out. Time for some error correction.',
        // begging
        "Please come back. I'll pretend the missed day never happened. No questions asked.",
        "I'm not mad, I'm just sad. One lesson would make me so happy. Please?",
        'I saved your spot on the path. It is getting cold there without you. Please come back.',
        "I'll start you off with something easy, I swear. Just tap this. Please.",
        "Please. A new streak starts with one lesson, and I've already cleared my schedule.",
        'I left the light on for you. It is an LED, so it is efficient, but still. Please come back.',
        "I've practiced my welcome-back speech. It is short. Please let me give it.",
      ],
    },
    // missed 3 to 6 days
    miss3: {
      t: ['Volt is concerned', 'Open circuit detected', 'Status: abandoned', 'A plea from Volt', 'Is everything okay?', 'Volt, quietly', 'Signal lost'],
      b: [
        // roasts
        "{d} days. I've started talking to the transformer. It's a good listener. Unlike you.",
        'Your study habit has an open circuit. Infinite resistance, zero current, zero progress.',
        "I've reread the NCEES Handbook {d} times waiting for you. The index is lovely.",
        "The exam date isn't moving. You, on the other hand, haven't moved in {d} days.",
        'Your skills are decaying faster than an underdamped response. Come back.',
        "I set your spaced-repetition reviews out like snacks. They're getting stale.",
        "{d} days of zero input. Even a linear system can't make output from that.",
        'Your FE knowledge is leaking like a capacitor with no load. Top it up.',
        // begging
        "I'm begging you. {d} days is a long time for a little lightning bolt to be alone.",
        "Please come back. I'll go easy. You can even turn hearts off in Profile. Please.",
        "I don't need a whole session. One question. Just let me know you're still out there.",
        "I've been practicing being less annoying. See? This is a nice one. Please study.",
        'Please. I miss the sound of you getting a question right. It goes ding. I love the ding.',
        "I'll do anything. I'll even stop saying 'Volt is concerned'. Please open the app.",
        "I wrote you a letter. It's in the app. It's actually a lesson. Please read it.",
      ],
    },
    // missed a week or more
    miss7: {
      t: ['Is this goodbye?', 'Volt has questions', 'Hello from the void', 'Still here', 'One more try', 'Volt, hopeful', 'Long time no see'],
      b: [
        // roasts
        "{d} days. I'm not crying, my electrolytic capacitor is leaking.",
        'I told the other study apps you were busy. They laughed at me. Make it stop.',
        "You've been gone so long your streak is now a historical artifact.",
        'Remember when you wanted to pass the FE? I do. I think about it every day.',
        "I'm grounded and you're not even here to see it. Come back for one lesson.",
        "Your future PE stamp sends its regards. It's getting impatient.",
        '{d} days. Your reviews have piled up like unread datasheets.',
        // begging
        "Please. I'm not giving up on you. I'm a bolt. Persistence is literally my thing.",
        "I'll take anything. One question. Half a question. Please just open the app.",
        "It's been {d} days and I still believe in you. Please let me be right.",
        'I kept your progress safe the whole time. Every bit of it. Please come use it.',
        'No guilt trip this time. Okay, a small one. Please come back for one lesson.',
        "I'm begging, but politely. With a bow. A tiny bow. Please study.",
        "Starting again is easier than you think. I'll be right here. Please.",
      ],
    },
    // never studied yet
    fresh: {
      t: ['Volt here ⚡', "Let's go", 'Day one?', 'Hi! Me again', 'A gentle nudge'],
      b: [
        "You installed a study app and then didn't study. Classic. Do one lesson.",
        'Lesson one takes two minutes. I timed it. With an oscilloscope.',
        "Your FE prep is at 0 V. Let's add some potential.",
        "Every engineer's first lesson was lesson one. Yours is waiting.",
        "Please try one lesson. Just one. If you hate it, I'll (try to) leave you alone.",
        "I've been waiting since you installed me. I'm so excited. Please start. Please.",
        "Day one of a streak is the hardest. Let's get it over with together.",
        "I'm begging you to let me be useful. One lesson. Please.",
      ],
    },
  };
  const fill = (s, n, d) => s.replace(/\{n\}/g, n).replace(/\{d\}/g, d);
  function pick(a, rnd) { return a[Math.floor((rnd || Math.random)() * a.length)]; }
  // Random line, no memory (for anything that just wants one line).
  function roast(kind, n, d, rnd) {
    const set = R[kind] || R.risk;
    return { title: fill(pick(set.t, rnd), n, d), body: fill(pick(set.b, rnd), n, d) };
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
  function next(kind, n, d, store, rnd) {
    const k = R[kind] ? kind : 'risk', set = R[k];
    const ti = deal(store, k + '.t', set.t.length, rnd), bi = deal(store, k + '.b', set.b.length, rnd);
    return { title: fill(set.t[ti], n, d), body: fill(set.b[bi], n, d) };
  }
  const api = { lines: R, roast, next, deal, fill };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FE_ROASTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
