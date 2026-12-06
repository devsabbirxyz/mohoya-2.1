/**
 * Single Source of Truth Configuration for Mohuya's 18th Birthday Surprise Website.
 * Every name, date, PIN, text, button label, and photo list lives here so nothing
 * requires touching components to customize.
 */

export interface PhotoItem {
  id: string;
  src: string;
  alt: string;
  crop?: string;
}

export interface PolaroidSlotConfig {
  id: string;
  src: string;
  alt: string;
  caption: string;
  crop?: string;
  desktopLeft: number; // percent
  desktopTop: number;  // percent
  desktopWidth: number; // px
  rotation: number;    // deg
}

export interface TocRowConfig {
  number: string;
  title: string;
  caption: string;
}

export interface ThingAboutConfig {
  number: string;
  title: string;
  caption: string;
}

export interface FiveReasonConfig {
  number: string;
  title: string;
  line: string;
  thumb: string;
}

// Mohuya's 18 real original photographs served from /public/assets/photos/
const PHOTOS = {
  silhouetteSunset: '/assets/photos/mohuya-sunset-silhouette.jpg',
  ribbonCover: '/assets/photos/mohuya-emerald.jpg',
  gardenBlossoms: '/assets/photos/mohuya-follow-me.jpg',
  goldenSunset: '/assets/photos/mohuya-balcony-trees.jpg',
  cozyBook: '/assets/photos/mohuya-jersey-smile.jpg',
  meadowDream: '/assets/photos/mohuya-sunlit-park.jpg',
  blueSaree: '/assets/photos/mohuya-blue-saree.jpg',
  pinkBridge: '/assets/photos/mohuya-pink-bridge.jpg',
  diaryCoverBlue: '/assets/photos/mohuya-diary-cover-blue.jpg',
  roseGate: '/assets/photos/mohuya-rose-gate.jpg',
  roseSeated: '/assets/photos/mohuya-rose-seated.jpg',
  flowerSelfie: '/assets/photos/mohuya-flower-selfie.jpg',
  pinkFlower: '/assets/photos/mohuya-pink-flower.jpg',
  bridgeSmile: '/assets/photos/mohuya-bridge-smile.jpg',
  blueGlance: '/assets/photos/mohuya-blue-glance.jpg',
  blueSeated: '/assets/photos/mohuya-blue-seated.jpg',
  blueBangles: '/assets/photos/mohuya-blue-bangles.jpg',
  blueCute: '/assets/photos/mohuya-blue-cute.jpg',
} as const;

/** Named photo lists per screen — 14 completely unique photos on the flowing Happy Birthday ribbon */
export const ringPhotos: PhotoItem[] = [
  { id: 'ring-01', src: PHOTOS.ribbonCover, alt: 'Mohuya in emerald silk saree with white blossoms', crop: 'object-[50%_18%]' },
  { id: 'ring-02', src: PHOTOS.blueCute, alt: 'Mohuya playful pose in royal blue saree', crop: 'object-[50%_24%]' },
  { id: 'ring-03', src: PHOTOS.pinkFlower, alt: 'Mohuya smiling softly in pink hijab with flower', crop: 'object-[54%_28%]' },
  { id: 'ring-04', src: PHOTOS.gardenBlossoms, alt: 'Mohuya smiling back holding hands in pink saree', crop: 'object-[50%_18%]' },
  { id: 'ring-05', src: PHOTOS.flowerSelfie, alt: 'Mohuya close-up curly hair selfie with cosmos flower', crop: 'object-[50%_20%]' },
  { id: 'ring-06', src: PHOTOS.blueGlance, alt: 'Mohuya golden hour side glance in blue Banarasi saree', crop: 'object-[50%_20%]' },
  { id: 'ring-07', src: PHOTOS.bridgeSmile, alt: 'Mohuya smiling warmly by the bridge railing', crop: 'object-[50%_28%]' },
  { id: 'ring-08', src: PHOTOS.roseGate, alt: 'Mohuya in mauve embroidered dress smiling softly', crop: 'object-[50%_24%]' },
  { id: 'ring-09', src: PHOTOS.blueSeated, alt: 'Mohuya seated gracefully in blue Banarasi saree', crop: 'object-[50%_36%]' },
  { id: 'ring-10', src: PHOTOS.cozyBook, alt: 'Mohuya cozy candid joyful smile', crop: 'object-[50%_32%]' },
  { id: 'ring-11', src: PHOTOS.blueBangles, alt: 'Mohuya admiring bangles in royal blue saree', crop: 'object-[50%_26%]' },
  { id: 'ring-12', src: PHOTOS.roseSeated, alt: 'Mohuya seated portrait in rose embroidered dress', crop: 'object-[50%_16%]' },
  { id: 'ring-13', src: PHOTOS.meadowDream, alt: 'Mohuya in golden sunlit park wearing pink saree', crop: 'object-[50%_36%]' },
  { id: 'ring-14', src: PHOTOS.blueSaree, alt: 'Mohuya looking back with white flowers at sunset', crop: 'object-[50%_18%]' },
];

