# Period photography: a prompt-writer's guide

A working guide for writing image-generator prompts (ChatGPT image generation, Gemini) that produce convincing **archival photographs**, the way they survive and are digitised today. The target is always *an archive scan of a real object*: a faded print, a cracked glass negative, a lantern slide. It is never a restoration, never a "vintage-style" photo, and never a modern photograph with a sepia filter.

The main failure we are fighting: generators make a crisp, evenly lit, perfectly focused modern picture, tint it brown, give the sky dramatic texture, show detailed foliage and add digital-looking grain. Every period process got almost all of those things wrong in its own way, and those failures are what make a picture read as real.

> **House rule (Ryan, 11 Dec 2026): no borders.** Every prompt asks for the picture itself only, cropped to the image area and filling the frame edge to edge: no border, no card mount, no paper margin, no rounded corners, no plate edges, no mask, tape or case. Age and damage happen *inside* the image (fading, foxing, scratches, cracks, silvering, flaking emulsion), never as a frame around it. Wherever this guide mentions mounts, margins, plate edges or cases, read it as describing the picture's character, not something to show. End every prompt with: "Show only the picture itself, cropped to the image area and filling the frame edge to edge: no border, no card mount, no paper margin, no rounded corners, no plate edges, no mask or tape around it."

---

## 1. The five things that matter most

1. **Describe the object, not a style.** "An archive scan of a faded 1862 albumen print" works. "Vintage sepia photo, 1862 style" produces the filter look.
2. **Get the colour sensitivity right.** Before about 1925, almost every photograph was made on material that saw only blue (and, after the 1880s, green) light. Skies come out blank white, reds and greens come out dark, and blues come out pale. Say so explicitly, in positive words: "flat, featureless white sky", "dark, near-black foliage".
3. **Ask for the failures.** Long exposures (blur, ghosts, empty streets), soft lens corners, vignetting, blocked shadows, blown highlights, uneven exposure and low contrast. Generators will not add them unless asked.
4. **Ask for the damage the object really has.** Each material ages in its own way: albumen yellows and cracks, glass negatives chip and flake, gelatin silvers out, and press prints are retouched and pinned. Name the specific damage.
5. **Ban the modern look in words.** End every prompt with "Not restored, not sharpened, not colourised, no modern film grain", and avoid the trigger words listed in section 8.

---

## 2. Why old photographs look the way they do

### 2.1 Spectral sensitivity (the single biggest giveaway)

| Material | Years | Sees | Result in the image |
|---|---|---|---|
| Daguerreotype, wet collodion, albumen-era negatives | 1839 to c. 1885 | blue, violet and ultraviolet only | Blue sky and white cloud record identically, so the **sky is blank white**. Reds, oranges, yellows and greens record as **dark to black**: foliage near-black, red brick dark, red coats black, sunburnt faces dark. Blue eyes come out pale and almost white-irised. Blue uniforms come out light. |
| Ordinary (non-colour-sensitised) gelatin dry plates | 1880s to 1900s | blue only | The same as collodion, but faster. |
| Orthochromatic plates and film (dye-sensitised with erythrosine and similar dyes) | 1880s to 1930s; standard for press and amateur work until the late 1920s | blue and green, not red | The sky is still usually white unless a yellow filter was used. Greens are slightly better but still dark. **Reds are black** (lips, red stripes, red crosses, red brick). Blues are pale. Khaki and olive drab read as medium-dark grey. |
| Panchromatic plates and film | made from 1906 (Wratten & Wainwright); common only from the late 1920s and 1930s | the whole visible spectrum | The tones look "normal". Clouds appear, especially with a yellow filter. Lips and red are mid-grey. |

Consequences to put in prompts:
- **Sky:** "flat, featureless, blank white sky with no clouds" (a pale cream or yellowish blank on an albumen print). Landscape photographers sometimes printed clouds in from a second negative, but the default is blank. Never let the generator texture or "tone" the sky.
- **Foliage:** "trees and grass as dark, almost black masses with little detail".
- **Flags in black and white:** on blue-sensitive or orthochromatic material the red stripes and red crosses go **near-black**, the white stays white, and the blue field goes **pale grey**. This is the opposite of what a generator does when it desaturates a flag, and it is a strong mark of authenticity.
- **Faces:** ruddy or sunburnt faces come out dark, freckles are exaggerated, and pale-blue eyes look washed out.

### 2.2 Exposure time

| Process | Typical outdoor exposure |
|---|---|
| Daguerreotype, early 1840s | tens of seconds to minutes; under 10 to 60 s in a studio by the late 1840s |
| Wet collodion, 1850s–80s | about 1 to 15 s outdoors, depending on light, lens and plate size; longer for large plates |
| Gelatin dry plate, 1880s onwards | fractions of a second; snapshots became possible |
| Press and hand cameras, c. 1900–25 | 1/25 to 1/500 s, but often slower in poor light |

Consequences:
- **Moving things vanish or ghost.** Busy streets look empty, walkers leave translucent smears, horses have blurred heads and legs, water turns smooth and milky, flags and trees in wind turn to mush, and smoke turns to soft haze.
- **Sitters are stiff.** People stand rigidly, unsmiling, often with a hand on a chair or a post. Studio sitters used head clamps (posing stands), and the clamp's foot sometimes shows behind their shoes.
- **No action before about 1880.** A battlefield photograph of the 1860s shows the aftermath: still ground, wrecked equipment, dead horses, buildings. It never shows the fighting.
- **Group photographs** have one or two blurred heads, someone who turned, or a child who moved.

