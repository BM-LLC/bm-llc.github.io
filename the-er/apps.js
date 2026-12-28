/* The list on The ER. To add an app: one line here and a picture in art/ (600 x 400).
   mess: what's wrong, in the visitor's words.  name: the app.  er: true lights up the ER at the end of its name.
   id: its name in the tracker (one word, also in the App Numbers plugin).
   go: where it opens. Leave go out and the app sits in the waiting room instead, with nothing to tap. */
window.APPS = [
  { id: 'cliper', mess: 'Make your posts look like you', name: 'clipER', er: true, go: 'https://bm-llc.github.io/cliper-public/', img: 'art/cliper.jpg' },
  { id: 'writersbox', mess: 'A song stuck in your head', name: 'WritersBox', go: 'https://www.barringtonmusicri.com/writersbox/', img: 'art/writersbox.jpg' },
  { id: 'rhodes', mess: 'You need to get away', name: "We Don't Need Rhodes", go: 'https://bm-llc.github.io/we-dont-need-rhodes/', img: 'art/rhodes.svg' },
  { id: 'traveler', mess: 'Your trip is all over the place', name: 'TravelER', er: true, go: 'https://bm-llc.github.io/traveler/', img: 'art/traveler.svg' },
  { mess: 'Life is a lot', name: 'LifeER', er: true },
  { mess: "Haven't posted in weeks", name: 'postER', er: true }
];