export const garlandPhotos: PhotoItem[] = ringPhotos;

export const polaroidPhotos: PolaroidSlotConfig[] = [
  { id: 'pol-01', src: PHOTOS.blueCute, alt: 'Mohuya playful cute pose in blue saree', caption: 'Cutie 😊', crop: 'object-[50%_24%]', desktopLeft: 6, desktopTop: 14, desktopWidth: 170, rotation: -5 },
  { id: 'pol-02', src: PHOTOS.flowerSelfie, alt: 'Mohuya close-up selfie with purple cosmos', caption: 'Baddie 😎', crop: 'object-[50%_18%]', desktopLeft: 24, desktopTop: 8, desktopWidth: 160, rotation: 4 },
  { id: 'pol-03', src: PHOTOS.ribbonCover, alt: 'Mohuya in emerald silk saree with white flowers', caption: 'Always You 🫶', crop: 'object-[50%_18%]', desktopLeft: 41, desktopTop: 16, desktopWidth: 185, rotation: -3 },
  { id: 'pol-04', src: PHOTOS.bridgeSmile, alt: 'Mohuya smiling warmly by the bridge', caption: 'My Sunshine ☀️', crop: 'object-[50%_28%]', desktopLeft: 60, desktopTop: 7, desktopWidth: 165, rotation: 6 },
  { id: 'pol-05', src: PHOTOS.blueGlance, alt: 'Mohuya golden hour portrait in royal blue saree', caption: 'Pure Magic ✨', crop: 'object-[50%_20%]', desktopLeft: 78, desktopTop: 15, desktopWidth: 175, rotation: -6 },
  { id: 'pol-06', src: PHOTOS.gardenBlossoms, alt: 'Mohuya holding hands looking back smiling', caption: 'Forever Mine 💗', crop: 'object-[50%_18%]', desktopLeft: 10, desktopTop: 52, desktopWidth: 180, rotation: 5 },
  { id: 'pol-07', src: PHOTOS.pinkFlower, alt: 'Mohuya in pastel pink hijab with red flower', caption: 'Little Moments 🌸', crop: 'object-[54%_28%]', desktopLeft: 29, desktopTop: 46, desktopWidth: 160, rotation: -4 },
  { id: 'pol-08', src: PHOTOS.blueSeated, alt: 'Mohuya seated gracefully in royal blue saree', caption: 'My Favorite 🤍', crop: 'object-[50%_36%]', desktopLeft: 49, desktopTop: 55, desktopWidth: 190, rotation: 3 },
  { id: 'pol-09', src: PHOTOS.roseGate, alt: 'Mohuya smiling in mauve embroidered dress', caption: 'Moho 🦋', crop: 'object-[50%_24%]', desktopLeft: 68, desktopTop: 50, desktopWidth: 170, rotation: -5 },
  { id: 'pol-10', src: PHOTOS.blueBangles, alt: 'Mohuya looking softly at her bangles', caption: 'Mine 💞', crop: 'object-[50%_26%]', desktopLeft: 84, desktopTop: 56, desktopWidth: 150, rotation: 7 },
];