### 2.3 Lenses and cameras

- **Large plates, simple lenses.** View cameras of the 1850s–1900s used plates from 4×5 in up to 18×22 in ("mammoth"). The centre is detailed, but the **corners are soft and darker (vignetting)** and the field curves, so the edges fall out of focus.
- **Small apertures for landscapes** gave deep focus but very slow exposures. **Wide apertures for portraits and interiors** gave shallow focus, with the background soft and the ears already blurred.
- **Viewpoint:** a tripod at chest or eye height, level, square on to buildings, and often a little elevated (from a wagon roof, a stand or a window) for crowds and townscapes.
- **Hand cameras (1888 onwards)** gave tilted horizons, off-centre framing, camera shake and the very first candid pictures.

### 2.4 Tonal range

Old negative and print combinations recorded a narrow brightness range. Real scenes in sunlight had either **blocked, featureless shadows** or **blown, paper-white highlights**, and often both. Interiors without flash are murky. White walls, white shirts and white sky lose all detail. Say "low dynamic range", "shadows clogged to black", "whites bleached with no detail", "low contrast, flat mid-greys" or "uneven exposure, darker at one side".

### 2.5 Print and image colour

| Object | Colour as it survives |
|---|---|
| **Daguerreotype** | A mirror-bright silver plate. The image is grey-white on a dark reflective ground, and it flips to a negative when it is tilted. Iridescent blue, rose and brown tarnish halos creep in from the edges of the mat opening. |
| **Salt print** (1840s–50s) | Matte, with the image in the paper fibres. Reddish-brown to faded mustard-yellow. |
| **Albumen print** (c. 1855–1895) | Glossy, very thin paper, always mounted on card. When new it was gold-toned purple-brown ("aubergine"). As it survives it is usually **warm brown fading to yellow-ochre, with yellowed highlights and pale faded detail in light areas**. The great majority of surviving albumen prints show highlight yellowing and fading, and fine **crazing (a network of tiny cracks)** in the albumen layer. |
| **Platinum print** (1880s–1930s) | **Matte, velvety, no gloss**, with the image sunk into the paper. Neutral silver-grey to warm grey-black, with a long delicate midtone scale and no deep glossy blacks. It does not fade, but the paper can tone to ivory. |
| **Gelatin silver print** (1880s onwards; dominant from c. 1900) | **Neutral to cool black and grey** on matte, semi-matte or glossy paper. Sepia-toned versions are browner. Typical ageing: silvering-out (a metallic bluish sheen in the dark areas, especially at the edges), yellowed borders, curling, and on glossy press prints fine cracks in the surface. |
| **Glass plate negative scans** | Grey-scale, usually **cool and neutral** (archives such as the Library of Congress scan in greyscale). There is no paper tone, so **do not ask for sepia.** |
| **Halftone reproduction** (book or newspaper, 1880s onwards) | A visible dot screen, muddy midtones, ink on yellowed paper and show-through from the reverse. |

### 2.6 Age and damage, by object

**Prints (albumen, gelatin silver, platinum)**
- Fading, overall loss of density, yellowed highlights and borders
- Foxing: scattered rust-brown spots
- Silvering-out or mirroring: a metallic, bluish sheen in the shadows and at the edges
- Albumen crazing; creases, bent corners, torn mount corners, abrasion, scuffs
- Fingerprints (seen as smudges in raking light), water stains and tide lines
- Pinholes (press prints were pinned to boards), old tape and glue stains at the edges
- Retouching: pencil or ink spotting on the print, white gouache and airbrush on press prints
- Mount card: thick, cream or grey board with bevelled or gilt edges, and the photograph slightly askew on it
- Curling of unmounted gelatin prints

**Glass plate negatives (scanned and shown as positives)**

Archives usually scan the whole plate, so the edges are part of the picture.
- The **edges of the plate** show as an uneven border where the emulsion stops. Clear, uncoated glass prints as **black** in a positive.
- **Wet collodion:** pour lines and flow marks, thicker ridges near one edge, and a corner without collodion where the photographer held the plate. That corner shows as a **black corner** on the print. Uneven development streaks, comet-shaped specks and oyster-shell marks complete the look.
- **Gelatin dry plates:**
  - emulsion lifting, flaking and peeling, especially at the edges; missing emulsion shows black in the positive
  - silver mirroring: a metallic sheen creeping in from the edges, which looks like a stained, uneven band in a scan
  - broken and cracked plates, sometimes taped or reassembled, showing as a hard line through the image
  - chipped corners
  - water damage and tide lines
  - mould spots
- **Scratches through the emulsion** show as **dark lines** in a positive. **Dust and dirt** on the plate show as **white specks**.
- **Writing on negatives:**
  - agencies wrote captions and numbers in ink on the emulsion or scratched them into it
  - in a positive scan they show mirror-reversed, white (ink) or black (scratched), along an edge
  - the Library of Congress notes that the Bain captions were often cropped out of the scans
  - **in prompts, always describe them as "small illegible marks", never as text.**
- Negatives often look **sharper and cooler** than the prints made from them, but they are scarred at the edges.

