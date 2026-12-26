# Wood Box website (front end)

Next.js, TypeScript, and Tailwind CSS. English (`/en`) and Arabic (`/ar`).

## Run
Needs Node.js 20 or newer.

    npm install
    npm run dev      # http://localhost:3000

## Files
| Path | What it does |
|---|---|
| `app/[locale]/layout.tsx` | Language, direction, fonts, navbar |
| `app/[locale]/page.tsx` | Home page sections |
| `components/layout/TopNavbar.tsx` | Floating rounded glass navbar |
| `components/layout/FullScreenMenu.tsx` | Responsive glass menu with 3D preview |
| `messages/*.json` | All text |

## Status
- [x] Navbar, full-screen menu, 3D opening, product names in EN/AR
- [x] Responsive rounded glass menu, 3D animation, 3D box preview
- [ ] Search, real specs and dimensions, shadows, castors and lid details
- [ ] Before/After, variant selector, footer
- [ ] NestJS API, PostgreSQL, cart, checkout, chatbot, admin



## Changelog
### Step 38: contact form, map, searchable FAQ, fuller footer, chat button
- The form opens WhatsApp; it does not store or email anything. No payment gateway is connected.
### Step 37: FAQ, reviews, footer, colours, WhatsApp
- Contact details are in lib/contact.ts and components/layout/Footer.tsx. Add real reviews to REVIEWS in components/home/Reviews.tsx.
- Colours are dark brown, grey and black. To confirm: grey and black bin boxes cost extra (+22 single, +40 double).
### Step 36: custom size request
- components/home/CustomSize.tsx. Set WHATSAPP at the top of that file; until then it offers "Copy message" and a link to woodboxkw.com.
### Step 35: stacking restored
- components/home/Stack.tsx stacks every <section>; each has its own solid copy of the animated background.
### Step 34: floating panels
- Sections are rounded, see-through panels that float over the background without overlapping.
### Step 33: one animated background
- components/layout/SiteBackground.tsx draws the wood-grain background behind every page. A new section shows it unless it sets its own background.
- Section stacking (Stack.tsx) removed, since see-through sections would overlap.
### Step 32: animated gallery
- Gallery is a grid of whole photos on a moving background; its stacked full-screen photos are gone. Scroll fades finish sooner.
### Step 31: stacking sections
- components/home/Stack.tsx stacks every section; cart button moved to <body>; <body> ignores extension attributes (hydration warning).
### Step 30: floating sections, navbar always visible
- Sections overlap as rounded sheets and their photos float; the navbar no longer hides on scroll.
### Step 29: navigation and scroll motion
- Full-screen menu with photo backgrounds (lib/sections.ts), bar hides on scroll down, scroll reveals, full-screen gallery. No new libraries, no WebGL.
- Menu cube preview and the "Custom sizes" and "Craftsmanship" links removed (they had no section of their own).
### Step 28: full-width hero, product card, photo section
- Desktop (landscape, 900px+) picture is full width; on short screens the room buttons sit just below the fold.
- Open box shows a card with photo, price, "Shop this box" and "Add to cart" (adds brown).
- New photo section (components/home/Showroom.tsx) under the shop. Replaces Step 27's side margins and button bar.
### 2026-12-25 — Step 27: shop button and headline
- An open box shows its name and a "Shop this box" button that goes to that product. Low cabinet, meter cover and planter have no product yet, so they show "See all boxes".
- Tall cabinet is linked to "Storage Cabinet": confirm with the client.
- Larger headline above the picture; less cropping so box tops stay visible (side margins on short, wide screens).
- The tour waits 8 s after a tap (was 3 s) and stays still while the pointer is on the box details.
### 2026-12-25 — Step 26: real footage in the slider
- Slider now uses two aligned frames from the client's meter video (cover open and closed) in `public/ba/`, replacing the rendered pictures.
- Auto sweep runs twice, then rests in the middle.
- Get the client's OK to use these frames; sharper photos would improve it.

### 2026-12-25 — Step 25: dirtier “before” picture
- Stained wall, weathered meters and fuse box, rusty pipes and cylinders, tangled wires and litter.

### 2026-12-25 — Step 24: before and after
- New `components/home/BeforeAfter.tsx` and `lib/sweep.js`: drag slider over two matching renders; sweeps by itself until touched.
- `public/rooms/front_before.jpg` is an illustration. Replace both pictures with real photos taken from one spot.

### 2026-12-25 — Step 23: wood-grain animation
- New `lib/woodgrain.js`: flowing grain lines with gliding gold highlights that bend around the pointer. Replaces the grid.
- Pauses off screen; still for reduced motion.

### 2026-12-25 — Step 22: bright animated background
- Category section is now light, with slowly moving warm colour and a drifting grid (CSS only; still for reduced motion).

### 2026-12-25 — Step 21: category section
- New `components/home/Categories.tsx` below the hero: five panels that widen and open their doors; stacked on phones.
- Studio renders in `public/categories/`. Shapes are illustrative; replace with real product photos and confirm each category.
- “Explore” has no product page yet.

### 2026-12-25 — Step 20: Google Translate
- Arabic is now produced on the server by Google Cloud Translation from the English text, and cached for a day.
- Setup: enable “Cloud Translation API” in Google Cloud, copy `.env.example` to `.env.local`, add the key, restart.
- With no key, or if Google fails, the saved Arabic files are shown.
- Tested with a stand-in translation server, not with Google itself.

### 2026-12-25 — Step 19: logo fix and language switch
- Logo mark and browser icon no longer cut off on the right.
- New `components/layout/LanguageSwitch.tsx`: sliding EN / عربي switch with a soft fade. Keeps the same page, loads the other language in advance and remembers the choice.
- Tested: `next build` succeeds and the switch works in a browser. Google Fonts were replaced during that test because it had no access to them.

