/* Brick: templates for content creators and musicians. Original looks, vertical first, any shape works.
   Every word is editable under Brand, and the colors follow the brand in use. Both clipER versions use this set. */
(() => {
  const QC = window.QC = window.QC || {};
  const base = { pal: 'purple', shape: '916', pieces: ['head', 'cap', 'end', 'all'], parts: ['head', 'cap'], mark: false, endKind: 'social',
    endText: 'Follow for more', endLine: '@yourname', tag: '', line2: '', caption: 'Type a caption here', capStyle: 'pop' };
  QC.creatorTemplates = [
    { ...base, id: 'hook', name: 'Big Words', look2: 'hook', title: 'Wait for the last part', labels: { title: 'Big words', line2: 'Small line' } },
    { ...base, id: 'pov', name: 'POV', look2: 'pov', title: 'POV: you finally nailed the bridge', capStyle: 'clean', labels: { title: 'Box words' } },
    { ...base, id: 'rank', name: 'Top 3', look2: 'rank', tag: '#3', title: 'Riff of the week', line2: 'Top 3', labels: { tag: 'Number', title: 'What it is', line2: 'Top line' } },
    { ...base, id: 'neon', name: 'Glow Sign', look2: 'neon', title: 'Late night', line2: 'Session one', capStyle: 'glow', labels: { title: 'Sign', line2: 'Under it' } },
    { ...base, id: 'tape', name: 'Session Tape', look2: 'tape', title: 'Day 3 in the studio', line2: 'TAKE 12', capStyle: 'band', labels: { title: 'Title', line2: 'Corner' } },
    { ...base, id: 'single', name: 'New Single', look2: 'release', tag: 'OUT NOW', title: 'Song name', line2: 'Artist name', endText: 'Out now everywhere', labels: { tag: 'Stamp', title: 'Song', line2: 'Artist' } },
    { ...base, id: 'live', name: 'Live Take', look2: 'live', tag: 'LIVE', title: 'Song name', line2: 'Artist name · cover of Original artist', caption: '', labels: { tag: 'Pill', title: 'Song', line2: 'Who and whose song' } },
    { ...base, id: 'lyric', name: 'Lyric Line', look2: 'lyric', title: 'Type one line of your song here', line2: 'Song name', caption: '', labels: { title: 'Lyric', line2: 'Song' } },
    { ...base, id: 'gig', name: 'Gig Night', look2: 'gig', tag: 'FRI 9 PM', title: 'Venue name', line2: 'City', endText: 'See you there', labels: { tag: 'When', title: 'Where', line2: 'City' } },
    { ...base, id: 'clean', name: 'Minimal', look2: 'clean', title: 'How I start my day', line2: 'Day in the life', capStyle: 'clean', hidden: true }, // older projects only
    { ...base, id: 'along', name: 'Play-Along', btn: 'letter', shape: '169', pieces: ['letter', 'count', 'end', 'all'], parts: ['letter'], title: 'Song title', line2: 'Key of G · 92 BPM', caption: '', capStyle: 'band', labels: { title: 'Song', line2: 'Key and tempo' } }
  ];
})();