**Lantern slides** (1850s–1950s; very common 1880s–1920s)
- A positive transparency on glass, about 3¼×4 in (US) or 3¼×3¼ in (UK)
- A **black paper mask** with a rectangular, rounded-corner or arched opening
- A cover glass, and the edges bound with black paper tape
- A paper label in one corner (leave it out or make it blank)
- Cool to warm black tones, sometimes hand-coloured in transparent tints
- Damage: cracked cover glass, dirt between the glasses, peeling tape

**Daguerreotypes, ambrotypes and tintypes**
- Daguerreotypes: tarnish halos, wipe marks (permanent fine scratches), white spots, and a brass mat with a "preserver" frame inside a leather or thermoplastic case with a velvet pad
- The image is **laterally reversed**
- Gilt or rose tint on the cheeks
- Ambrotypes: a collodion positive on glass backed with black varnish, which flakes off and leaves pale patches
- Tintypes: dark grey-brown, low contrast, rust, bends and scratches

---

## 3. Composition conventions by period

- **1839–1880 (long exposures):**
  - frontal and static
  - posed groups in rows, the front row seated and hands on knees, everyone looking at the camera
  - buildings square on, with deep empty foregrounds
  - battlefields photographed after the battle
  - people included for scale, told to stand still
- **1880–1900 (dry plates):**
  - still mostly tripod work, but street figures begin to appear mid-stride
  - the first interior flash pictures (magnesium) have a harsh frontal blast, deep black shadows behind subjects, startled or squinting faces and a quick fall-off into darkness
- **1895–1925 (snapshot and press):**
  - news photographers on raised stands or crowd edges
  - crowds staring back at the camera
  - dignitaries posed in a line in front of a building
  - action caught at the moment of maximum stillness
  - flash powder or early flash used indoors and at night, with a bright foreground and a black background
  - official war photographers show columns marching, men in trenches, ruins and staged "going over the top" training pictures; real attacks look like small, distant figures in smoke
- **1925–1950 (Graflex and Speed Graphic, flashbulbs from c. 1930, 35 mm Leica from 1925):**
  - candid and dynamic, with tilted frames and close crowds
  - press flash gives hot faces, hard shadows on the wall behind and black backgrounds

---

## 4. Era by era

### 4.1 Daguerreotypes, 1839–c. 1860

- **What survives:** unique, cased plates. They come as sixth-plate (2¾×3¼ in), quarter-plate (3¼×4¼), half-plate (4¼×5½) and whole-plate (6½×8½). Portraits dominate; outdoor views are rare.
- **Look:**
  - a mirror surface, very fine detail at the centre and soft edges
  - the image is reversed (buttons on the wrong side, text backwards)
  - blank sky and dark foliage
  - stiff sitters with a fixed stare and slightly blurred hands
  - tarnish halo and wipe marks; brass mat; red velvet case lining
- **Aspect:** about 4:5 portrait for the sixth-plate inside its mat, or 3:4.
- **Prompt skeleton:**
  > A museum scan of a sixth-plate daguerreotype, c. 1848, in its open leather case with a stamped brass mat and red velvet pad: [subject], seated stiffly and frontally, unsmiling, hands slightly blurred from a long exposure, laterally reversed image. Mirror-bright silver plate, grey-white image on a dark reflective ground, iridescent blue-and-rose tarnish halo creeping in from the mat opening, fine wipe scratches, white spots, soft edges, faint gilt tint on the cheeks. Not restored, not sharpened, not colourised. No legible text.

### 4.2 Wet-plate collodion negatives and albumen prints, 1851–c. 1890

- **Who:** Mathew Brady's studios; Alexander Gardner, Timothy O'Sullivan and James Gibson (Civil War, West); Andrew J. Russell (US Military Railroad; Union Pacific); Carleton Watkins (mammoth plates).
- **What survives:**
  - the **Library of Congress** holds thousands of the original Brady and Gardner glass negatives (wet collodion, 8×10 in and stereo), digitised as positives
  - **albumen prints**: stereographs, cartes de visite, and large mounted prints in albums such as Gardner's *Photographic Sketch Book of the War* and Russell's *The Great West Illustrated* (1869)
  - Gardner photographed Antietam two days after the battle, and most of his roughly 70 Antietam views were **stereo negatives**; the Dunker Church views survive as albumen stereographs
  - Russell used a large camera taking plates of about **10×13 in** and a stereo camera (not a mammoth plate)
- **Formats and aspects:**

| Format | Size | Aspect |
|---|---|---|
| Stereograph card | 3½×7 in; each half about 3×3¼ in, often with rounded or arched tops | half: **1:1** (or 5:6 portrait); whole card **2:1** |
| Carte de visite | albumen print about 2¼×3½ in on a 2½×4 in card | **2:3 portrait** |
| Cabinet card, from 1866 | 4¼×6½ in | **2:3 portrait** |
| Whole plate | 6½×8½ in | **4:3** |
| Large view | 8×10 in | **5:4**; 10×13 in about **4:3** |
| Mammoth | 18×22 in | **5:4** |

- **Look:**
  - blank or yellowish-cream sky
  - black foliage; dark reds
  - glare on whites (whitewash, shirts and canvas lose detail)
  - long-exposure blur on anything that moved
  - soft corners and vignetting, especially on stereo halves
  - in negative scans: collodion pour lines, a black corner where the plate was held, comet spots
  - in prints: warm brown fading to yellow-ochre, yellowed highlights, crazing, foxing, mount card
