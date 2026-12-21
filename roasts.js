/* FE Volt reminder lines: the push reminders (sent by .github/remind.js) and the in-app test notification.
   {n} = streak length in days, {d} = days since you last studied. Keep them funny, never actually mean. */
(function (root) {
  const R = {
    // studied yesterday, nothing yet today: the streak is alive but in danger
    risk: {
      t: ['Volt here ⚡', 'Your streak is nervous', 'Ahem.', 'Friendly reminder (it is not friendly)'],
      b: [
        'Your {n}-day streak is running on fumes. One lesson. Two minutes. Go.',
        'You have the internal resistance of a dead battery today. Prove me wrong.',
        "The FE exam doesn't care that you're tired. Neither do I. Lesson time.",
        "Kirchhoff says the current into a node equals the current out. You've put nothing in today.",
        'Your {n}-day streak called. It wants to know if you still love it.',
        "Ohm's law: V = IR. Your motivation is V, your couch is R, and I am currently 0.",
        "I'm not mad. I'm just at a very high potential. Do a lesson.",
        "{n} days in a row and you're going to stop now? Bold. Wrong, but bold.",
      ],
    },
    // late-evening last call, streak still alive
    late: {
      t: ['Last call ⚡', 'Streak emergency', 'This is not a drill'],
      b: [
        'Your {n}-day streak dies at midnight. I will be at the funeral. I will say things.',
        'Midnight is coming and your streak has no surge protection. One lesson.',
        'Two hours left. Your {n}-day streak is flickering like a bad ballast.',
        "Tick tock. A quick lesson now or I tell the PE board you skipped Kirchhoff.",
        'Your streak is in the RC discharge phase. One time constant left. Save it.',
      ],
    },
    // missed 1 or 2 days
    miss1: {
      t: ['Hey. Hi. Remember me?', 'Volt misses you', 'So that happened'],
      b: [
        "You skipped a day. I noticed. The capacitors noticed. Everyone noticed.",
        "Your streak tripped a breaker. Reset it with one lesson.",
        "It's been {d} days. I've been staring at the same Bode plot this whole time.",
        "One missed day is noise. Two is a signal. Don't let it become a waveform.",
        "Phasors don't rotate themselves. Well, they do. But you should be watching.",
      ],
    },
    // missed 3 to 6 days
    miss3: {
      t: ['Volt is concerned', 'Open circuit detected', 'Status: abandoned'],
      b: [
        "{d} days. I've started talking to the transformer. It's a good listener. Unlike you.",
        "Your study habit has an open circuit. Infinite resistance, zero current, zero progress.",
        "I've reread the NCEES Handbook {d} times waiting for you. The index is lovely.",
        "The exam date isn't moving. You, on the other hand, haven't moved in {d} days.",
        "Your skills are decaying faster than an underdamped response. Come back.",
        "I set your spaced-repetition reviews out like snacks. They're getting stale.",
      ],
    },
    // missed a week or more
    miss7: {
      t: ['Is this goodbye?', 'Volt has questions', 'Hello from the void'],
      b: [
        "{d} days. I'm not crying, my electrolytic capacitor is leaking.",
        "I told the other study apps you were busy. They laughed at me. Make it stop.",
        "You've been gone so long your streak is now a historical artifact.",
        "Remember when you wanted to pass the FE? I do. I think about it every day.",
        "I'm grounded and you're not even here to see it. Come back for one lesson.",
        "Your future PE stamp sends its regards. It's getting impatient.",
      ],
    },
    // never studied yet
    fresh: {
      t: ['Volt here ⚡', "Let's go"],
      b: [
        "You installed a study app and then didn't study. Classic. Do one lesson.",
        "Lesson one takes two minutes. I timed it. With an oscilloscope.",
        "Your FE prep is at 0 V. Let's add some potential.",
      ],
    },
  };
  function pick(a, rnd) { return a[Math.floor((rnd || Math.random)() * a.length)]; }
  // kind: one of the keys above; n: streak; d: days missed
  function roast(kind, n, d, rnd) {
    const set = R[kind] || R.risk, f = s => s.replace(/\{n\}/g, n).replace(/\{d\}/g, d);
    return { title: f(pick(set.t, rnd)), body: f(pick(set.b, rnd)) };
  }
  const api = { lines: R, roast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FE_ROASTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