/** 12 completely unique photos for the 3D Starfield Photo World */
export const magazinePhotos: PhotoItem[] = [
  { id: 'mag-01', src: PHOTOS.ribbonCover, alt: 'Mohuya emerald saree portrait', crop: 'object-[50%_18%]' },
  { id: 'mag-02', src: PHOTOS.blueCute, alt: 'Mohuya playful cute smile in blue saree', crop: 'object-[50%_24%]' },
  { id: 'mag-03', src: PHOTOS.pinkFlower, alt: 'Mohuya pastel pink hijab with hibiscus', crop: 'object-[54%_28%]' },
  { id: 'mag-04', src: PHOTOS.gardenBlossoms, alt: 'Mohuya holding hands smiling back', crop: 'object-[50%_18%]' },
  { id: 'mag-05', src: PHOTOS.blueGlance, alt: 'Mohuya golden afternoon blue saree portrait', crop: 'object-[50%_20%]' },
  { id: 'mag-06', src: PHOTOS.flowerSelfie, alt: 'Mohuya curly hair selfie with purple cosmos', crop: 'object-[50%_20%]' },
  { id: 'mag-07', src: PHOTOS.bridgeSmile, alt: 'Mohuya smiling in pink hijab by the bridge', crop: 'object-[50%_28%]' },
  { id: 'mag-08', src: PHOTOS.roseGate, alt: 'Mohuya in mauve rose embroidered dress', crop: 'object-[50%_24%]' },
  { id: 'mag-09', src: PHOTOS.blueSeated, alt: 'Mohuya seated gracefully in Banarasi saree', crop: 'object-[50%_36%]' },
  { id: 'mag-10', src: PHOTOS.blueBangles, alt: 'Mohuya admiring bangles at golden hour', crop: 'object-[50%_26%]' },
  { id: 'mag-11', src: PHOTOS.roseSeated, alt: 'Mohuya seated softly in rose embroidered dress', crop: 'object-[50%_16%]' },
  { id: 'mag-12', src: PHOTOS.cozyBook, alt: 'Mohuya candid joyful smile', crop: 'object-[50%_32%]' },
];

/** 15 completely unique photos for the Diary Heart Mosaic (zero repeats!) */
export const heartPhotos: PhotoItem[] = [
  { id: 'hrt-01', src: PHOTOS.ribbonCover, alt: 'Mohuya heart mosaic 1', crop: 'object-[50%_18%]' },
  { id: 'hrt-02', src: PHOTOS.blueCute, alt: 'Mohuya heart mosaic 2', crop: 'object-[50%_24%]' },
  { id: 'hrt-03', src: PHOTOS.pinkFlower, alt: 'Mohuya heart mosaic 3', crop: 'object-[54%_28%]' },
  { id: 'hrt-04', src: PHOTOS.gardenBlossoms, alt: 'Mohuya heart mosaic 4', crop: 'object-[50%_18%]' },
  { id: 'hrt-05', src: PHOTOS.flowerSelfie, alt: 'Mohuya heart mosaic 5', crop: 'object-[50%_20%]' },
  { id: 'hrt-06', src: PHOTOS.blueGlance, alt: 'Mohuya heart mosaic 6', crop: 'object-[50%_20%]' },
  { id: 'hrt-07', src: PHOTOS.bridgeSmile, alt: 'Mohuya heart mosaic 7', crop: 'object-[50%_28%]' },
  { id: 'hrt-08', src: PHOTOS.roseGate, alt: 'Mohuya heart mosaic 8', crop: 'object-[50%_24%]' },
  { id: 'hrt-09', src: PHOTOS.blueSeated, alt: 'Mohuya heart mosaic 9', crop: 'object-[50%_36%]' },
  { id: 'hrt-10', src: PHOTOS.blueBangles, alt: 'Mohuya heart mosaic 10', crop: 'object-[50%_26%]' },
  { id: 'hrt-11', src: PHOTOS.roseSeated, alt: 'Mohuya heart mosaic 11', crop: 'object-[50%_16%]' },
  { id: 'hrt-12', src: PHOTOS.cozyBook, alt: 'Mohuya heart mosaic 12', crop: 'object-[50%_32%]' },
  { id: 'hrt-13', src: PHOTOS.meadowDream, alt: 'Mohuya heart mosaic 13', crop: 'object-[50%_36%]' },
  { id: 'hrt-14', src: PHOTOS.pinkBridge, alt: 'Mohuya heart mosaic 14', crop: 'object-[50%_20%]' },
  { id: 'hrt-15', src: PHOTOS.blueSaree, alt: 'Mohuya heart mosaic 15', crop: 'object-[50%_18%]' },
];

