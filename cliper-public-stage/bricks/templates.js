/* Brick: Socials templates (public clipER). Original looks for short videos: vertical first, any shape works.
   Every word is editable under Brand, and the colors follow the brand in use. */
(() => {
  const QC = window.QC = window.QC || {};
  const base = { pal: 'purple', shape: '916', pieces: ['head', 'cap', 'end', 'all'], parts: ['head', 'cap'], mark: false, endKind: 'social', endText: 'Follow for more', endLine: '@yourname' };
  QC.templates = [
    { ...base, id: 'hook', name: 'Big Words', look2: 'hook', tag: '', title: 'Wait for the last part', line2: '', caption: 'Type a caption here', capStyle: 'pop' },
    { ...base, id: 'neon', name: 'Glow Sign', look2: 'neon', tag: '', title: 'Late night', line2: 'Session one', caption: 'Type a caption here', capStyle: 'glow' },
    { ...base, id: 'clean', name: 'Minimal', look2: 'clean', tag: '', title: 'How I start my day', line2: 'Day in the life', caption: 'Type a caption here', capStyle: 'clean' },
    { ...base, id: 'tape', name: 'Home Video', look2: 'tape', tag: '', title: 'Summer tape', line2: 'JUL 4  9:41 PM', caption: 'Type a caption here', capStyle: 'band' }
  ];
})();
