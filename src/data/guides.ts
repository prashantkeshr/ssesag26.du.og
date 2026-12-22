export interface GuideSection { h: string; p?: string[]; list?: string[] }
export interface Guide {
  slug: string;
  title: string;
  description: string;
  category: 'Photos' | 'Music' | 'Video' | 'Design' | '3D' | 'Licensing' | 'SEO';
  minutes: number;
  intro: string;
  sections: GuideSection[];
  links: { href: string; label: string }[];
}

export const GUIDES_UPDATED = '2026-12-22';

export const guides: Guide[] = [
  {
    slug: 'what-royalty-free-really-means',
    title: 'What “Royalty-Free” and “Free to Use” Really Mean',
    description: 'Royalty-free, copyright-free, public domain, CC0 and “free for commercial use” are not the same thing. A plain-English guide to what each term means and how to stay safe.',
    category: 'Licensing',
    minutes: 6,
    intro: 'People use “free”, “royalty-free” and “copyright-free” as if they were interchangeable. They are not. Knowing the difference takes two minutes and can save you from a takedown notice, a surprise invoice or a ruined project.',
    sections: [
      { h: 'Royalty-free is about payment, not ownership', p: [
        'Royalty-free means you do not pay ongoing fees (royalties) each time you use a file. It does not mean the file has no owner, and it does not mean there are no rules. Many paid stock libraries are royalty-free: you pay once and then follow the licence terms.',
      ]},
      { h: 'Copyright-free is rarely literally true', p: [
        'Almost every photo, song or video has a copyright holder from the moment it is created. When something is described as “copyright-free”, it usually means the owner has chosen to share it under very permissive terms. The copyright still exists; the licence simply lets you do most things without asking.',
      ]},
      { h: 'Public domain and CC0', p: [
        'Public domain works have no copyright restrictions, either because the copyright has expired or because it never applied. CC0 is a tool creators use to dedicate their own work to the public domain as far as the law allows. These are the most permissive categories, but they are not the only “free” ones.',
      ]},
      { h: 'Custom free licences', p: [
        'Many free libraries publish their own licence. These typically allow personal and commercial use without payment or attribution, but they add limits. Common limits include not selling or redistributing the unmodified file on its own, not implying that the creator endorses you, and extra care with recognisable people, brands and logos.',
      ]},
      { h: 'A quick way to decide', list: [
        'Read the licence that applies to the exact file you are downloading, not just the site’s homepage.',
        'Check whether commercial use is allowed if you plan to run ads, sell a product or promote a business.',
        'Check whether attribution is required. If it is, add it exactly as requested.',
        'Be cautious with images that show identifiable people, logos, artwork or private property. A licence for the photo may not cover those rights.',
        'Keep a record: the page address, the date and the licence name for every file you use in a project.',
      ]},
      { h: 'When in doubt', p: [
        'If a project is high-stakes, such as packaging, advertising at scale or merchandise, get advice or choose content with clearer releases. This guide is general information, not legal advice.',
      ]},
    ],
    links: [
      { href: '/sources/', label: 'Sources & Licensing' },
      { href: '/licensing/', label: 'Licensing overview' },
      { href: '/royalty-free-images/', label: 'Royalty-free images' },
    ],
  },
  {
    slug: 'how-to-choose-free-photos-for-your-website',
    title: 'How to Choose Free Photos for Your Website',
    description: 'Pick photos that load fast, match your message and look original. Practical tips on subject, composition, size, consistency and avoiding clichés.',
    category: 'Photos',
    minutes: 7,
    intro: 'The photos on your website do more than decorate. They set expectations, build trust and affect how fast pages load. Free photos can look excellent, but only if you choose them with a plan.',
    sections: [
      { h: 'Start with the message, not the image', p: [
        'Before you search, write one sentence about what the page needs the reader to feel or do. A pricing page needs calm and clarity. A travel page needs desire. Search for images that support that sentence instead of scrolling until something looks nice.',
      ]},
      { h: 'Look for space and a clear subject', p: [
        'Photos with empty areas, such as sky, a wall or a blurred background, leave room for headlines and buttons. A single clear subject reads better on small screens than a busy scene with many details.',
      ]},
      { h: 'Match orientation to where it will sit', list: [
        'Landscape images suit hero banners and article headers.',
        'Square images suit grids, cards and social posts.',
        'Portrait images suit sidebars, mobile heroes and stories.',
      ]},
      { h: 'Keep a consistent look', p: [
        'Choose a colour direction and stick to it. Warm and natural, cool and minimal, or high-contrast monochrome all work, but mixing them makes a site feel unplanned. Browse by mood to find images that belong together.',
      ]},
      { h: 'Avoid the most overused scenes', p: [
        'Handshakes, people pointing at laptops and perfectly staged teams are everywhere, and visitors tune them out. Look for candid moments, textures, objects, places and details that feel specific to your topic.',
      ]},
      { h: 'Download the right size', p: [
        'A full-width hero rarely needs more than about 1600 to 2000 pixels across. Anything larger only slows the page. Resize and compress before you upload, and read our guide on image optimisation for details.',
      ]},
      { h: 'Check people, places and brands', p: [
        'Photos of recognisable people, private property, logos or artwork can carry rights that the photo licence does not cover. For commercial pages, prefer images without identifiable people or brands, or confirm that suitable releases exist.',
      ]},
    ],
    links: [
      { href: '/browse/photo/', label: 'Browse free photos' },
      { href: '/free-photos/', label: 'Free photos' },
      { href: '/guides/optimise-images-for-web-speed/', label: 'Guide: optimise images for speed' },
      { href: '/sources/', label: 'Sources & Licensing' },
    ],
  },
  {
    slug: 'optimise-images-for-web-speed',
    title: 'How to Optimise Images for Web Speed',
    description: 'Choose the right format, resize to the display size, compress sensibly and lazy-load. A step-by-step checklist for faster pages without visible quality loss.',
    category: 'SEO',
    minutes: 7,
    intro: 'Images are usually the heaviest part of a web page. Optimising them is one of the cheapest ways to make a site feel faster, and speed affects both visitors and search.',
    sections: [
      { h: 'Pick the right format', list: [
        'JPEG: good for photographs. Use moderate quality settings.',
        'PNG: good for graphics with sharp edges or transparency, but large for photos.',
        'WebP and AVIF: modern formats that are often much smaller than JPEG or PNG at similar quality, and widely supported by current browsers.',
        'SVG: ideal for logos, icons and simple vector illustrations. It scales to any size.',
      ]},
      { h: 'Resize to the size you display', p: [
        'If an image is shown 800 pixels wide, a 4000-pixel original wastes bandwidth. As a rule of thumb, export at the largest size it will appear, and at about twice that width only if you need sharp results on high-density screens.',
      ]},
      { h: 'Compress, then look', p: [
        'Compression tools can cut file size dramatically. Reduce quality step by step and compare. For many photographs, a quality around 70 to 85 looks the same to most viewers while saving a large share of the bytes.',
      ]},
      { h: 'Set width and height', p: [
        'Always give images explicit width and height attributes, or reserve the space with CSS. This stops the page from jumping while images load, which improves the layout stability that search engines measure.',
      ]},
      { h: 'Lazy-load below the fold', p: [
        'Add loading="lazy" to images that start off-screen so the browser fetches them only when needed. Do not lazy-load the main image at the top of the page; that one should load first.',
      ]},
      { h: 'Serve responsive sizes', p: [
        'Use srcset and sizes so phones download small versions and large screens download larger ones. Many image CDNs and static site tools can generate these for you.',
      ]},
      { h: 'A short checklist', list: [
        'Right format for the content type',
        'Resized to the display size',
        'Compressed and visually checked',
        'Width and height set',
        'Lazy-loaded when below the fold',
        'Meaningful alt text and a descriptive file name',
      ]},
    ],
    links: [
      { href: '/guides/image-alt-text-and-seo-basics/', label: 'Guide: alt text and image SEO' },
      { href: '/browse/photo/', label: 'Browse free photos' },
    ],
  },
  {
    slug: 'image-alt-text-and-seo-basics',
    title: 'Image Alt Text and Image SEO Basics',
    description: 'Write helpful alt text, name files sensibly and give images context so people using screen readers and search engines understand them.',
    category: 'SEO',
    minutes: 5,
    intro: 'Alt text exists first of all for people: those who use screen readers and those whose images fail to load. Done well, it also helps search engines understand what a picture shows.',
    sections: [
      { h: 'What good alt text looks like', p: [
        'Describe what is in the image and why it matters in the context of the page, in a short natural sentence. “Woman reading a map at a mountain viewpoint” is useful. “Image1” and “travel hiking mountain best cheap trip” are not.',
      ]},
      { h: 'Keep it short and specific', p: [
        'Most alt text works best at around five to fifteen words. Avoid starting with “image of” or “picture of”, because screen readers already announce that it is an image.',
      ]},
      { h: 'Decorative images', p: [
        'If an image adds nothing for someone who cannot see it, such as a purely decorative divider, use an empty alt attribute (alt="") so assistive tools skip it.',
      ]},
      { h: 'File names and surrounding text', p: [
        'A descriptive file name such as mountain-viewpoint-map.jpg gives search engines a small hint. The text near the image, the caption and the page title give far stronger context, so make sure the image sits inside relevant content.',
      ]},
      { h: 'Do not keyword-stuff', p: [
        'Repeating target phrases in alt text hurts accessibility and can look spammy. Write for the reader first; relevant keywords will usually appear naturally.',
      ]},
      { h: 'Make images discoverable', list: [
        'Use real <img> elements for important images rather than CSS backgrounds.',
        'Provide a sitemap or clear internal links so pages with images can be found.',
        'Keep image pages fast; see our guide on image optimisation.',
      ]},
    ],
    links: [
      { href: '/guides/optimise-images-for-web-speed/', label: 'Guide: optimise images for speed' },
      { href: '/browse/photo/', label: 'Browse free photos' },
    ],
  },
  {
    slug: 'free-music-for-videos-and-podcasts',
    title: 'Choosing Free Music for Videos, Podcasts and Streams',
    description: 'How to pick background music that fits your content, avoid copyright claims and keep the mix clear. Tempo, mood, structure and licensing tips.',
    category: 'Music',
    minutes: 7,
    intro: 'Good background music makes content feel finished. Bad or unlicensed music gets videos muted or claimed. These tips help you choose tracks that fit and keep you on the right side of the rules.',
    sections: [
      { h: 'Match mood and pace to the content', p: [
        'Tutorials and explainers work best with calm, steady tracks that stay out of the way. Travel and sport edits can carry more energy. Choose tempo to match your cut: slower music suits longer shots, faster music suits quick edits.',
      ]},
      { h: 'Prefer instrumental under speech', p: [
        'Vocals compete with a voice-over. For talking content, pick instrumental or ambient tracks, and keep them well below the voice in the mix.',
      ]},
      { h: 'Check the track structure', p: [
        'Listen for a clear intro, a steady middle and a proper ending. Tracks with long steady sections are easy to loop or trim. Preview the whole track, not just the first thirty seconds.',
      ]},
      { h: 'Mix it properly', list: [
        'Set music clearly below your voice, so speech is easy to hear on phone speakers.',
        'Fade the music in and out instead of cutting it abruptly.',
        'Duck the music a little whenever someone is speaking.',
      ]},
      { h: 'Licensing and claims', p: [
        'Free-to-use does not always mean claim-free on every platform. Some automated systems can flag tracks that exist elsewhere. Keep a record of where each track came from and its licence, so you can answer a dispute quickly. Check the licence for the specific file before you publish.',
      ]},
      { h: 'Give credit when it helps', p: [
        'Even when attribution is not required, naming the artist in the description is a courteous gesture and helps creators get noticed.',
      ]},
    ],
    links: [
      { href: '/browse/track/', label: 'Browse free music' },
      { href: '/hearing/ambient/', label: 'Ambient tracks' },
      { href: '/hearing/lo-fi/', label: 'Lo-fi tracks' },
      { href: '/sources/', label: 'Sources & Licensing' },
    ],
  },
  {
    slug: 'using-free-stock-video-in-social-and-intros',
    title: 'Using Free Stock Video for Social Posts, Intros and Backgrounds',
    description: 'Pick clips that cut together, trim and loop them, handle resolution and file size, and add your own touch so footage does not look generic.',
    category: 'Video',
    minutes: 6,
    intro: 'Stock footage can lift a project when you cannot shoot everything yourself. The trick is to use it as a supporting layer, with your own message and edit on top.',
    sections: [
      { h: 'Choose clips that cut together', p: [
        'Pick clips with similar lighting, colour and camera movement. A handheld, warm clip next to a static, cool one looks mismatched. Prefer slow, steady shots for backgrounds and text overlays.',
      ]},
      { h: 'Think about the frame', list: [
        'Landscape clips suit YouTube and websites.',
        'Vertical framing suits Reels, Shorts and Stories; crop carefully or choose vertical clips.',
        'Leave quiet areas of the frame for titles and captions.',
      ]},
      { h: 'Trim and loop', p: [
        'Use only the best few seconds. For loops, choose clips whose first and last frames look similar, or crossfade the end into the start.',
      ]},
      { h: 'Resolution and file size', p: [
        'Higher resolution gives you room to crop and reframe, but files get large. If your final video is 1080p, a 1080p or slightly larger source is usually enough. Compress your final export for the platform you are using.',
      ]},
      { h: 'Make it yours', p: [
        'Colour grade clips to a common look, add your own text, and combine stock with a few original shots. This helps the result feel specific to you instead of generic.',
      ]},
      { h: 'Check what is shown', p: [
        'Footage with recognisable people, logos or private property may need additional permission for some uses. Pick scenes of landscapes, abstract motion, objects and wide shots when you are unsure.',
      ]},
    ],
    links: [
      { href: '/browse/video/', label: 'Browse free stock videos' },
      { href: '/sight/videos/', label: 'Videos' },
      { href: '/guides/free-music-for-videos-and-podcasts/', label: 'Guide: music for videos' },
    ],
  },
  {
    slug: 'using-vector-graphics-in-your-designs',
    title: 'Using Free Vector Graphics in Your Designs',
    description: 'What vectors are, why they scale perfectly, how to recolour and edit them, and tips for keeping a consistent style across icons and illustrations.',
    category: 'Design',
    minutes: 6,
    intro: 'Vector graphics are made from shapes and paths rather than pixels. That means they stay sharp at any size, which makes them ideal for logos, icons, posters and interface work.',
    sections: [
      { h: 'Why vectors scale', p: [
        'A raster image such as a JPEG stores a fixed grid of pixels, so enlarging it blurs it. A vector stores instructions for drawing lines and curves, so it can be redrawn crisply at any size, from a favicon to a billboard.',
      ]},
      { h: 'Common vector formats', list: [
        'SVG: the standard for the web. Small, scalable and editable in code.',
        'EPS and AI: used in print and professional design tools.',
        'PDF: can contain vectors and works well for print handoffs.',
      ]},
      { h: 'Editing and recolouring', p: [
        'Open vector files in an editor such as Inkscape, Illustrator, Figma or Affinity. You can change fill and stroke colours, remove parts, resize and combine shapes. Keep to your brand palette so borrowed graphics look native.',
      ]},
      { h: 'Keep a consistent style', p: [
        'Mixing flat icons, outlined icons and detailed illustrations on one page looks messy. Pick one style and stay with it. Match stroke thickness, corner rounding and colour range.',
      ]},
      { h: 'Use SVG on the web', p: [
        'Inline SVG or an <img> tag both work. Inline SVG lets you style it with CSS. Remove unnecessary metadata and optimise the file to keep it small.',
      ]},
      { h: 'Before you publish', p: [
        'Check the licence for the specific file. Do not sell or redistribute the unmodified graphic on its own, and avoid using vectors that look like trademarks or well-known logos as your brand mark.',
      ]},
    ],
    links: [
      { href: '/browse/vector/', label: 'Browse free vectors' },
      { href: '/free-vectors/', label: 'Free vectors' },
      { href: '/browse/illustration/', label: 'Browse illustrations' },
    ],
  },
  {
    slug: 'getting-started-with-glb-3d-models',
    title: 'Getting Started with Free GLB 3D Models',
    description: 'What GLB files are, how to preview them, and how to use free 3D models in websites, AR experiences, games and product visuals.',
    category: '3D',
    minutes: 6,
    intro: 'GLB is a compact 3D file format that bundles geometry, materials and textures in one file. It is widely supported, which makes it a practical choice for the web, AR and games.',
    sections: [
      { h: 'What is GLB?', p: [
        'GLB is the binary version of glTF, often described as the “JPEG of 3D”. Because everything sits in a single file, it is easy to share, host and load.',
      ]},
      { h: 'Preview before you use', p: [
        'Open the model in a viewer to check scale, orientation, materials and polygon count. Look for missing textures, odd lighting and unusually dense geometry that might slow a page or app.',
      ]},
      { h: 'Using models on a website', p: [
        'The simplest route is a web component such as model-viewer, which lets visitors rotate and zoom a GLB and offers AR on supported phones. Keep file sizes modest, and load models only when they are near the screen.',
      ]},
      { h: 'Using models in games and apps', p: [
        'Engines such as Unity, Unreal and Godot, and libraries such as three.js and Babylon.js, can import GLB or glTF. Check the scale (units) and pivot point after import and adjust materials to match your lighting.',
      ]},
      { h: 'Using models for product visuals and printing', p: [
        'For renders, import the model into a tool such as Blender. For 3D printing, you will normally need to convert to an STL or similar format and check that the mesh is watertight.',
      ]},
      { h: 'Performance tips', list: [
        'Prefer models with fewer triangles for mobile and the web.',
        'Compress textures and consider mesh compression where supported.',
        'Reuse one model many times instead of loading several variations.',
      ]},
    ],
    links: [
      { href: '/browse/model/', label: 'Browse free 3D models' },
      { href: '/sight/3d-models/', label: '3D models' },
      { href: '/sources/', label: 'Sources & Licensing' },
    ],
  },
  {
    slug: 'check-a-licence-before-you-download',
    title: 'A Simple Checklist to Check a Licence Before You Download',
    description: 'A five-minute checklist for checking licences on free images, music, video and 3D models: commercial use, attribution, people, brands and record keeping.',
    category: 'Licensing',
    minutes: 5,
    intro: 'Most problems with free media come from skipping a quick check. This checklist takes a few minutes and works for images, music, video and 3D models.',
    sections: [
      { h: '1. Find the licence for this exact file', p: [
        'Licences can differ between items, even on one site. Open the item page and look for the licence information or source link rather than assuming.',
      ]},
      { h: '2. Check the use you plan', list: [
        'Personal project, website, client work or product?',
        'Will you earn money from it directly, for example in an advert or on a product for sale?',
        'Will you modify it, and will you share the modified version?',
      ]},
      { h: '3. Attribution', p: [
        'Some licences require credit, others do not. If credit is required, follow the exact wording requested. If it is optional, giving credit is still a nice touch.',
      ]},
      { h: '4. People, brands and places', p: [
        'A photo licence usually covers the photographer’s rights, not the rights of the people in the picture, the designers of artwork or the owners of brands and private property. For commercial or sensitive uses, avoid identifiable people and logos, or get permission.',
      ]},
      { h: '5. Things free licences typically forbid', list: [
        'Selling or redistributing the unmodified file on its own',
        'Suggesting the creator endorses you',
        'Using content in misleading, defamatory or unlawful ways',
      ]},
      { h: '6. Keep a record', p: [
        'Save the page address, date, creator name and licence name for each file. A short spreadsheet is enough, and it makes any later question easy to answer.',
      ]},
      { h: 'Need a correction or removal?', p: [
        'If you are a creator or rights holder, or you notice an error on an item page, contact us from the Sources & Licensing page and we will review it.',
      ]},
    ],
    links: [
      { href: '/sources/', label: 'Sources & Licensing' },
      { href: '/guides/what-royalty-free-really-means/', label: 'Guide: what royalty-free means' },
      { href: '/licensing/', label: 'Licensing overview' },
    ],
  },
  {
    slug: 'choose-images-by-mood-and-colour',
    title: 'Choosing Images by Mood and Colour',
    description: 'How colour, light and composition shape feeling, and how to use mood to pick photos and illustrations that fit your brand and message.',
    category: 'Design',
    minutes: 6,
    intro: 'Before readers consciously take in an image, they feel it. Colour, light and composition set a mood in a fraction of a second, so choosing by mood is a reliable way to find pictures that fit.',
    sections: [
      { h: 'Colour carries emotion', list: [
        'Warm tones (reds, oranges, yellows) feel energetic, friendly or urgent.',
        'Cool tones (blues, greens) feel calm, clean and trustworthy.',
        'Low saturation feels quiet, serious or nostalgic.',
        'High saturation feels playful, bold and youthful.',
      ]},
      { h: 'Light matters as much as colour', p: [
        'Soft, even light feels gentle and professional. Hard light with strong shadows feels dramatic. Golden-hour light feels warm and optimistic; blue-hour and night scenes feel reflective or mysterious.',
      ]},
      { h: 'Composition and space', p: [
        'Wide, open scenes feel peaceful and spacious. Tight crops feel intimate or intense. Strong diagonals add movement; centred symmetry feels stable and formal.',
      ]},
      { h: 'Start from your brand', p: [
        'Write three words that describe the feeling you want, such as calm, precise and warm. Choose images that fit all three, and be willing to reject beautiful pictures that do not.',
      ]},
      { h: 'Build a small palette', p: [
        'Pick two or three images you like and note their dominant colours. Choose the rest of the images and your interface colours from that same family so the whole page holds together.',
      ]},
      { h: 'Test it', p: [
        'Put the image in the layout and look at it on a phone. Ask a colleague what feeling it gives them. If their answer differs from your three words, try another image.',
      ]},
    ],
    links: [
      { href: '/explore/', label: 'Explore by mood and type' },
      { href: '/browse/photo/', label: 'Browse free photos' },
      { href: '/guides/how-to-choose-free-photos-for-your-website/', label: 'Guide: choosing photos for a website' },
    ],
  },
];

export const getGuide = (slug: string) => guides.find(g => g.slug === slug);