### 2026-12-25 — Step 18: cleaner design
- Removed the Stop tour, Open/Close and Next buttons and the “3D render” label. Boxes and doors are clicked in the picture.
- Tour moves every 1 s; it pauses on a click and resumes when the mouse leaves, or after 3 s.
- New slim bar: title and description on the left, places on the right. Tour styles rewritten in one block.

### 2026-12-25 — Step 17: faster tour, on by default
- The tour starts by itself on every device (including with reduced motion on; page animations stay off there).
- Moves every 1.2 s and resumes 8 s after the visitor stops. The Stop tour button still works.

### 2026-12-25 — Step 16: hero fills the screen
- The picture now fills the hero, with the title, place buttons and controls below it so no box is covered.
- On phones and narrow windows it slides to the box being shown; visitors can also swipe.

### 2026-12-24 — Step 15: Full HD and faster tour
- Room pictures re-rendered at 1920 x 1080; removed the slight zoom and mouse drift that softened them.
- Automatic tour now moves every 2 s.

### 2026-12-24 — Step 14: automatic tour
- The hero tours the rooms and opens boxes by itself (every 2.8 s).
- Any tap or key press hands control to the visitor; it resumes after 20 s of no input. A Stop / Auto tour button is provided.
- Off for visitors who prefer reduced motion.

### 2026-12-24 — Step 13: full-screen hero
- On wide screens the room fills the hero, with title and controls on top and slight mouse movement. Phones keep the whole picture with controls below.
- Sharper renders (1600 px) with sunlight, a tree, framed art, flowers, lamps and a cloudy sky.

### 2026-12-24 — Step 12: opening boxes and clearer navigation
- Tap a box to open its doors and see household items; tap again to close. The planter has no doors.
- Numbered places, plain instructions, a button for every box and a Next button.
- Interiors are illustrative: confirm real shelf layouts with the client.

### 2026-12-24 — Step 11: rendered rooms
- The drawn rooms are replaced with ray-traced 3D renders (Blender) in `public/rooms/`; doors and boxes are clickable.
- Box shapes and sizes are modelled by eye from the videos. Confirm with real measurements; do not use as product photos.

### 2026-12-24 — Step 10: walk-through home
- New `lib/tour.js` and `components/home/HomeTour.tsx`: entrance hall, kitchen, garden and front wall, joined by clickable doors.
- Meter cover and planter cut from the site videos; other cabinets from the collection clip.
- `HomeScene.tsx` removed. Rooms are drawn illustrations. Room choice per product needs client confirmation.
- Not yet built or tested in Next.js.

### 2026-12-24 — Step 9: outside and inside hero
- Full-width hero with two views. Outside: villa picture with tappable boxes. Inside: cabinet cut-outs (`public/images/*.png`) in a drawn room.
- Which products are indoor is an assumption (tall, water cooler and low cabinets): confirm with the client.
- Cut-outs come from the clip that appears AI-generated. Real indoor and outdoor photos are needed before launch.
- Not yet built or tested in Next.js.

### 2026-12-24 — Step 8: photo home scene
- New `components/home/HomeScene.tsx`: home picture from the collection clip, tap a box to zoom in.
- Removed all code-built 3D (both sections), textures and the Three.js dependency.
- The picture appears AI-generated and is labelled “Illustrative image”. Replace with real photographs (about 2500 px wide) before launch.
- Not yet built or tested in Next.js.

### 2026-12-24 — Step 7: villa frontage
- Hero is now a villa front with six products placed where they are used; they drop into place on load.
- Slats are modelled individually with black frames. Tap a product to move closer and open it.
- To confirm with the client: product names and range (partly taken from the collection clip).
- Not yet built or tested in Next.js.

### 2026-12-24 — Step 6: all products in one view
- Hero shows meter cover, storage cabinet, planter box and bin box together (2 by 2 on tall screens).
- Gas cylinders and control buttons removed. Point at or tap a box to open it; each name label also works with a keyboard.
- Not yet built or tested in Next.js.

### 2026-12-23 — Step 5: interactive 3D hero
- Video player hero removed, along with `HeroShowcase.tsx` and `public/videos/`.
- New `components/home/Hero3D.tsx` and `components/three/woodScene.js`: meter cover, gas cylinder box and planter box, drag to look around, doors open.
- `public/textures/` holds wood, mesh, sign, meter panel, wall, paving and leaf crops from the client videos.
- Box sizes are estimated by eye. Not yet built or tested in Next.js.

### 2026-12-23 — Step 4: real-video hero
- New `components/home/HeroShowcase.tsx`: three real clips, sound button, drag control, mouse tilt.
- Videos re-encoded into `public/videos/` for smooth dragging; about 24 MB in total, so reduce before launch and move to Cloudflare R2.
- 3D section moved below the hero; model now has dark vertical slats and a black frame.
- To confirm with the client: rights to the clips and music; whether the showcase clip is AI-generated.

### 2026-12-23 — Step 3: logo
- Added the supplied logo (`public/logo.svg`), shown in the menu on a white panel.
- Navbar uses the cube mark with the name as text (mark only on phones). Browser tab icon added.

### 2026-12-23 — Step 2: menu
- Navbar is now a sticky, rounded glass bar; on phones the menu button shows as an icon.
- Full-screen menu adapts to phone portrait, phone landscape, tablet and desktop, and scrolls if needed.
- Added 3D entrance and hover effects, and a turning box preview (desktop). Shapes are illustrative.
- Changes the earlier brief: rounded corners, glass and soft shadow instead of sharp, flat styling.

### 2026-12-23 — Step 1
- Project set up with the first components listed above.
