// The Instagram reel of this site. Made with tools/reel/render.mjs
export default {
  url: 'index.html?film', hook: 'One seed for every day\nI have known you', hookTop: 12, bg: '#3c3416', split: .66, ready: w => !!w.site,
  music: { root: 60, scale: 'major', chords: [0, 5, 3, 4], bpm: 96, lead: 'pluck', seed: 53, pad: .55 }, siteSound: .6,
  async play(r) {
    const s = r.win.site; s.again(); s.days(420, 4.4);
    r.code('sunflower.js', `// nature packs seeds at 137.5 degrees\nfor (let day = 0; day < together; day++) {\n  const angle = day * 2.39996;\n  const r = Math.sqrt(day);\n  flower.seed(angle, r);\n}`, 4); await r.wait(3); r.hideHook(); await r.wait(1.4);
    s.show(99); await r.wait(r.short ? 2.6 : 3.4); s.days(1461, r.short ? 3.4 : 5); if (!r.short) { await r.wait(2.4); s.show(364); await r.wait(3.2); s.show(729); await r.wait(3.4); } else { await r.wait(1); s.show(729); await r.wait(2.6); }
    r.code('bloom.js', `flower.bloom();\nseeds.light("Noor");`, 1.2); await r.wait(1);
    r.mark('finale'); s.bloom(); r.full(1.4); await r.wait(1.8); s.write(); await r.wait(r.short ? 4.6 : 6);
    await r.note('Noor,', '1,461 days so far.<br>There is room for more.', 'Yours, Sam', r.short ? 2.8 : 3.8); await r.fade(.5);
  }
};