export const chatAvatar: string = PHOTOS.ribbonCover;

export const contentConfig = {
  // Core Identity & Gate
  name: 'Mohuya',
  nickname: 'Moho',
  pin: '1122',
  age: 18,
  birthdayDate: '2026-12-19T00:00:00',

  // Named Photo Collections
  ringPhotos,
  garlandPhotos,
  polaroidPhotos,
  magazinePhotos,
  heartPhotos,
  chatAvatar,

  // Audio Settings
  audio: {
    songFile: '',
    songTitle: 'Birthday Song for Mohuya',
    artist: 'Made with love · Acoustic Piano',
    coverArt: PHOTOS.ribbonCover,
  },

  // Screen 1: Intro
  intro: {
    subtitle: 'Something special is waiting for you',
    buttonLabel: 'Open Your Surprise',
    topStripPhotos: [
      { id: 'ts-1', src: PHOTOS.ribbonCover, alt: 'Mohuya in emerald silk saree', crop: 'object-[50%_18%]' },
      { id: 'ts-2', src: PHOTOS.blueGlance, alt: 'Mohuya golden hour glance in blue saree', crop: 'object-[50%_20%]' },
      { id: 'ts-3', src: PHOTOS.flowerSelfie, alt: 'Mohuya curly hair selfie with purple cosmos', crop: 'object-[50%_20%]' },
      { id: 'ts-4', src: PHOTOS.gardenBlossoms, alt: 'Mohuya holding hands smiling back', crop: 'object-[50%_18%]' },
      { id: 'ts-5', src: PHOTOS.roseGate, alt: 'Mohuya smiling in mauve embroidered dress', crop: 'object-[50%_24%]' },
      { id: 'ts-6', src: PHOTOS.bridgeSmile, alt: 'Mohuya smiling by the bridge', crop: 'object-[50%_28%]' },
    ] as PhotoItem[],
    bottomStripPhotos: [
      { id: 'bs-1', src: PHOTOS.pinkFlower, alt: 'Mohuya in pastel pink hijab with flower', crop: 'object-[54%_28%]' },
      { id: 'bs-2', src: PHOTOS.blueCute, alt: 'Mohuya playful cute smile in blue saree', crop: 'object-[50%_24%]' },
      { id: 'bs-3', src: PHOTOS.meadowDream, alt: 'Mohuya in sunlit park', crop: 'object-[50%_36%]' },
      { id: 'bs-4', src: PHOTOS.blueSeated, alt: 'Mohuya seated gracefully in blue saree', crop: 'object-[50%_36%]' },
      { id: 'bs-5', src: PHOTOS.roseSeated, alt: 'Mohuya seated in rose embroidered dress', crop: 'object-[50%_16%]' },
      { id: 'bs-6', src: PHOTOS.blueBangles, alt: 'Mohuya looking softly at bangles', crop: 'object-[50%_26%]' },
    ] as PhotoItem[],
  },

  // Screen 2: Lock Screen
  lock: {
    heading: 'Enter Passcode',
    subheading: 'A private birthday surprise for Mohuya',
    errorText: 'Incorrect passcode. Try again.',
    hintLabel: '4-digit private code',
    backdropPhoto: PHOTOS.blueSaree,
  },

  // Brush Reveal ("Wishing you the best day / Happy Birthday")
  brushRevealPhoto: PHOTOS.pinkBridge,

  // Screen 3: Curtain Screen (untouched)
  curtain: {
    title: "Mohuya's Birthday",
    subtitle: 'forever yours, made with all my love for Moho ♥',
    scrollHint: 'Scroll down to curtain call',
    buttonLabel: 'Open Curtain',
  },

  // Screen 4: Age Screen (only hand-off button updated per Section 10)
  ageScreen: {
    silhouettePhoto: PHOTOS.silhouetteSunset,
    tapPrompt: 'Tap the number to light the spark',
    celebrationLine: 'Welcome to 18, Mohuya',
    storyButtonLabel: 'Story →',
  },

  // Screen 4.5: Interactive Birthday Cake & Candle Blow Video (first 5 seconds)
  cakeScreen: {
    videoSrc: '/assets/cake-blow.mp4',
    clipDurationSec: 5,
    kicker: '18TH BIRTHDAY WISH',
    title: 'Make a Wish, Mohuya',
    banglaPrompt: 'চোখ বন্ধ করে একটা সুন্দর উইশ করো ✨',
    blowingHint: 'Making a birthday wish…',
    doneTitle: 'May Every Dream Come True, Moho',
    doneBangla: 'শুভ ১৮তম জন্মদিন! তোমার সব স্বপ্ন পূরণ হোক 💛',
    nextButtonLabel: 'Continue to Your Surprise',
    replayButtonLabel: 'Replay',
  },

  // Screen A: Happy Birthday Page (Ring + Garland)
  happyBirthday: {
    headingLine1: 'Happy',
    headingLine2: 'Birthday',
    headingLine3: 'Mohuya',
    wishesParagraph:
      'Wishing you a day filled with warm laughter, gentle surprises, and all the happiness your heart can hold. Turning 18 looks luminous on you, Moho—may this new chapter bring you endless joy, quiet magic, and unforgettable memories.',
    ringHint: 'Tap the ring',
    ringNudgeHint: 'Tap the ring first',
    garlandHint: 'Hover or tap any hanging photo to bring it to color',
    buttonLabel: 'Step to the Polaroid Wall →',
  },

  // Screen B: Polaroid Wall
  polaroidWall: {
    wallHeading: 'Moments I keep forever',
    messageTime: '9:41',
    messageStatus: 'এখন · ভালোবাসার নোট',
    messageText:
      'প্রজাপতির মতোই হঠাৎ একদিন তুমি আমার জীবনে এলে, আর আমার পুরো পৃথিবীটা রঙিন করে দিলে। শুভ জন্মদিন, মোহো! 🦋💗',
    butterflyNotes: [
      {
        id: 'bf-1',
        color: '#F28C28',
        wingLight: '#F7B267',
        stroke: '#C9640E',
        left: 53,
        top: 20,
        text: 'প্রজাপতির মতোই হঠাৎ একদিন তুমি আমার জীবনে এলে, আর আমার পুরো পৃথিবীটা রঙিন করে দিলে। শুভ জন্মদিন, মোহো! 🦋💗',
      },
      {
        id: 'bf-2',
        color: '#EC4899',
        wingLight: '#F9A8D4',
        stroke: '#9D174D',
        left: 19,
        top: 32,
        text: 'তোমার একটা হাসিই আমার সারাদিনের সব ক্লান্তি মুছে দেওয়ার জন্য যথেষ্ট। জন্মদিনের অনেক অনেক ভালোবাসা! ❤️',
      },
      {
        id: 'bf-3',
        color: '#38BDF8',
        wingLight: '#BAE6FD',
        stroke: '#0369A1',
        left: 74,
        top: 34,
        text: 'হাজারো ভিড়ের মাঝেও আমার চোখ শুধু তোমাকেই খোঁজে। সারাজীবন এভাবেই পাশে থেকো, প্রিয়। শুভ জন্মদিন! 🌸✨',
      },
      {
        id: 'bf-4',
        color: '#A855F7',
        wingLight: '#E9D5FF',
        stroke: '#6B21A8',
        left: 36,
        top: 76,
        text: 'তুমি আমার জীবনের সবচেয়ে সুন্দর অধ্যায়, যাকে আমি প্রতিদিন নতুন করে ভালোবাসি। শুভ ১৮তম জন্মদিন, মহুয়া! 💕',
      },
      {
        id: 'bf-5',
        color: '#F59E0B',
        wingLight: '#FDE68A',
        stroke: '#B45309',
        left: 86,
        top: 74,
        text: 'প্রজাপতিগুলো অনেক সুন্দর, কিন্তু সত্যি বলতে—তোমার চোখের মায়ার কাছে সব সৌন্দর্যই হার মানে। ভালোবাসি! 🫶🦋',
      },
    ],
    continueButtonLabel: 'Open the Magazine →',
    polaroids: polaroidPhotos,
  },

  // Screen C: 18-Page Editorial Magazine Flipbook (Zero emojis inside magazine body text)
  magazine: {
    brandLogo: 'Mohuya Editorial',
    masthead: 'MOHUYA',
    issueLine: 'ISSUE NO. 18 · 2026',
    coverKicker: 'THE GIRL WHO HOLDS MY HEART',
    coverBigWord: 'BIRTHDAY',
    coverSubWord: 'SPECIAL EDITION',
    coverFeaturing: 'FEATURING: MOHUYA, THE HEART OF THIS STORY',
    barcodeCode: 'BDAY-18-2026',
    coverPhoto: PHOTOS.ribbonCover,
    diaryCoverPhoto: PHOTOS.diaryCoverBlue,

    insideFrontPhoto: PHOTOS.blueBangles,
    insideFrontCredit: 'photographed with love',

    tocLabel: 'TABLE OF CONTENTS',
    tocRows: [
      { number: '01', title: 'Editorial Letter', caption: 'a few words from me' },
      { number: '02', title: 'Who Is Mohuya', caption: 'the girl behind the smile' },
      { number: '03', title: 'The Gallery', caption: 'moments worth framing' },
      { number: '04', title: 'Things About Mohuya', caption: 'twelve little details' },
      { number: '05', title: 'Her Smile', caption: 'a feature of its own' },
      { number: '06', title: 'Five Reasons', caption: 'why you own my heart' },
      { number: '07', title: 'Little Memories', caption: 'pinned and kept' },
      { number: '08', title: 'My Only Love', caption: 'made of you' },
      { number: '09', title: 'Birthday Wishes', caption: 'for the day and always' },
      { number: '10', title: 'Yours Forever', caption: 'the last page' },
    ] as TocRowConfig[],
    tocGridPhotos: [
      PHOTOS.ribbonCover,
      PHOTOS.blueCute,
      PHOTOS.pinkFlower,
      PHOTOS.gardenBlossoms,
      PHOTOS.flowerSelfie,
      PHOTOS.blueGlance,
      PHOTOS.bridgeSmile,
      PHOTOS.roseGate,
      PHOTOS.blueSeated,
      PHOTOS.blueBangles,
      PHOTOS.roseSeated,
      PHOTOS.meadowDream,
    ],

    editorialLetter: {
      title: 'Editorial Letter',
      dropCap: 'D',
      bodyAfterDropCap:
        'ear Mohuya, some people arrive like a quiet sunrise: no noise, no warning, just light slowly filling every corner. That is how you came into my life. Today you turn eighteen, and I wanted to give you something that feels like you: soft, warm and a little bit unforgettable. Every page of this magazine is a piece of what I see when I look at you. Happy birthday, my Moho.',
      signature: 'Yours, always',
      rightPhoto: PHOTOS.meadowDream,
      rightCaption: 'the day I knew',
    },

    whoIsMohuya: {
      kicker: 'COVER STORY',
      leftPhoto: PHOTOS.blueGlance,
      stats: [
        { target: 18, display: '18', label: 'YEARS OF MAGIC' },
        { target: 1, display: '1', label: 'SMILE THAT CHANGES MY DAY' },
        { target: null, display: '∞', label: 'REASONS TO LOVE HER' },
      ],
    },

    gallery: {
      collagePhotos: [
        { src: PHOTOS.roseGate, alt: 'Mohuya in mauve embroidered dress', rotation: -3 },
        { src: PHOTOS.blueCute, alt: 'Mohuya playful smile in blue saree', rotation: 2.5 },
        { src: PHOTOS.pinkFlower, alt: 'Mohuya pastel pink hijab with flower', rotation: -2 },
        { src: PHOTOS.bridgeSmile, alt: 'Mohuya bright smile by the bridge', rotation: 3 },
      ],
      rightLargePhoto: PHOTOS.blueSeated,
      rightSmallPhoto: PHOTOS.flowerSelfie,
      quote: 'She laughs, and the whole day feels lighter.',
    },

    thingsAbout: {
      kicker: 'THINGS ABOUT',
      title: 'MOHUYA',
      subtitle: 'twelve little details I could never forget',
      largePhoto: PHOTOS.roseSeated,
      overlapPhoto: PHOTOS.ribbonCover,
      stripPhotos: [
        PHOTOS.blueCute,
        PHOTOS.pinkFlower,
        PHOTOS.blueBangles,
        PHOTOS.flowerSelfie,
        PHOTOS.bridgeSmile,
        PHOTOS.goldenSunset,
      ],
      items: [
        { number: '01', title: 'Her Smile', caption: 'the one that fixes my worst days' },
        { number: '02', title: 'Her Eyes', caption: 'calm, deep, impossible to look away from' },
        { number: '03', title: 'Her Laugh', caption: 'my favorite sound in the world' },
        { number: '04', title: 'Her Kindness', caption: 'quiet, real and never for show' },
        { number: '05', title: 'Her Voice', caption: 'home, in a few words' },
        { number: '06', title: 'Her Style', caption: 'effortless without even trying' },
        { number: '07', title: 'Her Hair', caption: 'somehow perfect in the wind' },
        { number: '08', title: 'Her Mood', caption: 'soft sunsets and slow evenings' },
        { number: '09', title: 'Her Strength', caption: 'gentle, but never small' },
        { number: '10', title: 'Her Dreams', caption: 'big enough to make me proud' },
        { number: '11', title: 'Her Texts', caption: 'the notification I wait for' },
        { number: '12', title: 'Her Hugs', caption: 'where the world finally slows down' },
      ] as ThingAboutConfig[],
    },

    whosThatGirl: {
      scriptTitle: "WHO'S",
      subTitle: 'that girl',
      photo: PHOTOS.blueSaree,
      bio: 'The kind of soul who brings warmth to quiet mornings, light to ordinary rooms, and magic to every little memory.',
      instagramLabel: 'Instagram grid',
      instagramPhotos: [
        PHOTOS.blueCute,
        PHOTOS.pinkFlower,
        PHOTOS.flowerSelfie,
        PHOTOS.roseGate,
        PHOTOS.blueGlance,
        PHOTOS.bridgeSmile,
        PHOTOS.blueSeated,
        PHOTOS.blueBangles,
        PHOTOS.roseSeated,
      ],
    },

    favoriteMemory: {
      heading: 'FAVORITE',
      subHeading: 'Memory Of Us',
      songTitle: 'Always In My Heart',
      songArtist: 'Mohuya · Special Edition',
      coverPhoto: PHOTOS.ribbonCover,
      note: 'I think of you in every quiet moment.',
      snapTopPhoto: PHOTOS.gardenBlossoms,
      snapTopCaption: 'Remember this day?',
      snapBottomPhoto: PHOTOS.bridgeSmile,
      snapBottomCaption: 'Always smiling',
    },

    herSmile: {
      photo: PHOTOS.blueCute,
      pullQuote: 'Her smile is my favorite place to be.',
      credit: '— ABOUT MOHUYA',
      featureRightCaption: 'Thinking of all things you do',
    },

    fiveReasons: {
      title: '5 reasons you own my heart..',
      subtitle: 'reasons why you are the best thing in my life',
      items: [
        { number: '01', title: 'Your Smile', line: 'it rewrites my whole day', thumb: PHOTOS.flowerSelfie },
        { number: '02', title: 'Your Heart', line: 'kind in ways you never notice', thumb: PHOTOS.roseSeated },
        { number: '03', title: 'Your Laugh', line: 'I would do anything to hear it again', thumb: PHOTOS.pinkFlower },
        { number: '04', title: 'Your Presence', line: 'calm in the middle of any chaos', thumb: PHOTOS.blueBangles },
        { number: '05', title: 'Just You', line: 'no explanation needed', thumb: PHOTOS.ribbonCover },
      ] as FiveReasonConfig[],
      polaroidPhoto: PHOTOS.blueGlance,
      polaroidCaption: 'Wishing my birthday princess',
      polaroidSubCaption: 'made with all my love',
    },

    myOnlyLove: {
      title: 'My only love',
      closingLine: 'To the girl who holds my whole heart, happy birthday, Mohuya. Forever yours.',
      photos: heartPhotos,
    },

    signOff: {
      sunsetPhoto: PHOTOS.goldenSunset,
      signature: 'Yours Boyfriend ♡',
      caption: 'forever and always',
    },

    backCover: {
      title: 'Happy Birthday, Mohuya',
      barcodeCode: 'BDAY-18-2026',
      continueButtonLabel: 'Open Your Last Surprise →',
    },
  },

  // Screen D: ID Card on Lanyard
  lanyard: {
    topText: 'HAPPY BIRTHDAY',
    nameText: 'MOHUYA',
    photo: PHOTOS.ribbonCover,
    backTitle: 'A Wish For Moho',
    backMessage:
      'Happy 18th Birthday, Mohuya! May every day ahead bring you endless smiles, warm sunshine, and all the love in the world. Always yours, today and forever. ♥',
    backFooter: 'FOREVER SPECIAL · 18TH EDITION',
    continueButtonLabel: 'Read Your Message →',
  },

  // Screen E: Phone Chat (Final Screen)
  phoneChat: {
    statusTime: '11:32 AM',
    contactName: 'Mohuya ♥️',
    contactStatus: 'iMessage · active now',
    dayLabel: 'TODAY 11:32 AM',
    avatar: chatAvatar,
    autoTypedMessage: 'Happyyyyy birthday!!',
    replies: [
      { id: 'rep-1', text: 'Aww, thank you! 🥺' },
      { id: 'rep-2', text: 'You remembered... of course you did.' },
      { id: 'rep-3', text: 'Best birthday surprise ever. I love you. 💗' },
    ],
    footerText: 'FOR MOHUYA — WITH ALL MY LOVE',
    replayButtonLabel: 'Replay ↺',
  },
};

/** Flat list of all unique photo URLs for background preloading & error fallback */
export const ALL_IMAGE_URLS: string[] = Array.from(new Set(Object.values(PHOTOS)));
