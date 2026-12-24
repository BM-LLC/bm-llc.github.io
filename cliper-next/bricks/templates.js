/* Brick: studio templates. One entry per video type, all from the Barrington Music house style.
   pieces = what this template can save; parts = what "All overlays" stacks. Billy Malloy gets its own
   file once his look is set. */
(() => {
  const QC = window.QC = window.QC || {};
  const OWNER = 'William Malloy · Owner/Instructor';
  QC.templates = [
    { id: 'wise', name: 'SOUNDwise', pal: 'gold', shape: '169', pieces: ['title', 'tag', 'strip', 'cap', 'end', 'all'], parts: ['tag', 'strip', 'cap'], mark: true,
      tag: 'SOUNDwise', title: 'Lesson title', line2: OWNER, caption: 'Type a caption here', capStyle: 'glow' },
    { id: 'adv', name: 'SOUND advice', pal: 'gold', shape: '169', pieces: ['title', 'tag', 'strip', 'cap', 'end', 'all'], parts: ['tag', 'strip', 'cap'], mark: true,
      tag: 'SOUND advice', title: 'How-to title', line2: OWNER, caption: 'Type a caption here', capStyle: 'pop' },
    { id: 'bio', name: 'Instructor Bio', pal: 'gold', shape: '916', pieces: ['strip', 'cap', 'end', 'all'], parts: ['strip', 'cap'], mark: true,
      tag: '', title: 'Instructor name', line2: 'Instruments taught', caption: 'Type a caption here', capStyle: 'pop' },
    { id: 'play', name: 'Play-Along', pal: 'gold', shape: '169', pieces: ['letter', 'count', 'end', 'all'], parts: ['letter'], mark: false,
      tag: '', title: 'Song title', line2: '', caption: '', capStyle: 'band' },
    { id: 'social', name: 'Social Clip', pal: 'purple', shape: '916', pieces: ['tag', 'cap', 'end', 'all'], parts: ['tag', 'cap'], mark: true,
      tag: 'STUDIO LIFE', title: '', line2: '', caption: 'Type a caption here', capStyle: 'pop' },
    { id: 'portal', name: 'Portal How-To', pal: 'gold', shape: '169', pieces: ['title', 'strip', 'cap', 'end', 'all'], parts: ['strip', 'cap'], mark: true,
      tag: 'Barrington Music', title: 'How-to title', line2: OWNER, caption: 'Type a caption here', capStyle: 'clean' },
    { id: 'recap', name: 'Recap Slides', pal: 'purple', shape: '916', pieces: ['title', 'tag', 'strip', 'end', 'all'], parts: ['tag', 'strip'], mark: true,
      tag: 'RECAP', title: 'Big number', line2: 'What it means', caption: '', capStyle: 'glow', showLine2: true },
    { id: 'trip', name: "Davey's Euro Trip", pal: 'trip', shape: '916', travel: true, pieces: ['title', 'port', 'nye', 'strip', 'cap', 'end', 'all'], parts: ['strip', 'cap'], mark: false,
      tag: 'Barcelona to Rome', title: "Davey's Euro Trip", line2: 'Mediterranean cruise · Dec 2026', port: 'Barcelona', day: 'Day 1', portLine: 'Dec 27 · All aboard',
      year: '2027', nyePlace: 'Villefranche · French Riviera', endText: 'Ciao for now', endLine: 'Barcelona · Sète · Marseille · Villefranche · Livorno · Rome',
      stops: [['Dec 26', 'Off to Barcelona', 'Boston to Barcelona · travel day'], ['Day 1', 'Barcelona', 'Dec 27 · All aboard'], ['Day 2', 'Barcelona', 'Dec 28'],
        ['Day 3', 'Sète', 'Dec 29 · France'], ['Day 4', 'Marseille', 'Dec 30 · France'], ['Day 5', 'Villefranche', "Dec 31 · New Year's Eve on the Riviera"],
        ['Day 6', 'Livorno', 'Jan 1 · Buon anno · Pisa & Florence'], ['Day 7', 'Livorno', 'Jan 2 · Tuscany'], ['Day 8', 'Rome', 'Jan 3 · Civitavecchia · Ciao!']],
      caption: 'Type a caption here', capStyle: 'pop' }
  ];
})();