- **Prompt skeleton (print):**
  > An archive scan of a faded [year] albumen print, [format and size], mounted on [cream / buff] card whose edge shows: [subject]. Tripod at chest height, frontal and still; [anything moving] blurred or ghosted. Wet-collodion rendering: flat, featureless pale sky with no clouds; trees and grass as near-black masses; whites bleached with no detail; shadows blocked. Soft, vignetted corners. Warm brown tones faded to yellow-ochre, yellowed highlights, brown foxing, fine crazing in the albumen, a scuff and a bent card corner. Low contrast, uneven. Not restored, not sharpened, not colourised, no modern film grain. No legible text.
- **Prompt skeleton (negative scan):**
  > A high-resolution archive scan of an [8×10] wet-collodion glass negative from [year], shown as a positive with the whole plate visible: uneven edges where the collodion was poured, flow lines, a black corner where the plate was held, comet-shaped specks, fine scratches showing as dark lines. Cool neutral grey, blank white sky, near-black foliage…

### 4.3 Gelatin dry plates and early gelatin and platinum prints, 1880s–1900s

- **Who:**
  - **Jacob Riis** (*How the Other Half Lives*, 1890), working with Richard Hoe Lawrence and Henry Piffard, who took some of the pictures credited to him. They used magnesium flash powder (*Blitzlichtpulver*), introduced in 1887. The work survives at the **Museum of the City of New York** as glass negatives, **lantern slides** (gelatin silver transparencies, used for Riis's lectures), and later prints made from the negatives in the 1940s–50s. The 1890 book reproduced some of them as crude **halftones** and the rest as drawings. *Bandits' Roost* (1888) is a daylight photograph.
  - **C. D. Arnold**, official photographer of the 1893 World's Columbian Exposition. He made large **platinum prints** from big glass plates (prints of about 16×20 to 17½×20½ in), bound in albums; more than 1,000 survive at the Chicago Public Library, and others at the Art Institute and MoMA. He also issued lantern slides and photogravure "Official Views".
- **Look:**
  - faster plates allow walking figures, but large plates and small apertures still ghost crowds and boats
  - blank white skies (blue-sensitive or orthochromatic)
  - flash interiors: one harsh frontal burst, faces stark white, black voids behind, startled expressions, smoke haze
  - daylight in narrow streets: the sky a white strip, the street murky
  - **platinum:** matte, velvety, neutral to warm grey, long midtones, no gloss, delicate highlights
  - gelatin prints of the 1890s are often printing-out paper (POP), purple-brown and glossy, rather like albumen
- **Aspects:**

| Format | Aspect |
|---|---|
| 4×5 negative | **5:4** (or 4:5 portrait) |
| 5×7 | **7:5** |
| 8×10 | **5:4** |
| 16×20 | **5:4** |
| Lantern slide mask opening | about **1:1 to 4:5** |

- **Prompt skeleton (platinum):**
  > An archive scan of a large [year] platinum print, about 16 by 20 inches, tipped onto a cream album page whose edge shows: [subject]. Matte, velvety surface with no gloss; soft neutral silver-greys to warm grey-black, long midtones, no deep blacks; blank paper-white sky; luminous near-blown whites; moving figures as faint ghosts; fine centre detail, soft corners. Paper lightly toned ivory, faint foxing in the margin. Not restored, not sharpened, not colourised. No legible text.
- **Prompt skeleton (flash interior):**
  > An archive scan of an 1888 gelatin print from a 4×5 dry-plate negative taken by magnesium flash: [subject] lit by a single harsh blast from beside the camera, faces and near objects stark and chalky, deep black shadows thrown on the wall behind, the room falling away into darkness within a few feet, startled squinting eyes, a haze of flash smoke. Low tonal range, uneven…

### 4.4 Snapshot and press era, c. 1895–1925

- **Cameras:**
  - Kodak roll-film cameras from 1888; the No. 1 Kodak gave **circular** images about 2½ in across
  - folding pocket Kodaks and Brownies (1900 onwards)
  - press plate cameras and Graflex reflexes
  - the Speed Graphic from 1912
  - **orthochromatic** plates and film almost everywhere: white skies, black reds, dark greens and khaki
- **Who and what survives:**

| Photographer or agency | What survives | Typical look in archives |
|---|---|---|
| **Wright brothers' camera, John T. Daniels** (1903) | The original **5×7 glass dry-plate negative** at the Library of Congress. The Wrights' negatives sat in the 1913 Dayton flood, and most later prints show water damage. The first-flight plate has a **chipped lower left corner**. | Negative scan: grey, low contrast, blank sky, water stains, chip |
| **Bain News Service** (New York, 1898 onwards) | About **40,000 glass negatives (4×5 and 5×7 in)** plus prints at the Library of Congress, scanned as positives. Captions and numbers are written on the negatives. | Cool grey, the whole plate shown, ragged emulsion edges, cracks, scratches, written marks along an edge |
| **Harris & Ewing** (Washington, 1905–45) | About 70,000 negatives at the LoC: **glass 4×5, 5×7 and 8×10**, plus later film. More than 41,000 glass plates are digitised. | As Bain: cool grey negative scans, edge flaking, chips, scratched numbers, silvering |
| **Underwood & Underwood** (stereographs from the 1880s; news photographs c. 1910–20s) | **Press prints**, typically glossy 8×10 gelatin silver prints with typed caption slips on the back, scattered through newspaper "morgues", libraries and dealers. Stereographs survive in large numbers. | Glossy print, retouching (white gouache, black ink, airbrush), grease-pencil crop marks, pinholes, creases, halftone if reproduced |
| **Lewis Hine** (Ellis Island 1904–26; NCLC 1908–24) | Negatives (5×7 glass and film) and vintage **gelatin silver prints** at the George Eastman Museum. Many small vintage NCLC prints at the LoC. Hine used a 5×7 view camera and magnesium flash. | Small 5×7 print, soft focus, warm-neutral grey, low contrast, matte |
| **Official war photographers 1914–18** (Ernest Brooks, John Warwick Brooke, etc.) | Glass negatives at the **Imperial War Museum** (Q series), plus small official prints issued to the press after censorship. Brooks carried a Goerz-Anschütz plate camera. | Small prints or negative scans, grey and flat, distant figures, white sky, smoke smudges |

- **Look:**
  - neutral or cool grey (not brown) unless the print was sepia-toned
  - **white skies**
  - moderate grain, but chemical clumping rather than digital noise
  - soft focus beyond the subject plane
  - motion blur on waving arms and walking legs
  - flash fall-off indoors
  - press prints heavily retouched
- **Aspects:**

| Format | Aspect |
|---|---|
| 4×5 | **5:4** |
| 5×7 | **7:5** (use 4:3 or 3:2) |
| Quarter-plate 3¼×4¼ (British official photographers) | **4:3** |
| 8×10 press print | **5:4** |
| Kodak No. 1 | circle in a square, **1:1** |
| Postcard-size 3½×5½ "real photo" | about **3:2** |

- **Prompt skeleton (glass negative, agency):**
  > A high-resolution archive scan of a 5×7-inch glass plate negative from a [city] news-photo agency, [month year], shown as a positive with the plate's full edges visible: a ragged dark border where the emulsion stops, a chipped corner, a few small illegible marks along one edge (no readable letters or numbers). [Subject.] Orthochromatic rendering: blank white sky, reds near-black, greens and khaki dark, blues pale. Cool neutral grey, slightly soft, shallow depth of field, motion blur on [moving things]. Damage: emulsion flaking at one edge, a hairline crack, silvering creeping in from the edge, fine scratches as dark lines, white dust specks. Not restored, not sharpened, not sepia, not colourised. No legible text.
- **Prompt skeleton (press print):**
  > An archive scan of a [year] press photograph: a glossy 8×10 gelatin silver print, slightly curled, white margins with grease-pencil crop marks, a pinhole in one corner, the image retouched for reproduction with visible white gouache and black ink along outlines and patches of airbrush. [Subject.] Neutral grey-black, soft focus, uneven exposure, white sky, dark masses of clothing. Fine cracks in the gloss, silvering at the edges. Not restored, not sharpened, not colourised. No legible text, captions or stamps.

### 4.5 1920s–1950s (for later sections)

- **Film:**
  - **Cellulose nitrate** sheet and roll film (about 1913–1951) replaced glass. Deteriorating nitrate turns amber, bronzes (a silvering sheen), becomes sticky, and develops **channelling** (wavy lines from base shrinkage) and bubbles.
  - Safety film (acetate) suffers "vinegar syndrome": shrinkage, channels and wrinkles.
  - Sheet-film scans show **notch codes** at the edge, and later "SAFETY" edge printing; keep these illegible.
- **Panchromatic** film became normal in the late 1920s–30s. Clouds appear (often deepened with a yellow or red filter), lips are mid-grey, and skin looks natural.
- **Press:**
  - 4×5 **Speed Graphic** and Graflex
  - **flash powder** gave way to **flashbulbs** (about 1930 onwards)
  - harsh frontal flash: hot, shiny faces, a black background, a hard shadow outline on the wall behind
  - shallow depth of field at wide aperture
  - **8×10 glossy prints** (ferrotyped mirror gloss) with retouching, crop marks and caption snipes pasted on the back or bottom
  - newspaper reproduction as a **coarse halftone** on yellowed newsprint
- **35 mm** (Leica 1925 onwards; Contax): candid, tilted and grainy; contact sheets with sprocket holes.
- **Early colour:**
  - **Autochrome** (Lumière, 1907–1930s):
    - a glass plate with a dyed potato-starch mosaic
    - soft, grainy, dreamy pastel colour, low saturation, a dark and slightly reddish or olive cast
    - visible coloured speckle, clumps of starch grains
    - long exposures, so the subjects are posed
    - archive scans show the black binding tape and mask
    - aspect 4:3 or 5:4 (13×18 cm plates are 7:5)
  - **Paget and Dufay** screen plates: visible regular colour grids.
  - **Kodachrome** (1935 onwards; 35 mm from 1936; 4×5 sheet in the 1940s):
    - deep, saturated, stable colour, rich reds, dense shadows
    - in 35 mm slide mounts (cardboard, rounded corners)
    - the US Farm Security Administration and Office of War Information colour transparencies (LoC) are the reference look
  - **Ektachrome** (1946 onwards) and early chromogenic prints, such as Kodacolor (1942 onwards) prints:
    - fade, as the cyan and blue dyes go, to a **magenta or red-orange cast with yellowed whites**
    - a strong "1950s family album" giveaway

---

## 5. Negatives versus prints: which to ask for

| Source material | What the scan looks like | Use for |
|---|---|---|
| **Original glass negative**, scanned and inverted (LoC Brady and Gardner, Bain, Harris & Ewing, National Photo Co., Wright brothers, IWM Q series) | Sharper and cooler than a print, neutral grey, full tonal information, **plate edges, chips, cracks, emulsion loss, scratches, written or scratched marks** at the edges, no paper tone | Bain, Harris & Ewing, Daniels/Wright, Brady and Gardner negatives, IWM |
| **Vintage print** | Paper tone and surface, fading, yellowing, foxing, crazing (albumen), silvering, a mount card or border, retouching | Gardner stereographs, Russell and Arnold albums, Hine prints, press prints (Underwood), official prints |
| **Lantern slide** | A glass positive in a black mask, taped edges, crisp but contrasty, cool or warm black | Riis, Arnold, lecture images |
| **Printed reproduction** (halftone, photogravure, Woodburytype) | A dot screen (halftone), or a rich ink image with no dots (gravure) | Book and newspaper versions |

Pick one object per image and stay consistent: "a scan of the negative" and "a faded print" in the same prompt confuses the generator.

---

## 6. Damage menu (copy what fits)

- **Albumen print:** "warm brown faded to yellow-ochre, yellowed highlights, light detail washed out, brown foxing spots, fine crazing in the albumen, a scuff, a soft crease, worn card corners"
- **Platinum print:** "matte velvety paper, neutral grey, paper toned ivory, faint foxing in the margins"
- **Gelatin silver print:** "silvering-out as a faint metallic sheen in the darkest areas and along the edges, yellowed border, slight curl, a few white spots and pencil spotting"
- **Press print:** "white gouache and black ink retouching along outlines, airbrushed patches, grease-pencil crop marks in the margins, a pinhole, fine cracks in the glossy surface, an old tape stain at one edge"
- **Wet-collodion negative:** "collodion pour lines and flow marks, a thick ridge at one edge, a black corner where the plate was held, comet-shaped specks, uneven development streaks"
- **Dry-plate negative:** "ragged dark border where the emulsion stops, emulsion flaking along an edge (showing black), a hairline crack, a chipped corner, silvering staining inward from the edges, fine scratches as dark lines, white dust specks, water tide-line stains"
- **Lantern slide:** "black paper mask with rounded corners, worn black binding tape, a fine crack in the cover glass, dust trapped between the glasses"
- **Daguerreotype:** "iridescent tarnish halo, fine wipe scratches, white spots, brass mat, velvet case"

---

## 7. Aspect ratios true to the format

| Format | True ratio | Ask the generator for |
|---|---|---|
| Stereograph half | ~1:1 (3×3¼ in) | **1:1** |
| Whole stereograph card | 2:1 | 2:1 or 16:9 and crop |
| Carte de visite, cabinet card | 2:3 portrait | **2:3** |
| Sixth-plate daguerreotype | ~4:5 portrait | **4:5** or 3:4 |
| Whole plate 6½×8½ | ~4:3 | **4:3** |
| 4×5, 8×10, 16×20 | 5:4 | **5:4** (or 4:3) |
| 5×7 | 7:5 | **4:3** or **3:2** |
| Russell 10×13 | 13:10 | **4:3** |
| Quarter-plate 3¼×4¼ | 4:3 | **4:3** |
| Lantern slide opening | ~1:1 to 4:5 | **4:5** or 1:1 |
| Kodak No. 1 circle | 1:1 | **1:1** |
| 35 mm | 3:2 | **3:2** |

ChatGPT's image tool offers only square, 3:2 and 2:3. Gemini also offers 3:4, 4:3, 4:5, 5:4 and wider. If the ratio is not available, ask for the photograph **with its mount or plate edge visible on a neutral background** and crop afterwards. Asking for the mount also helps the "object" reading.

---

## 8. How to phrase it for AI image generators

### Words that work

- **Object nouns:** "an archive scan of", "a museum digitisation of", "a high-resolution scan of a glass plate negative shown as a positive", "albumen print mounted on card", "platinum print", "gelatin silver press print", "lantern slide", "stereograph half"
- **Physical causes:** "wet-collodion rendering", "orthochromatic plate", "long exposure", "magnesium flash", "large-format view camera on a tripod"
- **Positive descriptions of the look:**
  - "flat, featureless blank white sky with no clouds"
  - "trees and grass as dark, almost black masses"
  - "whites bleached with no detail"
  - "shadows blocked to black"
  - "low contrast, faded highlights"
  - "uneven exposure, darker on one side"
  - "soft focus towards the edges"
  - "vignetted corners"
  - "people who moved are blurred or ghosted"
- **Named damage** from section 6.
- **Named real long-dead photographers and specific real photographs** for composition ("composed after Russell's *East and West Shaking Hands*"). This steers the framing and the period feel.
- **"Cool neutral grey"** for negatives and gelatin prints; **"warm brown faded to yellow-ochre"** for albumen.

### Words that backfire

| Avoid | Why | Say instead |
|---|---|---|
| "sepia", "sepia filter", "sepia-toned" | gives a modern photo with a brown overlay | name the process: "faded albumen print" (warm), "gelatin silver" (neutral) |
| "vintage", "retro", "old-timey", "antique style" | stock-photo pastiche, fake scratches, Instagram filters | "archive scan of an 1862 albumen print" |
| "high detail", "sharp", "crisp", "detailed", "8K", "photorealistic", "ultra-realistic" | modern lens sharpness edge to edge | "fine detail at the centre, soft towards the edges" |
| "film grain", "grainy" | uniform digital noise | "slightly coarse in the shadows", or nothing at all |
| "dramatic lighting", "cinematic", "moody" | modern contrast curves and textured skies | "flat overcast light", "harsh flash fall-off" |
| "beautiful sky", "clouds", "sunset" | clouds that blue-sensitive plates could not record | "blank white sky" |
| "restored", "colourised", "remastered" | the clean look we are avoiding | "not restored, not sharpened, not colourised" |
| "a photo in the style of [photographer]" on its own | style transfer onto a modern image | describe the *object* that photographer's work survives as |
| "black and white photograph" on its own | modern monochrome conversion | "orthochromatic glass plate negative scan" |

### Other tips

- **Lead with the object**, then the subject, then the process rendering, then the damage, then the exclusions. Generators weight the opening words most heavily.
- **Ask for imperfection more than once and in specific terms.** Generators "heal" damage; one vague mention ("some scratches") is ignored.
- **Keep subjects small and distant** where the real photographer would have done so. Big close faces invite the modern portrait look, and with real counterparts they risk likenesses.
- **Text:** never ask for captions. Describe negative numbers and agency marks as "small illegible scratched marks, no readable letters or numbers".
- **Flags in monochrome:** attach the colour reference and say how it should translate: "red stripes and red crosses near-black, white white, blue field pale grey".
- **If a result is still too clean**, regenerate with "Make it look like the actual scanned object: more faded, softer, lower contrast, more damage, blank sky", or use an edit pass ("age this image as a [year] albumen print would have aged").

---

## 9. Reusable prompt skeletons (one per era)

**Daguerreotype (1840s–50s)**
> A museum scan of a [sixth-plate] daguerreotype from [year]: [subject], posed stiffly and frontally, unsmiling, laterally reversed, hands slightly blurred. Mirror-bright silver plate, grey-white image, iridescent blue-and-rose tarnish halo from the mat edge, fine wipe scratches, white spots, soft edges. Not restored, not sharpened, not colourised. No legible text, no modern objects.

**Albumen print from wet collodion (1855–1890)**
> An archive scan of a faded [year] albumen print, [about 8 by 10 inches / one half of a stereograph]: [subject]. Tripod at chest height, frontal, everything still; anything that moved is blurred or ghosted. Flat featureless pale sky with no clouds; foliage near-black; reds dark; whites bleached; shadows blocked; soft vignetted corners. Warm brown faded to yellow-ochre, yellowed highlights, foxing, fine albumen crazing, a scuff. Low contrast, uneven. Not restored, not sharpened, not colourised, no modern film grain. No legible text, no modern objects.

**Platinum or early gelatin, dry plate (1880–1900)**
> An archive scan of an [1893] [platinum / gelatin silver] print from a large dry-plate negative: [subject]. [Matte velvety neutral greys, no gloss / neutral grey-black]. Blank white sky, dark greens, ghosted moving figures, soft corners, long gentle midtones. Paper toned ivory, faint foxing. Not restored, not sharpened, not colourised. No legible text.

**Flash interior (1887–1910)**
> An archive scan of a [year] print from a 4×5 dry-plate negative taken by magnesium flash: [subject], lit by one harsh burst from beside the camera, chalky faces, deep black shadows behind, the room fading into darkness, flash-smoke haze, startled eyes. Low tonal range, soft focus, white dust spots. Not restored, not sharpened, not colourised. No legible text.

**Glass plate negative, press agency (1900–1925)**
> A high-resolution archive scan of a [5×7] glass plate negative, [month year], shown as a positive: [subject]. Orthochromatic: blank white sky, reds near-black, khaki dark, blues pale. Cool neutral grey, slightly soft, motion blur on [moving things]. Emulsion flaking, a hairline crack, silvering from the edges, scratches, dust specks. Not restored, not sharpened, not sepia, not colourised. No legible text.

**Press print (1910–1930)**
> An archive scan of a [year] glossy 8×10 gelatin silver press print, slightly curled, retouched with white gouache, black ink and airbrush: [subject]. White sky, dark masses of clothing, soft focus, uneven exposure [/ harsh flash fall-off]. Fine cracks in the gloss, silvering at the edges. Not restored, not sharpened, not colourised. No legible text, captions or stamps.

**Small official war print (1914–1918)**
> An archive scan of a small official war photograph, a gelatin silver print about 4¼ by 3¼ inches, from a quarter-plate glass negative: [subject], small distant figures, unposed. Orthochromatic: blank white sky, smoke as grey smudges, khaki and olive drab dark grey. Slight camera shake, soft edges, flat underexposed tones. Silvering at the edges, a creased corner, spots. Not restored, not sharpened, not sepia, not colourised. No text, no gore.

**Press flash and nitrate (1930–1950)**
> An archive scan of a [year] 4×5 nitrate negative from a press Speed Graphic, flashbulb lit: [subject], hot shiny faces, hard shadow outlines on the wall behind, background falling to black, shallow focus. Panchromatic tones with natural skin and visible clouds. Nitrate decay: amber staining, wavy channelling lines, bronzed silvering at the edges. Not restored, not colourised. No legible text.

**Early colour**
> An archive scan of a [year] Autochrome glass plate: [subject], posed and still. Soft, grainy pastel colour made of tiny coloured starch-grain speckles, low saturation, a dark slightly reddish-olive cast, soft focus, black binding tape around the edges, a fine crack in the glass. Not restored, not sharpened. No legible text.
>
> An archive scan of a [1940s] 4×5 Kodachrome transparency: [subject], deep saturated stable colour, rich reds, dense shadows, slight blue cast in shade, fine dust, a thin film edge. No legible text.

---

## 10. In-universe credits (house rules)

- Follow `CLAUDE.md`. Credit the photograph in `content/images.yml` to the real, long-dead photographer or agency of the counterpart, and give the real origin in `made_with`. Captions stay in-universe.
- Never ask for the likeness of a real living person. Keep crowds and dignitaries small and distant.
- The AC flag goes through `ref=ac-flag.png`, translated into monochrome as described above.

---

## Sources consulted

- Image Permanence Institute, Graphics Atlas: Albumen, object view — gold toning, inevitable highlight yellowing, sulfiding. https://new.graphicsatlas.org/albumen/object-view
- James M. Reilly, albumen research (Conservation OnLine, AIC): most extant albumen prints show yellowish-brown highlight stain and fading; image colour shifts from purple to yellow-brown. https://cool.culturalheritage.org/albumen/library/c20/reilly1980.html and https://cool.culturalheritage.org/albumen/library/c20/reilly1982b.html
- US National Archives, Still Picture prints and glass holdings: albumen colour, yellowing, binder cracks; dry-plate cracks and emulsion flaking. https://www.archives.gov/research/still-pictures/still-picture-photographic-prints ; https://www.archives.gov/research/still-pictures/still-picture-glass-holdings
- Canadian Conservation Institute Note 16/2, glass plate negatives: silvering-out in dense areas; gelatin adhesion strain. https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/care-black-white-photographic-negatives-glass-plate.html
- Illinois PSAP, glass negatives: breakage, emulsion cracking, delamination, silver mirroring. https://psap.library.illinois.edu/advanced-help/negative-glass
- Cornell Library, *Dawn's Early Light*, wet-plate collodion: black corner where the plate was held; no clouds because of blue-only sensitivity; blurred water. https://exhibits.library.cornell.edu/DawnsEarlyLight/feature/wet-plate-collodion
- Wikipedia, Collodion process: blue- and UV-only sensitivity, warm colours dark. https://en.wikipedia.org/wiki/Collodion_process
- NIST/NBS scientific papers on colour sensitisation (orthochromatic versus panchromatic). https://nvlpubs.nist.gov/nistpubs/ScientificPapers/nbsscientificpaper422vol17p353_A2b.pdf
- Library of Congress, Civil War glass negatives (Brady and Gardner, 8×10 wet plates, stereo): https://www.loc.gov/collections/civil-war-glass-negatives/about-this-collection/ ; Dunker Church stereograph (albumen, 8×17 cm card): https://www.loc.gov/item/2011646166
- National Park Service, Antietam photography: Gardner's 70 views, the majority stereo. https://www.nps.gov/anti/learn/historyculture/photography2.htm
- Union Pacific Railroad Museum and others on A. J. Russell: 10×13 in glass plates and a stereo camera; *The Great West Illustrated*. https://www.uprrmuseum.org/uprrm/exhibits/curators-corner/russell-collection/index.htm
- Museum of the City of New York and NYU/N-YHS finding aids on Riis and Lawrence: lantern slides, negatives, *Bandits' Roost*. https://collections.mcny.org ; https://findingaids.library.nyu.edu/nyhs/pr032_lawrence
- Chicago Public Library, C. D. Arnold collection: more than 1,000 platinum prints; MoMA print 17½×20½ in. https://www.chipublib.org/fa-c-d-arnold-photographic-collection/ ; https://www.moma.org/collection/works/98503
- George Eastman Museum, Hine Ellis Island prints and 5×7 negatives. https://collections.eastman.org/objects/198366
- Library of Congress, Wright brothers' negatives: 5×7 dry plate; 1913 flood water damage. https://www.loc.gov/item/00650000/ ; https://www.loc.gov/item/00652085/
- Library of Congress, Bain collection: about 40,000 glass negatives, 4×5 and 5×7; captions on the negatives; digitising notes. https://www.loc.gov/pictures/collection/ggbain/digitizing.html
- Library of Congress, Harris & Ewing collection: negative series by size; more than 41,000 glass negatives digitised. https://www.loc.gov/collections/harris-ewing/about-this-collection/
- Ernest Brooks: Goerz-Anschütz plate camera; IWM Q series. https://en.wikipedia.org/wiki/Ernest_Brooks_(photographer)
- MoMA (Daffner), retouching practices on negatives and prints. https://www.moma.org/interactives/objectphoto/assets/essays/Daffner.pdf
