/* Brick: studio templates. One entry per video type, all from the Barrington Music house style.
   pieces = what this template can save; parts = what "All overlays" stacks. Billy Malloy gets its own
   file once his look is set. */
(() => {
  const QC = window.QC = window.QC || {};
  const OWNER = 'William Malloy · Owner/Instructor';
  const STUDIO = [
    // Final Cut house style (SOUNDwise/SOUND advice): gold-glow series tag, two-line lower third with the logo badge,
    // faint logo, 108% crop, Teal & Orange at 25%, gold logo end card with phone and site.
    { id: 'wise', name: 'SOUNDwise', pal: 'gold', shape: '169', pieces: ['title', 'tag', 'strip', 'cap', 'end', 'all'], parts: ['tag', 'strip', 'cap'], mark: true,
      markStyle: 'faint', endKind: 'phone', look: true, lookAmt: 0.25, zoom: 1.08,
      tag: 'SOUNDwise', title: 'Lesson title', line2: OWNER, caption: 'Type a caption here', capStyle: 'glow' },
    { id: 'adv', name: 'SOUND advice', pal: 'gold', shape: '169', pieces: ['title', 'tag', 'strip', 'cap', 'end', 'all'], parts: ['tag', 'strip', 'cap'], mark: true,
      markStyle: 'faint', endKind: 'phone', look: true, lookAmt: 0.25, zoom: 1.08,
      tag: 'SOUND advice', title: 'How-to title', line2: OWNER, caption: 'Type a caption here', capStyle: 'pop' },
    // Final Cut bios (Connor/Eliezer): fade in, name lower third in caps, logo bottom left, Teal & Orange at 25%,
    // "Book a lesson with …" end card on the turning gold logo. The intro bumper is a stand-in for the logo clip.
    { id: 'bio', name: 'Instructor Bio', pal: 'gold', shape: '916', pieces: ['title', 'strip', 'cap', 'end', 'all'], parts: ['strip', 'cap'], mark: true,
      titleKind: 'intro', ltStyle: 'name', markStyle: 'bio', endKind: 'book', look: true, lookAmt: 0.25, zoom: 1.08, fadeIn: true,
      tag: '', title: 'Instructor name', line2: 'Guitar · Piano', caption: 'Type a caption here', capStyle: 'pop' },
    // One take of a song: name and song in the lower third, light color, filled to the screen, optional bloopers at the end.
    { id: 'perf', name: 'Performance', pal: 'gold', shape: '916', pieces: ['strip', 'bloop', 'cap', 'end', 'all'], parts: ['strip'], mark: true,
      ltStyle: 'name', markStyle: 'bio', endKind: 'book', look: true, lookAmt: 0.25, zoom: 1.15, fadeIn: true,
      tag: '', title: 'William Malloy', line2: 'Greensleeves · Traditional', endText: 'Book a lesson with Will', caption: '', capStyle: 'pop' },
    { id: 'play', name: 'Studio Play-Along', pal: 'gold', shape: '169', pieces: ['letter', 'count', 'end', 'all'], parts: ['letter'], mark: false,
      tag: '', title: 'Song title', line2: '', caption: '', capStyle: 'band' },
    { id: 'social', name: 'Social Clip', pal: 'purple', shape: '916', pieces: ['tag', 'cap', 'end', 'all'], parts: ['tag', 'cap'], mark: true,
      tag: 'STUDIO LIFE', title: '', line2: '', caption: 'Type a caption here', capStyle: 'pop' },
    { id: 'portal', name: 'Portal How-To', pal: 'gold', shape: '169', pieces: ['title', 'strip', 'cap', 'end', 'all'], parts: ['strip', 'cap'], mark: true, endKind: 'phone',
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
  // the creator + musician set first; his studio templates stay, in their own group, in this copy only
  QC.templates = [...QC.creatorTemplates, ...STUDIO.map(t => ({ ...t, group: 'studio' }))];
})();
