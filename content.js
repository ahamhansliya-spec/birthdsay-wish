/**
 * =============================================================================
 * NEUROCEN — Easy Content Configuration
 * =============================================================================
 * Edit ONLY this file to personalize every word, wish, gift, and song!
 * Keep quotes ("...") around text and commas between items.
 * Missing media files automatically show a cute placeholder instead of errors.
 */

window.NEUROCEN_CONTENT = {
  // Brand shown in the browser tab, top logo, and footer whisper
  brand: "Neurocen",

  // Replace with the birthday person's name or nickname
  recipientName: "My Dearest",

  // --- 1. WELCOME SCREEN -----------------------------------------------------
  welcome: {
    badge: "A Little Celebration",
    heading: "Happy Birthday",
    subheading: "May your day sparkle with warm wishes, soft laughter, and a sky full of magic.",
    enterButton: "Enter",
  },

  // --- 2. PASSCODE SCREEN ----------------------------------------------------
  passcode: {
    // Must be exactly 4 digits as a string (default: "0701")
    code: "0701",
    heading: "Secret Entry",
    subheading: "Enter the 4-digit birthday code to unlock your surprise",
    // Keep this vague or customize as a cute clue (leave "" to hide)
    hint: "Hint: A special date (MMDD)",
    wrongMessage: "Oopsie! Wrong code, try again 🥺",
    successMessage: "Unlocked! Get ready...",
  },

  // --- 3. FIREWORKS REVEAL ---------------------------------------------------
  reveal: {
    // Milliseconds of full blackout before the first rocket launches
    blackoutMs: 1500,
    // Milliseconds for the big multi-rocket show after the first burst
    finaleMs: 8000,
    bannerText: "Happy Birthday!",
    bannerSubtext: "Make a wish under the stars",
  },

  // --- 4. MAIN MENU ----------------------------------------------------------
  menu: {
    heading: "Your Birthday Corner",
    subheading: "Pick a keepsake below to open it",
    items: {
      message: {
        title: "A Special Message for You",
        caption: "Open the sealed letter",
      },
      wishes: {
        title: "Birthday Wishes",
        caption: "Warm notes & sweet hopes",
      },
      gift: {
        title: "A Secret Gift for You",
        caption: "Tap the box to unwrap",
      },
    },
  },

  // --- 5. SPECIAL MESSAGE (LETTER) -------------------------------------------
  message: {
    pageTitle: "A Special Message for You",
    envelopeHint: "Tap the wax seal to open",
    dateLabel: "July 1st • Special Edition",
    greeting: "Dear Birthday Star,",
    // Each string becomes one paragraph in the typewriter letter
    paragraphs: [
      "Today is all about celebrating the wonderful light you bring into the world. Every quiet smile, every tiny kindness, and every bright laugh you share makes ordinary days feel softer and warmer.",
      "I hope this new chapter wraps you in cozy mornings, unexpected adventures, dreams that bloom right on time, and people who cherish you just as deeply as you deserve.",
      "Thank you for simply being you. Whenever you need a reminder of how loved and appreciated you are, come right back to this little corner made just for you.",
    ],
    closing: "With all the warmest wishes,",
    signature: "Neurocen",
  },

  // --- 6. BIRTHDAY WISHES ----------------------------------------------------
  wishes: {
    pageTitle: "Birthday Wishes",
    pageSubtitle: "Little wishes floating your way today and always",
    // Available icons: "sparkle" | "heart" | "star" | "cake" | "flower" | "moon"
    cards: [
      {
        icon: "sparkle",
        title: "Endless Joy",
        text: "May your mornings start with gentle peace and your nights end with reasons to smile.",
        from: "Wish #1",
      },
      {
        icon: "heart",
        title: "Warm Love",
        text: "May you always feel seen, cherished, and surrounded by gentle, genuine hearts.",
        from: "Wish #2",
      },
      {
        icon: "star",
        title: "Big Dreams",
        text: "May every wish you whisper tonight turn into something golden in the year ahead.",
        from: "Wish #3",
      },
      {
        icon: "cake",
        title: "Sweet Moments",
        text: "May there always be good cake, warm drinks, cozy blankets, and laughter that echoes.",
        from: "Wish #4",
      },
      {
        icon: "flower",
        title: "Soft Growth",
        text: "May you bloom at your own pace, proud of how far you have come and excited for what's next.",
        from: "Wish #5",
      },
      {
        icon: "moon",
        title: "Bright Calm",
        text: "May quiet stars watch over you on tough days and guide you back to your brightest self.",
        from: "Wish #6",
      },
    ],
  },

  // --- 7. SECRET GIFT --------------------------------------------------------
  gift: {
    pageTitle: "A Secret Gift for You",
    pageSubtitle: "Give the ribbon a tap to reveal what's inside!",
    tapHint: "Tap to unwrap",
    revealHeading: "Surprise!",
    revealNote: "I saved a little treasure just for you. Replace the file path in content.js with your photo, video, voice note, or voucher!",

    // Gift type: "placeholder" | "image" | "video" | "audio" | "voucher"
    type: "image",

    // Put your file inside /assets and set the path here, e.g.:
    //   file: "assets/gift-photo.jpg"
    //   file: "assets/gift-video.mp4"
    //   file: "assets/voice-note.mp3"
    // Leave "" to show the cute gift placeholder without any broken file errors.
    file: "",
    alt: "Your special birthday gift",

    // Optional voucher / redeem code details (used when type is "voucher" or shown below gift)
    voucherCode: "", // e.g. "B-DAY-COFFEE-DATE"
    voucherLabel: "Redeem for one cozy coffee & dessert date",

    // Optional external link button (leave url "" to hide)
    linkUrl: "",
    linkLabel: "Open Your Gift",

    // Cute message shown when no gift file is added yet (or if a file path is missing)
    placeholderTitle: "Wrapped with Love",
    placeholderText: "Your secret keepsake goes right here! Add a photo, video, or voice note to the /assets folder and update gift.file in content.js.",
  },

  // --- 8. SOUND & MUSIC ------------------------------------------------------
  music: {
    // Sound starts ONLY after the user taps a button (browser rule)
    enabled: true,
    // Optional custom music file in /assets, e.g. "assets/birthday-song.mp3"
    // Leave "" to play the built-in gentle music-box melody
    file: "assets/ed-sheeran-perfect.mp3",
    // Volume from 0.0 to 1.0
    volume: 0.45,
    // Soft firework pops & sparkle chimes
    soundEffects: true,
    // Cute animated caption strip across the very top of the website
    captionsEnabled: true,
    // Loop starter captions smoothly if timestamps don't cover the full song length
    // Set to false once you add full [seconds, "line"] timestamps for the whole track
    captionLoop: true,
    // Format: [timeInSeconds, "Your caption line"]
    // Add your own personal lines or time-synced captions right here!
    captions: [
      [0, "Now playing: Perfect — Ed Sheeran"],
      [6, "Make a wish under the glowing stars ✨"],
      [12, "Celebrating you and every sweet memory 💕"],
      [18, "Soft laughter, warm lights, and magic ahead 🎂"],
      [24, "Open the letter, wishes, and secret gift 🎁"],
    ],
  },
};
