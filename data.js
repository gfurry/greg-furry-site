/**
 * ============================================================================
 * GREG FURRY — PERSONAL WEBSITE DATA FILE
 * ============================================================================
 * Edit this single file to update every section of your website.
 * No build step, compiler, or server required — save this file and refresh
 * index.html in any browser.
 *
 * HOW TO ADD PHOTOS:
 *   - Flickr: Copy the direct staticflickr.com image URL (ending in _b.jpg
 *     or _c.jpg) and the Flickr photo page URL, then add an item to `photos`.
 *   - Google Photos / Local images: Drop images into an `assets/` folder next
 *     to index.html and set `image: "assets/my-photo.jpg"` (or link directly
 *     to a shared Google Photos album in `albums`).
 * ============================================================================
 */

window.SITE_DATA = {
  siteVersion: "v1.5.0",

  /* Complete revision ledger displayed on versions.html */
  changelog: [
    {
      version: "v1.5.0",
      date: "DEC 10, 2026",
      title: "Visual Add-to-Section Publish Studio (Upload or Paste Flickr Links)",
      summary:
        "Added a no-code visual uploader right inside Publish Studio (post.html) so Greg can drop photos from his phone/computer or paste any Flickr photo URL directly into any Photography section or Graphic Design — live immediately with no Git or data.js edits.",
      tags: ["PUBLISH STUDIO", "NO-CODE UPLOAD", "FLICKR LINK FETCH"],
      changes: [
        {
          type: "FEATURE",
          text: "Upgraded post.html into a two-tab Publish Studio: 01 / ADD TO SECTION (Landscapes, Night, Minimal, Cycling & Sailing, Machines & Life, or Graphic Design) and 02 / MOMENT + VOICE MEMO."
        },
        {
          type: "FEATURE",
          text: "Added drag-and-drop / multi-select photo uploads (auto-resized to crisp 1600px JPEG with automatic Wide/Landscape/Portrait detection) AND one-click Flickr photo link fetching via JSONP oEmbed."
        },
        {
          type: "FEATURE",
          text: "Added context-aware + ADD PHOTO and + ADD DESIGN shortcuts directly in the homepage toolbars that pre-select the current section, plus live move-between-sections and delete management."
        },
        {
          type: "INFRA",
          text: "Added owner-locked galleryItems collection to firestore.rules and live Firestore gallery merging inside moments.js and app.js (100% free Firebase Spark plan)."
        }
      ]
    },
    {
      version: "v1.4.1",
      date: "DEC 09, 2026",
      title: "Full-Screen Darkroom Theater & Full-Bleed Slideshow Mode",
      summary:
        "Expanded both inline slideshow mode and the cinema lightbox into true large-format viewing — full-bleed 100vw × 82vh inline stages and edge-to-edge 100vw × 100dvh darkroom lightbox with native browser Fullscreen API support.",
      tags: ["FULLSCREEN", "SLIDESHOW", "THEATER MODE"],
      changes: [
        {
          type: "DESIGN",
          text: "Expanded the Cinema Lightbox to full edge-to-edge 100vw × 100dvh with floating prev/next arrows, slim single-row header/caption bars, and a collapsible FILMSTRIP toggle so photographs fill ~85% of the viewport."
        },
        {
          type: "FEATURE",
          text: "Added native browser Fullscreen support (⛶ FULLSCREEN button and F keyboard shortcut) in Cinema Lightbox and inline slideshow stages to hide browser chrome for true monitor-filling exhibitions."
        },
        {
          type: "DESIGN",
          text: "Made inline SLIDESHOW mode in Photography and Graphic Design break full-bleed across 100vw at 82vh tall on a deep darkroom matte."
        }
      ]
    },
    {
      version: "v1.4.0",
      date: "DEC 09, 2026",
      title: "Expanded 40-Photo Flickr Archive, 8 Design Plates & Cinematic Slideshows",
      summary:
        "Took a second pass through Greg’s Flickr albums to add 5 new verified photographs to every photography section (+25 photos) and 5 more graphic design pieces (+5 plates), paired with upgraded crossfade and filmstrip slideshows across the site.",
      tags: ["40 PHOTOS", "8 DESIGNS", "SLIDESHOWS"],
      changes: [
        {
          type: "FEATURE",
          text: "Added 25 new verified Flickr photographs (5 per section across Landscapes & Travel, Night & Weather, Minimal & B&W, Cycling & Sailing, and Machines & Life) — expanding the Photography archive from 15 to 40 curated frames."
        },
        {
          type: "FEATURE",
          text: "Added 5 more visual Graphic Design pieces from the Portfolio and Excelisys Logos albums (Spin Zone 2016 Jersey, Split the Mitten, Melting Mann Trail Maps, GF Monogram, and eXcelisys Logo Study) — expanding the dark exhibition showcase to 8 plates."
        },
        {
          type: "FEATURE",
          text: "Upgraded Hero showcase to an 8-slide dual-layer crossfade slideshow with auto-play, animated Signal Red progress pips, play/pause toggle, subtle Ken Burns motion, and mobile swipe support."
        },
        {
          type: "FEATURE",
          text: "Added inline SLIDESHOW mode (with scrollable thumbnail filmstrip, auto-play, speed selector, and fullscreen launch) to both Photography (filterable by category) and Graphic Design."
        },
        {
          type: "DESIGN",
          text: "Upgraded the full-screen Lightbox into a cinema slideshow player with Play/Pause (Spacebar), adjustable pace (4s / 6s / 8s), live progress bar, auto-scrolling bottom filmstrip, next-frame preloading, and touch swipe."
        }
      ]
    },
    {
      version: "v1.3.0",
      date: "DEC 09, 2026",
      title: "Updated Career Bio, Community Leadership & LinkedIn Profile",
      summary:
        "Refreshed personal profile details from LinkedIn — updating career info to Director of Global Sourcing at LionsHead Specialty Tire & Wheel and highlighting cycling, sailing, and backcountry leadership.",
      tags: ["PROFILE UPDATE", "COMMUNITY", "LINKEDIN"],
      changes: [
        {
          type: "FEATURE",
          text: "Updated hero intro and About bio to reflect current role as Director of Global Sourcing at LionsHead Specialty Tire & Wheel (following IT, Project Management at eXcelisys, and National Operations)."
        },
        {
          type: "FEATURE",
          text: "Added community & volunteer leadership across Bike Michiana Coalition (Board Member), Bike South Bend Committee, NIMBA (former VP, 2013–2021), and Maxinkuckee Yacht Club (Past Commodore)."
        },
        {
          type: "FEATURE",
          text: "Added LinkedIn profile link to the About social tiles and footer, plus NOLS Semester in the Rockies and Scow/Sunfish sailing highlights in Interests & Hobbies."
        }
      ]
    },
    {
      version: "v1.2.1",
      date: "DEC 08, 2026",
      title: "Portable Project Guide & Active GitHub Auto-Deploy",
      summary:
        "Connected GitHub Actions continuous deployment to gregfurry.web.app and added a portable AGENTS.md project guide so any computer cloning this repo inherits the full design system and workflows.",
      tags: ["AUTO-DEPLOY", "DOCS", "PORTABLE CONTEXT"],
      changes: [
        {
          type: "INFRA",
          text: "Connected gfurry/greg-furry-site to Firebase Hosting via GitHub Actions so every commit to main automatically deploys live to gregfurry.web.app."
        },
        {
          type: "INFRA",
          text: "Enabled Google Sign-In and Cloud Firestore (nam5, free Spark plan) and released owner-locked firestore.rules for phone posting."
        },
        {
          type: "FEATURE",
          text: "Added portable AGENTS.md project rules file to the repository so future Antigravity sessions on any computer automatically know the Swiss design rules, data.js structure, and changelog workflow."
        }
      ]
    },
    {
      version: "v1.2.0",
      date: "DEC 08, 2026",
      title: "Photo of the Moment, Voice Memos, Versions Ledger & Cloud Git Sync",
      summary:
        "Turned the portfolio into a living dispatch stream you can update straight from your phone with photos and recorded voice memos, plus a public revision ledger and GitHub auto-deploy setup.",
      tags: ["LIVE MOMENTS", "VOICE MEMO", "CHANGELOG", "GITHUB"],
      changes: [
        {
          type: "FEATURE",
          text: "Added 00 / Photo of the Moment live dispatch section on the homepage with a custom Swiss waveform voice memo player and recent dispatch switcher."
        },
        {
          type: "FEATURE",
          text: "Built mobile-first Field Dispatch Studio (post.html) for iPhone and Android Home Screen: Google Sign-In locked to gfurry@gmail.com, automatic 1400px JPEG photo compression, in-browser voice memo recording (Safari AAC + Chrome Opus), optional audio upload, GPS tag helper, and post deletion."
        },
        {
          type: "FEATURE",
          text: "Created dedicated Versions & Changes page (versions.html) driven by data.js with type filters (Feature, Design, Fix, Infra) and linked from the site footer and navigation."
        },
        {
          type: "INFRA",
          text: "Registered Firebase Web App (gregfurry), added public SDK config (firebase-config.js), and authored owner-locked Cloud Firestore security rules (firestore.rules) on the free Spark plan."
        },
        {
          type: "INFRA",
          text: "Initialized local Git repository and added GitHub Actions workflow (.github/workflows/firebase-deploy.yml) so edits pushed from any computer auto-deploy to gregfurry.web.app."
        }
      ]
    },
    {
      version: "v1.1.0",
      date: "DEC 08, 2026",
      title: "Live Firebase Hosting Launch & Visual QA Refinements",
      summary:
        "Published globally on Google Firebase Hosting (gregfurry.web.app) and tightened exhibition framing and grid geometry after a full live browser QA pass.",
      tags: ["FIREBASE", "QA POLISH", "CDN"],
      changes: [
        {
          type: "INFRA",
          text: "Created Google Firebase project gregfurry and deployed the zero-build static bundle live over global HTTPS at https://gregfurry.web.app."
        },
        {
          type: "FIX",
          text: "Fixed portrait poster framing on Tour De NIMBA 100km Poster inside the dark Graphic Design exhibition plates so full artwork fits cleanly with zero cropping."
        },
        {
          type: "DESIGN",
          text: "Balanced Photography Grid row heights so paired landscape cards fill cleanly down to the caption bar alongside taller portrait and panoramic frames."
        },
        {
          type: "FIX",
          text: "Elevated Graphic Design corner index badges (z-index: 2), removed literal backticks from archive copy, and configured 60-second Cache-Control revalidation for CSS and JS updates."
        }
      ]
    },
    {
      version: "v1.0.0",
      date: "DEC 08, 2026",
      title: "Initial Bold Swiss Portfolio & Curated Flickr Archive",
      summary:
        "First release of the zero-build personal site modeled on International Typographic Style grids, seeded directly from Greg’s Flickr photostream, albums, and graphic design portfolio.",
      tags: ["INITIAL LAUNCH", "SWISS GRID", "FLICKR"],
      changes: [
        {
          type: "DESIGN",
          text: "Established the Bold Swiss visual system: archival Paper (#F4F3EE) and Darkroom (#0F0F0F) themes, Signal Red (#E62B1E) accents, Inter display type, and IBM Plex Mono metadata."
        },
        {
          type: "FEATURE",
          text: "Built asymmetric Hero plate switcher, About & Uncle Wally’s Nikon S3 lineage showcase, filterable 15-frame Photography Gallery with Grid/Index toggle and keyboard-navigable Lightbox."
        },
        {
          type: "FEATURE",
          text: "Added dark exhibition Graphic Design showcase (GTI ART, Michiana Velo kit, NIMBA 100 poster), 6-cell Interests & Hobbies matrix with geometric SVG icons, and searchable Around the Internet bookmarks directory."
        },
        {
          type: "INFRA",
          text: "Structured all site content inside a single zero-build data.js file compatible with direct local browsing and instant static hosting."
        }
      ]
    }
  ],

  profile: {
    firstName: "GREG",
    lastName: "FURRY",
    monogram: "GF",
    handle: "gfurry",
    location: "Granger, Indiana",
    coordinates: "41.7534° N, 86.1108° W",
    tagline: "PHOTOGRAPHY · GRAPHIC DESIGN · CYCLING · CURIOSITIES",
    headlineSub:
      "Director of Global Sourcing by day, visual obsessive by habit — chasing light with Nikon glass, advocating for trails and bike lanes, designing kits and posters for local riders, and collecting sharp corners of the internet.",
    bioParagraphs: [
      "I’ve been documenting the world through a viewfinder since joining Flickr in February 2005 — more than 31,000 frames across Midwest thunderstorms, cyclocross finish lines in falling snow, Lake Maxinkuckee regattas, alpine passes, and quiet afternoon sunbeams on the living room rug.",
      "Today I serve as Director of Global Sourcing at LionsHead Specialty Tire & Wheel in Goshen, Indiana — the latest chapter in a career that moved from nearly three decades in technology and project management (PixelCreek Technologies and eXcelisys) into national operations and global supply chain.",
      "Outside of work, I stay busy on bikes, trails, water, and in Illustrator. I serve on the board of the Bike Michiana Coalition and the Bike South Bend Committee, spent nine years as Vice President of NIMBA helping build Northern Indiana singletrack, and served as Commodore of the Maxinkuckee Yacht Club. Most of my graphic design work — jerseys, race posters, and trail maps — started on short timelines just to help local clubs look great."
    ],
    stats: [
      { value: "31,214+", label: "FLICKR FRAMES" },
      { value: "224", label: "CURATED ALBUMS" },
      { value: "3.7M+", label: "PHOTO VIEWS" },
      { value: "2005", label: "SHOOTING SINCE" }
    ],
    socialLinks: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/greg-furry-6522b8/", meta: "Global Sourcing" },
      { label: "Flickr Photostream", url: "https://www.flickr.com/photos/gfurry/", meta: "31K+ Photos" },
      { label: "Flickr Albums", url: "https://www.flickr.com/photos/gfurry/albums", meta: "224 Sets" },
      { label: "Transparent Agenda", url: "http://transparentagenda.com", meta: "Blog Archive" },
      { label: "Google Photos", url: "#google-photos-placeholder", meta: "Add Share Link", placeholder: true }
    ]
  },

  /* Featured hero showcase — 8 signature crossfade slides across photography & graphic design */
  heroSlides: [
    {
      index: "01",
      title: "The road less traveled",
      category: "BLACK & WHITE · WINTER LANDSCAPE",
      year: "2009",
      image: "https://live.staticflickr.com/3356/3302279258_3819705d3d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3302279258/",
      caption: "High-contrast monochrome study of a lone winter tree and snow-cut country tracks."
    },
    {
      index: "02",
      title: "GTI ART",
      category: "GRAPHIC DESIGN · VECTOR POSTER",
      year: "PORTFOLIO",
      image: "https://live.staticflickr.com/65535/51918619065_d8101b13cc_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/51918619065/",
      caption: "Minimalist Swiss-red Volkswagen GTI profile poster built from clean vector geometry."
    },
    {
      index: "03",
      title: "Glacier 2023 — Siyeh Bend",
      category: "TRAVEL · ALPINE PANORAMA",
      year: "2023",
      image: "https://live.staticflickr.com/65535/53194893786_132f23dbca_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/53194893786/",
      caption: "Wide sun-drenched panorama sweeping across alpine meadows in Glacier National Park."
    },
    {
      index: "04",
      title: "Maxinkuckee Sunset",
      category: "NIGHT & WEATHER · LAKE LIFE",
      year: "CULVER, IN",
      image: "https://live.staticflickr.com/127/339023787_59eed1a00a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/339023787/",
      caption: "Warm twilight glow settling across Lake Maxinkuckee after a day on the water."
    },
    {
      index: "05",
      title: "2013 Cyclocross World Championships",
      category: "CYCLING · LOUISVILLE, KY",
      year: "2013",
      image: "https://live.staticflickr.com/8515/8445773289_1ccac8272d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/8445773289/",
      caption: "Snow falling at the UCI Cyclocross Worlds finish gantry, framed through a raised cowbell."
    },
    {
      index: "06",
      title: "Telluride 2022",
      category: "MOUNTAINS · COLORADO",
      year: "2022",
      image: "https://live.staticflickr.com/65535/51877092682_ec5fa755d9_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/51877092682/",
      caption: "High-country light across the San Juan Mountains around Telluride."
    },
    {
      index: "07",
      title: "South Bend at night",
      category: "LONG EXPOSURE · BLUE HOUR",
      year: "MICHIANA",
      image: "https://live.staticflickr.com/1200/1383317168_586af254e9_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/1383317168/",
      caption: "Blue-hour light trails and skyline reflections over the St. Joseph River."
    },
    {
      index: "08",
      title: "1999 Mazda Miata MX-5",
      category: "AUTOMOTIVE · BACKROADS",
      year: "2017",
      image: "https://live.staticflickr.com/4368/37276736505_9c00d2e0e6_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/37276736505/",
      caption: "Clean three-quarter study of the ’99 Miata out on quiet Northern Indiana roads."
    }
  ],

  /* Lineage & Camera Bag feature inside About */
  lineage: {
    eyebrow: "FAMILY LINEAGE · A THOUSAND STORIES",
    title: "Uncle Wally’s Nikon S3",
    photo: "https://live.staticflickr.com/2416/2346233003_dc0927086d_b.jpg",
    photoUrl: "https://www.flickr.com/photos/gfurry/2346233003/",
    story:
      "Photography runs deep in the family. This brassed, well-traveled Nikon S3 rangefinder with its Zeiss Sonnar lens belonged to my Uncle Wally — Walter Bennett, the first staff photographer for Time Magazine. Holding it is a constant reminder that the best camera is the one that has actually lived a life.",
    kit: [
      { label: "BODIES", value: "Nikon D700 · Nikon S3 (Heirloom) · Nikon D80 · Lumix LX3 · iPhone" },
      { label: "TRINITY ZOOMS", value: "Nikkor 14–24mm · 24–70mm · 70–200mm f/2.8" },
      { label: "FAVORITE PRIMES", value: "85mm f/1.4D · 55mm f/1.2 AI · 60mm f/2.8 Micro · 50mm f/1.8D" },
      { label: "SIGNATURE OBSESSIONS", value: "Negative space, blue-hour reflections, fast glass bokeh, 365 projects" }
    ]
  },

  /* Photography Gallery — add Flickr or Google Photos / local assets here */
  photoCategories: [
    { id: "all", label: "ALL FRAMES" },
    { id: "landscapes", label: "LANDSCAPES & TRAVEL" },
    { id: "night", label: "NIGHT & WEATHER" },
    { id: "minimal", label: "MINIMAL & B&W" },
    { id: "sports", label: "CYCLING & SAILING" },
    { id: "life", label: "MACHINES & LIFE" }
  ],

  photos: [
    {
      id: "flat-iron-2026",
      title: "Flat Iron Trail 2026",
      category: "landscapes",
      categoryLabel: "DESERT PANORAMA",
      album: "Flat Iron 2026",
      year: "2026",
      location: "Superstition Wilderness, AZ",
      orientation: "wide",
      image: "https://live.staticflickr.com/65535/55609285632_fba0dfab83_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/55609285632/",
      source: "Flickr",
      description:
        "Wide-angle desert trail panorama in Arizona's Tonto National Forest — weathered wooden trailhead marker framed against towering red spires."
    },
    {
      id: "red-yellow-green",
      title: "Red Yellow Green",
      category: "minimal",
      categoryLabel: "MINIMALISM",
      album: "Most interesting",
      year: "2009",
      location: "Studio Exercise",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3429/3192190771_dcc8b8737d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3192190771/",
      source: "Flickr",
      description:
        "Three tiny LEGO bricks floating in generous negative space with crisp reflections — pure primary color geometry from a Minimalism photo challenge."
    },
    {
      id: "barcelona-colonnade",
      title: "Eixample Colonnade",
      category: "landscapes",
      categoryLabel: "ARCHITECTURE · TRAVEL",
      album: "Europe 2024",
      year: "2024",
      location: "Barcelona, Spain",
      orientation: "portrait",
      image: "https://live.staticflickr.com/65535/53664386472_c2512dca33_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/53664386472/",
      source: "Flickr",
      description:
        "Symmetrical one-point perspective down an arched stone arcade with a coffered wood ceiling leading into sunlit courtyard depth."
    },
    {
      id: "summer-storm",
      title: "Summer Storm",
      category: "night",
      categoryLabel: "WEATHER · TWILIGHT",
      album: "Most interesting",
      year: "2008",
      location: "Northern Indiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3166/2730813624_84d61dd892_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2730813624/",
      source: "Flickr",
      description:
        "Deep cobalt dusk over a quiet Midwest lake lit from within by a towering thunderhead and a golden bolt of lightning mirrored across the water."
    },
    {
      id: "road-less-traveled",
      title: "The road less traveled",
      category: "minimal",
      categoryLabel: "BLACK & WHITE",
      album: "Most interesting",
      year: "2009",
      location: "Indiana Backroads",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3356/3302279258_3819705d3d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3302279258/",
      source: "Flickr",
      description:
        "High-contrast monochrome winter study: a stark solitary tree anchoring fresh tire tracks cutting through untouched rural snow."
    },
    {
      id: "cx-worlds-2013",
      title: "2013 Cyclocross World Championships",
      category: "sports",
      categoryLabel: "CYCLOCROSS",
      album: "2013 CX Worlds",
      year: "2013",
      location: "Louisville, KY",
      orientation: "landscape",
      image: "https://live.staticflickr.com/8515/8445773289_1ccac8272d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/8445773289/",
      source: "Flickr",
      description:
        "Snow falling at the UCI Cyclocross Worlds finish gantry, framed from the barrier through a raised cowbell."
    },
    {
      id: "chicago-at-night",
      title: "The city at night",
      category: "night",
      categoryLabel: "NIGHT PANORAMA",
      album: "Pano",
      year: "2010",
      location: "Chicago, IL",
      orientation: "wide",
      image: "https://live.staticflickr.com/5247/5299329156_e9c8ed4716_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/5299329156/",
      source: "Flickr",
      description:
        "Sweeping elevated night panorama curving along the Chicago River past the Wrigley Building and illuminated downtown towers."
    },
    {
      id: "miata-sunset",
      title: "1999 Mazda Miata MX-5",
      category: "life",
      categoryLabel: "AUTOMOTIVE",
      album: "1999 Mazda Miata",
      year: "2017",
      location: "Indiana Cornfields",
      orientation: "portrait",
      image: "https://live.staticflickr.com/4392/37158873852_ee3b58fccb_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/37158873852/",
      source: "Flickr",
      description:
        "Low-angle dusk portrait of the '99 Miata parked on a gravel lane between tall Midwest cornfields under a fiery cloud-streaked sky."
    },
    {
      id: "sunfish-regatta",
      title: "Sunfish Regatta 09",
      category: "sports",
      categoryLabel: "SAILING",
      album: "Sunfish Regatta 09",
      year: "2009",
      location: "Lake Maxinkuckee, IN",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3506/3749898403_d1527a7c5b_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3749898403/",
      source: "Flickr",
      description:
        "Crisp telephoto race frame on Lake Maxinkuckee capturing primary-striped Sunfish sails slicing past shoreline trees."
    },
    {
      id: "folly-sunshine",
      title: "Catching the last bit of rays",
      category: "life",
      categoryLabel: "LIGHT & SHADOW · FOLLY",
      album: "Folly",
      year: "2016",
      location: "Home",
      orientation: "portrait",
      image: "https://live.staticflickr.com/5336/31199487022_1af22eb119_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/31199487022/",
      source: "Flickr",
      description:
        "Folly stretched across a geometric rug, chasing the exact diagonal shaft of late-afternoon window light."
    },
    {
      id: "glacier-2023",
      title: "Glacier 2023 — Siyeh Bend",
      category: "landscapes",
      categoryLabel: "ALPINE PANORAMA",
      album: "Glacier 2023",
      year: "2023",
      location: "Glacier National Park, MT",
      orientation: "wide",
      image: "https://live.staticflickr.com/65535/53194893786_132f23dbca_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/53194893786/",
      source: "Flickr",
      description:
        "Expansive alpine panorama sweeping from sunlit golden meadows up into the jagged peaks of Glacier National Park."
    },
    {
      id: "south-bend-night",
      title: "South Bend at night",
      category: "night",
      categoryLabel: "LONG EXPOSURE",
      album: "Most interesting",
      year: "2007",
      location: "South Bend, IN",
      orientation: "landscape",
      image: "https://live.staticflickr.com/1200/1383317168_586af254e9_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/1383317168/",
      source: "Flickr",
      description:
        "Bridge-level blue-hour long exposure blending crimson taillight streaks with warm downtown reflections on the St. Joseph River."
    },
    {
      id: "barcelona-mural",
      title: "El Raval Street Mural",
      category: "landscapes",
      categoryLabel: "STREET ART · TRAVEL",
      album: "Europe 2024",
      year: "2024",
      location: "Barcelona, Spain",
      orientation: "portrait",
      image: "https://live.staticflickr.com/65535/53665254451_5f26e17c5d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/53665254451/",
      source: "Flickr",
      description:
        "Full-building portrait mural rising up a narrow Barcelona street canyon, anchored by orange-wheeled city bikes below."
    },
    {
      id: "train-cn-6140",
      title: "Train — CN 6140",
      category: "life",
      categoryLabel: "INDUSTRIAL · 22K+ VIEWS",
      album: "Most interesting",
      year: "2007",
      location: "Northern Indiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/252/462433285_789bfd011e_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/462433285/",
      source: "Flickr",
      description:
        "Canadian National diesel locomotive #6140 emerging from wooded tracks in orange, black, and white livery — the most-viewed frame in the archive."
    },
    {
      id: "a-thousand-stories",
      title: "A thousand stories",
      category: "minimal",
      categoryLabel: "MACRO · VINTAGE GEAR",
      album: "Most interesting",
      year: "2008",
      location: "60mm Micro-Nikkor",
      orientation: "landscape",
      image: "https://live.staticflickr.com/2416/2346233003_dc0927086d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2346233003/",
      source: "Flickr",
      description:
        "Shallow-depth-of-field study of Uncle Wally's vintage Nikon S3 rangefinder and Zeiss Sonnar lens."
    },
    /* --- SECOND FLICKR PASS: +5 LANDSCAPES & TRAVEL --- */
    {
      id: "glacier-ridge-2023",
      title: "Glacier 2023 — Alpine Ridge",
      category: "landscapes",
      categoryLabel: "ALPINE LANDSCAPE",
      album: "Glacier 2023",
      year: "2023",
      location: "Glacier National Park, MT",
      orientation: "wide",
      image: "https://live.staticflickr.com/65535/53194893736_0a74a7a03a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/53194893736/",
      source: "Flickr",
      description:
        "Crisp widescreen frame across Glacier’s high-country ridges and glacial valleys under clear Montana sky."
    },
    {
      id: "telluride-2022-peaks",
      title: "Telluride 2022",
      category: "landscapes",
      categoryLabel: "MOUNTAINS · COLORADO",
      album: "Telluride 2022",
      year: "2022",
      location: "Telluride, CO",
      orientation: "wide",
      image: "https://live.staticflickr.com/65535/51877092682_ec5fa755d9_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/51877092682/",
      source: "Flickr",
      description:
        "Widescreen San Juan Mountain vista captured during a winter trip to Telluride."
    },
    {
      id: "zion-southwest-pano",
      title: "Southwest Horizon — Zion & Vegas",
      category: "landscapes",
      categoryLabel: "PANORAMA · SOUTHWEST",
      album: "Las Vegas - Zion 2020",
      year: "2020",
      location: "Utah & Nevada",
      orientation: "wide",
      image: "https://live.staticflickr.com/65535/50061785671_9be012699d_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/50061785671/",
      source: "Flickr",
      description:
        "Ultra-wide 2.4:1 desert-and-canyon panorama from the 2020 Las Vegas and Zion road trip."
    },
    {
      id: "sun-valley-2021",
      title: "Sun Valley 2021",
      category: "landscapes",
      categoryLabel: "SKIING · IDAHO",
      album: "Sun Valley 2021",
      year: "2021",
      location: "Sun Valley, ID",
      orientation: "landscape",
      image: "https://live.staticflickr.com/65535/50869645768_539f319eff_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/50869645768/",
      source: "Flickr",
      description:
        "Bluebird ski-day panorama overlooking snow-dusted slopes in Sun Valley, Idaho."
    },
    {
      id: "eleuthera-coast",
      title: "Eleuthera Coastline",
      category: "landscapes",
      categoryLabel: "COASTAL · TRAVEL",
      album: "Most interesting",
      year: "2008",
      location: "Eleuthera, Bahamas",
      orientation: "landscape",
      image: "https://live.staticflickr.com/2019/2162962078_dfdc5b962a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2162962078/",
      source: "Flickr",
      description:
        "Sunlit Caribbean island horizon from the Most Interesting archive — vivid turquoise water and clean coastal lines."
    },
    /* --- SECOND FLICKR PASS: +5 NIGHT & WEATHER --- */
    {
      id: "maxinkuckee-sunset",
      title: "Maxinkuckee Sunset",
      category: "night",
      categoryLabel: "SUNSET · LAKE LIFE",
      album: "Maxinkuckee Sunsets",
      year: "2007",
      location: "Lake Maxinkuckee, IN",
      orientation: "landscape",
      image: "https://live.staticflickr.com/127/339023787_59eed1a00a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/339023787/",
      source: "Flickr",
      description:
        "Golden dusk reflecting across calm evening water on Lake Maxinkuckee in Culver, Indiana."
    },
    {
      id: "downtown-south-bend-dusk",
      title: "Downtown South Bend",
      category: "night",
      categoryLabel: "TWILIGHT · CITYSCAPE",
      album: "Sunset",
      year: "2007",
      location: "South Bend, IN",
      orientation: "landscape",
      image: "https://live.staticflickr.com/193/522713353_a71705ab58_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/522713353/",
      source: "Flickr",
      description:
        "Warm sunset light washing across the downtown South Bend skyline at dusk."
    },
    {
      id: "flying-cars-night",
      title: "Flying cars?",
      category: "night",
      categoryLabel: "NIGHT · LONG EXPOSURE",
      album: "Night Studies",
      year: "2008",
      location: "Northern Indiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3158/2871363250_67eb587b0a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2871363250/",
      source: "Flickr",
      description:
        "Experimental after-dark exposure turning headlights and traffic motion into kinetic streaks of light."
    },
    {
      id: "chicago-after-dark",
      title: "Chicago After Dark",
      category: "night",
      categoryLabel: "URBAN NIGHTSCAPE",
      album: "Chicago Night",
      year: "2011",
      location: "Chicago, IL",
      orientation: "portrait",
      image: "https://live.staticflickr.com/5086/5328632380_1643c0ae04_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/5328632380/",
      source: "Flickr",
      description:
        "Vertical architectural study of illuminated Chicago skyscrapers rising into the night sky."
    },
    {
      id: "sunset-over-suburbia",
      title: "Sunset over Suburbia",
      category: "night",
      categoryLabel: "DRAMATIC SKY · DUSK",
      album: "Sunset",
      year: "2007",
      location: "Granger, IN",
      orientation: "portrait",
      image: "https://live.staticflickr.com/2274/1720111453_15776be7cf_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/1720111453/",
      source: "Flickr",
      description:
        "Towering evening cloudscape glowing amber and crimson over quiet Indiana rooftops."
    },
    /* --- SECOND FLICKR PASS: +5 MINIMAL & B&W --- */
    {
      id: "winter-bw-wide",
      title: "Winter",
      category: "minimal",
      categoryLabel: "BLACK & WHITE · WIDE",
      album: "Black & White",
      year: "2009",
      location: "Northern Indiana",
      orientation: "wide",
      image: "https://live.staticflickr.com/3436/3189429803_e998c73605_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3189429803/",
      source: "Flickr",
      description:
        "Stark panoramic winter monochrome pared down to snow, dark silhouettes, and crisp negative space."
    },
    {
      id: "sunrise-soccer-field-bw",
      title: "Sunrise at the soccer field",
      category: "minimal",
      categoryLabel: "BLACK & WHITE · ATMOSPHERE",
      album: "Black & White",
      year: "2008",
      location: "Michiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3037/2994547870_3e976ae9f4_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2994547870/",
      source: "Flickr",
      description:
        "Early-morning light breaking across an empty pitch rendered in crisp tonal monochrome."
    },
    {
      id: "waiting-for-a-drink",
      title: "Waiting for a drink",
      category: "minimal",
      categoryLabel: "BLACK & WHITE · STILL LIFE",
      album: "Black & White",
      year: "2009",
      location: "Studio / Everyday",
      orientation: "portrait",
      image: "https://live.staticflickr.com/3419/3273379298_b63e75c697_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3273379298/",
      source: "Flickr",
      description:
        "Quiet monochrome study playing with glass reflections, contrast, and shallow depth of field."
    },
    {
      id: "glimpse-of-the-sun",
      title: "A glimpse of the sun",
      category: "minimal",
      categoryLabel: "BLACK & WHITE · LIGHT",
      album: "Black & White",
      year: "2008",
      location: "Northern Indiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3262/2688991897_ebeb2e0c81_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2688991897/",
      source: "Flickr",
      description:
        "Dramatic high-contrast monochrome catching rays of sunlight piercing through heavy cloud cover."
    },
    {
      id: "bokeh-berries",
      title: "Bokeh Berries",
      category: "minimal",
      categoryLabel: "FAST GLASS · BOKEH",
      album: "Bokeh Studies",
      year: "2008",
      location: "Nikkor Fast Prime",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3058/2573748824_cb9ba497bc_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2573748824/",
      source: "Flickr",
      description:
        "Razor-thin focus plane isolating textured berries against creamy wide-open Nikkor prime bokeh."
    },
    /* --- SECOND FLICKR PASS: +5 CYCLING & SAILING --- */
    {
      id: "tk-lawless-cx",
      title: "TK Lawless Cyclocross",
      category: "sports",
      categoryLabel: "CYCLOCROSS · NIMBA",
      album: "Lawless Cyclocross",
      year: "2010",
      location: "TK Lawless Park, MI",
      orientation: "landscape",
      image: "https://live.staticflickr.com/1054/5112418762_e01630b3e8_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/5112418762/",
      source: "Flickr",
      description:
        "Autumn cyclocross race action through the wooded singletrack and off-camber turns at TK Lawless Park."
    },
    {
      id: "frosted-fat-tire-2018",
      title: "Frosted Fat Tire Relay 2018",
      category: "sports",
      categoryLabel: "FAT BIKE · WINTER RACING",
      album: "Frosted Fat Tire 2018",
      year: "2018",
      location: "Northern Indiana",
      orientation: "portrait",
      image: "https://live.staticflickr.com/4664/39794097882_4f3b112012_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/39794097882/",
      source: "Flickr",
      description:
        "Winter fat-bike relay racing in frozen Midwest conditions — oversized tires, cold air, and club energy."
    },
    {
      id: "michiana-cycling-ride",
      title: "Michiana Cycling",
      category: "sports",
      categoryLabel: "CYCLING · TRAILS",
      album: "Cycling",
      year: "2019",
      location: "Michiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/65535/48978067192_6b597e95a8_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/48978067192/",
      source: "Flickr",
      description:
        "Out on two wheels across local Michiana roads and trails."
    },
    {
      id: "sunfish-regatta-07",
      title: "Sunfish Regatta 07",
      category: "sports",
      categoryLabel: "SAILING · MYC",
      album: "Sunfish Regatta 07",
      year: "2007",
      location: "Lake Maxinkuckee, IN",
      orientation: "landscape",
      image: "https://live.staticflickr.com/1055/869942903_8e5f3ae0e2_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/869942903/",
      source: "Flickr",
      description:
        "Tight Sunfish fleet racing on Lake Maxinkuckee — crisp sails slicing across summer chop."
    },
    {
      id: "sea-kayaking-with-dad",
      title: "Sea Kayaking on Spring Break",
      category: "sports",
      categoryLabel: "PADDLING · WATER",
      album: "Sea Kayaking On Spring break with dad",
      year: "2025",
      location: "Open Water",
      orientation: "landscape",
      image: "https://live.staticflickr.com/65535/54727239144_09c34c7fff_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/54727239144/",
      source: "Flickr",
      description:
        "Spring-break sea kayaking adventure on the water with dad."
    },
    /* --- SECOND FLICKR PASS: +5 MACHINES & LIFE --- */
    {
      id: "miata-profile-1999",
      title: "1999 Mazda Miata MX-5 — Road Study",
      category: "life",
      categoryLabel: "AUTOMOTIVE · MIATA",
      album: "1999 Mazda Miata",
      year: "2017",
      location: "Northern Indiana",
      orientation: "landscape",
      image: "https://live.staticflickr.com/4368/37276736505_9c00d2e0e6_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/37276736505/",
      source: "Flickr",
      description:
        "Clean driver’s-eye view of the ’99 NB Miata out on quiet Midwest backroads."
    },
    {
      id: "classic-cars-study",
      title: "Classic Cars",
      category: "life",
      categoryLabel: "AUTOMOTIVE · CHROME",
      album: "Classic Cars",
      year: "2009",
      location: "Car Show",
      orientation: "landscape",
      image: "https://live.staticflickr.com/3118/3648496060_9ab9e44592_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/3648496060/",
      source: "Flickr",
      description:
        "Vintage automotive curves, chrome reflections, and classic coachwork detail."
    },
    {
      id: "folly-rays-of-sunshine",
      title: "Rays of Sunshine — Folly",
      category: "life",
      categoryLabel: "FOLLY · LIGHT & SHADOW",
      album: "Folly",
      year: "2016",
      location: "Home",
      orientation: "landscape",
      image: "https://live.staticflickr.com/5505/30477459246_ed2b2ce783_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/30477459246/",
      source: "Flickr",
      description:
        "Folly soaking up warm afternoon sunbeams indoors — square-framed light study."
    },
    {
      id: "folly-stylized-portrait",
      title: "Folly — Graphic Portrait",
      category: "life",
      categoryLabel: "FOLLY · STYLIZED",
      album: "Folly",
      year: "2017",
      location: "Home",
      orientation: "portrait",
      image: "https://live.staticflickr.com/4183/33681999564_e648de068a_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/33681999564/",
      source: "Flickr",
      description:
        "Playful graphic-art portrait of Folly blending photography with bold painterly color."
    },
    {
      id: "pathfinder-reflections-365",
      title: "Pathfinder Reflections (10/365)",
      category: "life",
      categoryLabel: "365 PROJECT · REFLECTIONS",
      album: "365",
      year: "2008",
      location: "Daily Challenge",
      orientation: "portrait",
      image: "https://live.staticflickr.com/3212/2340265557_1a73daf3f1_b.jpg",
      sourceUrl: "https://www.flickr.com/photos/gfurry/2340265557/",
      source: "Flickr",
      description:
        "Day 10 of the 365 daily photo project — glossy automotive mirror and sky reflections."
    }
  ],

  /* Highlighted Flickr + Google Photos Album Shelves */
  albums: [
    {
      title: "Most Interesting",
      count: "100 Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "Flat Iron 2026",
      count: "58 Photos · 8 Videos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "Europe 2024",
      count: "496 Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "Glacier 2023",
      count: "272 Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "2013 CX Worlds",
      count: "224 Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "SEMA 2015",
      count: "1,053 Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "MYC Fall Regattas",
      count: "900+ Photos",
      source: "Flickr",
      url: "https://www.flickr.com/photos/gfurry/albums"
    },
    {
      title: "Google Photos Feed",
      count: "Ready to Link → data.js",
      source: "Google Photos",
      url: "#how-to-update",
      isPlaceholder: true
    }
  ],

  /* Graphic Design Showcase (Dark Swiss Gallery Band) */
  designIntro: {
    quote:
      "“Designs I have created over the years for various projects, all for free — usually on a short timeline just to help the group or club.”",
    subnote: "204+ pieces in the Flickr Portfolio archive spanning cycling kits, race posters, vector illustrations, trail maps, and identity explorations."
  },

  designProjects: [
    {
      index: "01",
      title: "GTI ART — Vector Poster",
      discipline: "VECTOR ILLUSTRATION · POSTER",
      client: "Personal Study",
      year: "PORTFOLIO",
      image: "https://live.staticflickr.com/65535/51918619065_d8101b13cc_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/51918619065/",
      description:
        "Bold red-and-white automotive poster distilling the silhouette of a Volkswagen GTI into crisp racing stripes and clean typographic balance."
    },
    {
      index: "02",
      title: "Michiana Velo Cycling Kit",
      discipline: "APPAREL · IDENTITY",
      client: "Michiana Velo (#ridelots)",
      year: "CLUB KIT",
      image: "https://live.staticflickr.com/5542/11743103983_e02c29483b_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/11743103983/",
      description:
        "Front-and-back technical cycling jersey system pairing deep black and sky-blue panels with kinetic diagonal racing bands in red, orange, and gold."
    },
    {
      index: "03",
      title: "Tour De NIMBA 100km Poster",
      discipline: "EVENT POSTER · TRAIL GRAPHICS",
      client: "NIMBA",
      year: "2013",
      image: "https://live.staticflickr.com/65535/51917361787_b22bc9d2f8_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/51917361787/",
      description:
        "Typographic ride poster connecting three Northern Indiana trail systems — Bendix Woods, Rum Village, and Potato Creek — with rhythmic route loops and map pins."
    },
    {
      index: "04",
      title: "Spin Zone 2016 Cycling Jersey",
      discipline: "APPAREL · CYCLING KIT",
      client: "Spin Zone Cycling",
      year: "2016",
      image: "https://live.staticflickr.com/65535/51917067132_a231e6d1a2_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/51917067132/",
      description:
        "Full front-and-back jersey design study exploring crisp color blocking, sponsor hierarchy, and high-visibility riding geometry."
    },
    {
      index: "05",
      title: "Split the Mitten",
      discipline: "EVENT GRAPHICS · POSTER",
      client: "Regional Ride",
      year: "PORTFOLIO",
      image: "https://live.staticflickr.com/65535/51917037892_5a2a43fd80_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/51917037892/",
      description:
        "Bold regional cycling graphic inspired by Michigan trail culture and clean vertical poster layout."
    },
    {
      index: "06",
      title: "Melting Mann Trail Maps",
      discipline: "CARTOGRAPHY · RACE MAPS",
      client: "Melting Mann Gravel",
      year: "PORTFOLIO",
      image: "https://live.staticflickr.com/65535/51918124933_9fff1a2176_b.jpg",
      url: "https://www.flickr.com/photos/gfurry/51918124933/",
      description:
        "Clean route cartography and visual wayfinding created for the classic early-spring Melting Mann gravel race."
    },
    {
      index: "07",
      title: "GF Personal Monogram",
      discipline: "IDENTITY · MONOGRAM",
      client: "Personal Mark",
      year: "PORTFOLIO",
      image: "https://live.staticflickr.com/65535/51918362214_9bef163dd1_c.jpg",
      url: "https://www.flickr.com/photos/gfurry/51918362214/",
      description:
        "Geometric personal initials mark distilling G and F into a compact, stamp-ready emblem."
    },
    {
      index: "08",
      title: "eXcelisys Logo Study",
      discipline: "BRAND IDENTITY · LOGOMARK",
      client: "eXcelisys",
      year: "BRANDING",
      image: "https://live.staticflickr.com/1216/855711134_7392d89f91_c.jpg",
      url: "https://www.flickr.com/photos/gfurry/855711134/",
      description:
        "Corporate identity exploration from the 14-iteration eX Logo series built around dynamic intersecting geometry."
    }
  ],

  designArchiveList: [
    {
      index: "09",
      title: "Love Creek & Biketober Fest Graphics",
      meta: "EVENT IDENTITY · TRAILS",
      note: "Club badges, Love Creek 2019 lockups, Scratchmade emblems, and LOVE Biketober Fest posters for local riders.",
      url: "https://www.flickr.com/photos/gfurry/albums/72177720297120640"
    },
    {
      index: "10",
      title: "Excelisys Logo Archive (X1–X15)",
      meta: "IDENTITY · 14 ITERATIONS",
      note: "Complete corporate mark and wordmark progression exploring geometric X constructions.",
      url: "https://www.flickr.com/photos/gfurry/albums/72157600910447250"
    },
    {
      index: "11",
      title: "Apple Watch Photo Faces & Billboards",
      meta: "MICRO & MACRO LAYOUT · 147 PIECES",
      note: "136 custom-framed Apple Watch faces alongside large-format outdoor billboard layouts.",
      url: "https://www.flickr.com/photos/gfurry/albums"
    }
  ],

  /* Interests & Hobbies — 6 Structured Swiss Tiles */
  hobbies: [
    {
      index: "01",
      title: "Cycling & Advocacy",
      subtitle: "CX · MTB · GRAVEL · TRAILS · BMC",
      icon: "cycling",
      summary:
        "Riding, racing, and building better places to ride. From cyclocross in freezing mud and marathon gravel to serving on the Bike Michiana Coalition board, Bike South Bend Committee, and nine years as VP of NIMBA.",
      tags: ["Bike Michiana Coalition", "Bike South Bend", "NIMBA Trails", "Michiana Velo", "CX Worlds", "Iceman Cometh"]
    },
    {
      index: "02",
      title: "Trails, Peaks & Travel",
      subtitle: "NOLS ROCKIES · HIKING · SKIING",
      icon: "mountains",
      summary:
        "Rooted in a NOLS Semester in the Rockies — trading flat Indiana horizons for Wyoming peaks, Utah red canyons, Glacier National Park, Arizona desert trails, ski slopes, and walkable European streets.",
      tags: ["NOLS Rockies", "Flat Iron Trail AZ", "Glacier NP", "Zion", "Telluride", "Barcelona"]
    },
    {
      index: "03",
      title: "Sailing & Lake Life",
      subtitle: "MAXINKUCKEE YACHT CLUB · PAST COMMODORE",
      icon: "sailing",
      summary:
        "Decades on Lake Maxinkuckee in Culver, Indiana — past Commodore and long-time regatta committee member at Maxinkuckee Yacht Club (est. 1901), racing C Scows, MC-Scows, and Sunfish under summer skies.",
      tags: ["MYC Past Commodore", "C Scows & MC-Scows", "Sunfish Racing", "Maxinkuckee Sunsets"]
    },
    {
      index: "04",
      title: "Driver’s Cars",
      subtitle: "MIATA · VW GTI · SEMA",
      icon: "automotive",
      summary:
        "A soft spot for lightweight, tactile, fun-to-drive machines and crisp automotive styling — from a 1999 Mazda Miata MX-5 on rural backroads to GTI graphics and SEMA builds.",
      tags: ["1999 Mazda Miata", "VW GTI", "SEMA Show", "Backroad Drives"]
    },
    {
      index: "05",
      title: "Optics & Challenges",
      subtitle: "FAST PRIMES · 365 PROJECTS",
      icon: "camera",
      summary:
        "Appreciating the character of classic Nikkor glass — especially fast manual and D-series primes — alongside self-imposed creative constraints like 365 daily shoots and minimalism studies.",
      tags: ["Nikon D700", "Nikon S3", "55mm f/1.2", "85mm f/1.4", "Bokeh Wednesday", "365 Challenge"]
    },
    {
      index: "06",
      title: "Folly & Everyday Light",
      subtitle: "PORTRAITS · SUPPLY CHAIN · COMMUNITY",
      icon: "spark",
      summary:
        "Noticing the quiet stuff: Folly chasing the last square of afternoon sun, Midwest sky drama, solving global supply-chain puzzles at LionsHead, and making useful visual things for local communities.",
      tags: ["Folly", "Midwest Storms", "Global Sourcing", "Open Web"]
    }
  ],

  /* Around the Internet — Curated Bookmarks & Rabbitholes */
  bookmarkCategories: [
    { id: "all", label: "ALL LINKS" },
    { id: "photography", label: "PHOTOGRAPHY" },
    { id: "design", label: "GRAPHIC DESIGN" },
    { id: "cycling", label: "CYCLING & TRAILS" },
    { id: "cars-outdoors", label: "CARS & OUTDOORS" },
    { id: "curiosities", label: "CURIOSITIES" }
  ],

  bookmarks: [
    {
      id: "001",
      title: "The Radavist",
      domain: "theradavist.com",
      url: "https://theradavist.com/",
      category: "cycling",
      categoryLabel: "CYCLING & TRAILS",
      note: "The gold standard for cycling photography, gravel/MTB builds, and bike culture stories told with real visual taste."
    },
    {
      id: "002",
      title: "Fonts In Use",
      domain: "fontsinuse.com",
      url: "https://fontsinuse.com/",
      category: "design",
      categoryLabel: "GRAPHIC DESIGN",
      note: "An endlessly browseable independent archive of real-world typography — posters, jerseys, album sleeves, and classic Swiss grids."
    },
    {
      id: "003",
      title: "The Online Photographer",
      domain: "theonlinephotographer.typepad.com",
      url: "https://theonlinephotographer.typepad.com/the_online_photographer/",
      category: "photography",
      categoryLabel: "PHOTOGRAPHY",
      note: "Thoughtful long-form essays on cameras, classic lenses, photo books, and seeing clearly — zero hype, all craft."
    },
    {
      id: "004",
      title: "NIMBA — Northern Indiana Mountain Bike Association",
      domain: "nimba-bike.org",
      url: "https://nimba-bike.org/",
      category: "cycling",
      categoryLabel: "CYCLING & TRAILS",
      note: "Home-turf trail builders keeping Bendix Woods, Rum Village, Potato Creek, and Michiana singletrack dialed."
    },
    {
      id: "005",
      title: "Petrolicious",
      domain: "petrolicious.com",
      url: "https://petrolicious.com/",
      category: "cars-outdoors",
      categoryLabel: "CARS & OUTDOORS",
      note: "Short films and photography celebrating cars built to be driven tastefully — great storytelling for anyone who loves analog machines."
    },
    {
      id: "006",
      title: "Kottke.org",
      domain: "kottke.org",
      url: "https://kottke.org/",
      category: "curiosities",
      categoryLabel: "CURIOSITIES",
      note: "One of the web’s original human-curated link blogs (running since 1998): design, science, photography, and oddball internet gems."
    },
    {
      id: "007",
      title: "Brand New (UnderConsideration)",
      domain: "underconsideration.com/brandnew",
      url: "https://www.underconsideration.com/brandnew/",
      category: "design",
      categoryLabel: "GRAPHIC DESIGN",
      note: "Sharp, honest critiques of identity systems, logo redesigns, and visual craft from around the world."
    },
    {
      id: "008",
      title: "Magnum Photos",
      domain: "magnumphotos.com",
      url: "https://www.magnumphotos.com/",
      category: "photography",
      categoryLabel: "PHOTOGRAPHY",
      note: "Timeless documentary photography, contact sheets, and visual essays — endless fuel for monochrome and street framing."
    },
    {
      id: "009",
      title: "It’s Nice That",
      domain: "itsnicethat.com",
      url: "https://www.itsnicethat.com/",
      category: "design",
      categoryLabel: "GRAPHIC DESIGN",
      note: "Daily visual inspiration across graphic design, illustration, poster art, and photography."
    },
    {
      id: "010",
      title: "International Typographic Style — Swiss Posters",
      domain: "typographische-monatsblaetter / swissted.com",
      url: "https://www.swissted.com/",
      category: "design",
      categoryLabel: "GRAPHIC DESIGN",
      note: "Mike Joyce’s loving tribute to Swiss Modernist grid posters — vivid color blocks, tight Helvetica, and pure geometric discipline."
    },
    {
      id: "011",
      title: "National Park Service — Glacier & Southwest",
      domain: "nps.gov",
      url: "https://www.nps.gov/glac/index.htm",
      category: "cars-outdoors",
      categoryLabel: "CARS & OUTDOORS",
      note: "Trail conditions, backcountry planning, and vintage WPA park poster inspiration for the next mountain road trip."
    },
    {
      id: "012",
      title: "Flickr — Greg’s Favorites Stream",
      domain: "flickr.com/photos/gfurry/favorites",
      url: "https://www.flickr.com/photos/gfurry/favorites",
      category: "photography",
      categoryLabel: "PHOTOGRAPHY",
      note: "1,700+ bookmarked photographs from around the globe: minimalist seascapes, graphic shadows, moody B&W woods, and snowy MTB races."
    },
    {
      id: "013",
      title: "Escape Collective",
      domain: "escapecollective.com",
      url: "https://escapecollective.com/",
      category: "cycling",
      categoryLabel: "CYCLING & TRAILS",
      note: "Member-supported cycling journalism, race photography, and deep tech dives for riders who geek out on bikes."
    },
    {
      id: "014",
      title: "Marginalian (Brain Pickings)",
      domain: "themarginalian.org",
      url: "https://www.themarginalian.org/",
      category: "curiosities",
      categoryLabel: "CURIOSITIES",
      note: "Deep-cut essays on creativity, art, science, and paying attention — the antidote to algorithmic feeds."
    }
  ]
};
