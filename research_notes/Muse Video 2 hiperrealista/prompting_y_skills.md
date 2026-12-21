# Muse Video 2 (Meta): prompting techniques, community skills and templates for hyperrealistic results

Context: Meta released Muse Video 2 together with Muse Image 2 on December 16, 2026 ([Runway](https://runway.com/articles/how-to-use-meta-muse-2); [TechRadar](https://www.techradar.com/ai-platforms-assistants/meta-muse-video-2-goes-viral-with-clips-that-are-indistinguishable-from-reality-including-one-that-simulates-8-human-micro-expressions)). Because the model was only about 5 days old at research time (2026-12-21), almost all material comes from resellers and platforms (fal, Runway, Higgsfield, Runware, Frameliq) and a few creators. Nothing comes from Reddit. Tags used below: **[MUSE]** = a tip written for or tested on Muse Video 2. **[GENERAL]** = a technique that applies to any realistic video model.

Basic specs that shape how you prompt **[MUSE]**:
- Clips run 4 to 30 seconds (whole seconds), 720p, 24 fps, in six aspect ratios: 21:9, 16:9, 4:3, 1:1, 3:4 and 9:16 ([Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting); [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)).
- Prompts can be up to 10,000 characters ([fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)).
- Audio is always generated and cannot be turned off ([Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)).
- Modes: text-to-video, image-to-video (the image becomes the first frame), references (up to 20 images, 5 videos and 5 audio clips), video edit, and extend ([fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide); [Ai.Alvin](https://aialvin.substack.com/p/muse-video-2-metas-30-second-ai-video)).
- Price: Meta's API charges $0.08 per second ([Ai.Alvin](https://aialvin.substack.com/p/muse-video-2-metas-30-second-ai-video)). fal shows $0.04 per second, which is a 50% discount running until January 1 ([muku](https://muse-video-2.pages.dev/); [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)).

## 1. Which prompt structures and wording work best (shot, camera, lens, light, motion, sound, negatives)? With verbatim prompts

### Takeaway
Every source agrees on the basics: write the prompt as a shot in plain sentences, not a list of keywords. Cover who, where, the action, the camera and the sound. Put each spoken line in quotes, say it once, and name the speaker. Split anything over about 10 seconds into timestamped beats. The most detailed realism framework is fal's 5 blocks: genre line → texture and imperfection → sound and dialogue rules → 5 timestamped beats → closing line that bans overlays. Sources disagree on whether to use negatives such as "no music" or "no captions" (see below).

### Cited Findings

**General structure [MUSE]**
- Runway: "Write a shot, not a list of keywords." Cover who is in the scene, where and when it happens, what happens, the camera (lens, distance, movement), the light and the sound. "Plain sentences about action, camera and sound work better than stacked style words." — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- For clips over about 10 seconds, split the action into timed moments (0-6s, 6-13s, 13-20s) with one action per beat, "so the model doesn't rush or skip anything." — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Rushed or skipped action when too much happens for the length is a known weakness. — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Runware's anatomy, block by block: [Subject and setting] → [Dialogue] → [Cue and action] → [Camera] → [Sound] → [Exclusions]. To change when a sound effect lands, edit the cue outside the quotes (for example "as she raises…" versus "after she raises…"). — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting)
- Tie each sound effect to the action that makes it, for example "A sharp metallic click as the handle locks into place, then the soft rumble of wheels". Asking only for "airport sounds" leaves the timing open. — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting)
- The "4-lock formula": (1) scene anchor (place, time of day, weather, physical action); (2) named real light sources ("cold fluorescent convenience-store tubes", "warm window sunset bounce"), never "cinematic lighting"; (3) one camera mode ("raw iPhone 9:16 handheld selfie", "single 15s continuous locked-off take with zero cuts"); (4) the same character description, word for word, in every beat, because "changing even one adjective causes face/wardrobe drift." — [apimodels GitHub README](https://github.com/apimodels/muse-video-2-prompts). This vendor sells the API, so treat it as promotional.
- Write full cause-and-effect sentences. Naming a trend ("POV", "GRWM") brings its look: "name the trend, and the phone look, selfie framing, quick cuts and captions come with it." — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude). Warning: this also brings captions, which you may not want for realism.
- Calling the clip a "trailer" brings music. Calling it "frames from a film" gives dialogue and atmosphere only. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- Continuity rules: assign sides of the frame ("LIME is always on the left") and say which damage carries through to later shots. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- About 10 seconds is the "sweet spot" for tight acting and physical coherence. Past roughly 20 seconds the model may insert a cut on its own; add "One continuous shot, no cuts." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide). Meta's official guide ("Video Generation Prompting: Best Practices", on dev.meta.ai) reportedly says the same about ~10 s, but I could not read it directly.
- In Test 2, Higgsfield found that Muse "moves the camera the most" compared with other models. If you want a static camera, ask for it explicitly. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)

**fal's 5-block framework (the most detailed) [MUSE]** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)
1. Genre line: "Found footage of a wonderfully specific, unscripted moment, already unfolding as the clip starts."
2. Look and texture: "Real skin, sweat, slightly wonky teeth, clothing lived in."
3. Sound and dialogue rules: "Say each quoted line just ONCE in its allotted interval, in order."
4. Five timestamped beats, each opening with an action or camera move plus one quoted line with the speaker named.
5. Closing line: "No captions, graphics, logos or recording interface."
- There are 3 "registers", each with reusable boilerplate:
  - **Candid documentary:** UGC and interviews.
  - **Found footage:** "caught on camera" moments and selfie UGC.
  - **Feature film:** adds "24 fps", a 3-colour palette, "Cut to…" per beat, and the continuity line "Same actors, wardrobe, voices and location across five distinct camera setups."
- About 2 words of dialogue per second (the rugby prompt carries about 64 words in 30 s), which leaves room for breaths and reactions.

**Verbatim boilerplate, "found footage" register** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide):
```
Found footage of a wonderfully specific, unscripted moment, already unfolding as the clip starts. [Who, where, why the camera is recording.] [Camera position.] [Language and accent.]
[Light and three specific colours or materials.] Real skin, sweat, slightly wonky teeth, clothing lived in. Ordinary available light. People keep doing their task while speaking. Stay interested in whoever is listening. Capture involuntary micro expressions and tiny shifts of attention, without a staged reaction or any posing. One unbroken real-time shot at normal speed. Camera lags a little behind the action.
Live synchronous location sound: [three specific sounds]. Two natural distinct English voices. Intimate detail, perfectly intelligible, accurate lip sync. Start talking immediately. Say each quoted line just ONCE in its allotted interval, in order. Let a breath catch or a reply run into the previous line. Uneven pace. No voiceover, no music.
The conversation spills beyond the recording. Leave any spare time to location noise, moving hands and glances, no repeated dialogue. No captions, graphics, logos or recording interface.
```

**Verbatim boilerplate, "candid documentary" register** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide):
```
An unguarded thirty seconds of real life. Candid observational footage with the specificity and immediacy of a superb fly-on-the-wall documentary. [Who, where, what they're doing.] [Camera: handheld home video / honest handheld local footage, plus one small imperfection.] [Language and accent.]
[Three specific colours or materials in the scene.] Honest unretouched faces, flyaway hair, fabric with wear. Leave the background alive. Framing responds to people a fraction late. No poses or theatrical acting.
Live sound: [three or four specific location sounds]. Intelligible English dialogue, two distinct natural voices, accurate lip sync, no soundtrack or narration. The quoted lines happen once each, in order, casually, as if just thought of. Keep the hesitation and breaths. Let one reply start on the tail of a laugh or a sentence.
They carry on with what they are doing as recording stops. Natural motion, ordinary exposure, no slow motion, titles, subtitles, logos or camera interface.
```

**Full verbatim prompt, "accidental selfie" (selfie UGC, 30 s, 16:9)** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide):
```
Found footage of a wonderfully specific, unscripted moment, already unfolding as the clip starts. A retired Filipina seamstress named Mila and her adult grandson Rob in Winnipeg. Slightly too-tight landscape selfie from her outstretched hand, Rob leans into the edge of frame. His chin is cut off. She is teaching herself to film.
Rainy afternoon light through lace, teal sewing machine, rose cardigan. Real skin, sweat, slightly wonky teeth, clothing lived in. Ordinary available light. People keep doing their task while speaking. Stay interested in whoever is listening. Capture involuntary micro expressions and tiny shifts of attention, without a staged reaction or any posing. One unbroken real-time shot at normal speed. Camera lags a little behind the action.
Live synchronous location sound: raspy spools turning, old clock, snip of thread. Two natural distinct English voices. Intimate detail, perfectly intelligible, accurate lip sync. Start talking immediately. Say each quoted line just ONCE in its allotted interval, in order. Let a breath catch or a reply run into the previous line. Uneven pace. No voiceover, no music.
0-6s: Mila peers at the screen. "When I tell you to smile, that's when I push the red one?"
6-12s: Rob reaches across. "No, Lola, the little square means it's going. You've been filming for a while."
12-17s: She moves it farther away. "How long is a while? Just since you came and sat down?"
17-22s: Rob stifles a laugh. "It's on twenty-three minutes. What were you doing before I got here?"
22-30s: Mila thinks and says plainly, "I had a very good scratch. How do I get rid of that?" The view tips.
The conversation spills beyond the recording. Leave any spare time to location noise, moving hands and glances, no repeated dialogue. No captions, graphics, logos or recording interface.
```
The guide's other full prompts (rugby interview, reporter and pigeon, rooftop guitar, western, rally crash, apricot orchard) are on the same page.

**Full verbatim prompt, "UGC talking head" (10 s, vertical)** — [Runway](https://runway.com/articles/how-to-use-meta-muse-2):
```
A 10-second vertical selfie video. A woman in her late 20s holds her phone at arm's length in a bright bathroom, morning light from a window on her left.
She talks to camera like she's telling a friend, slightly excited, with natural pauses and one quick laugh: "Okay so I've used this serum for two weeks and... honestly? My skin has never looked this calm." She tilts the bottle toward the lens on the last word.
Handheld phone camera with a slight wobble, natural skin texture.
Sound: her voice, a faint echo off the tiles, a dripping tap. No music, no captions.
```

**Full verbatim prompt, dialogue scene with cuts (20 s)** — [Runway](https://runway.com/articles/how-to-use-meta-muse-2):
```
Night, a roadside diner in the 1980s. A tired trucker sits at the counter while a waitress in her 50s refills his coffee.
0-6s: Medium shot over the waitress's shoulder. The trucker pushes his plate away: "I said no onions."
6-13s: Close-up on the waitress, deadpan: "And I said this isn't a restaurant, hon. It's a diner."
13-20s: Wide shot from a booth as he laughs despite himself and pulls the plate back.
Look: warm tungsten light, a pink neon sign glowing through the window, 35mm film grain.
Sound: a low jukebox, coffee pouring, cutlery, rain on the glass.
```

**Full verbatim prompt, 30 s single take** — [Runway](https://runway.com/articles/how-to-use-meta-muse-2):
```
A single continuous take with no cuts. Dawn on a misty mountain ridge. A lone rider in a dark wool coat walks her horse along a narrow path.
0-10s: The camera tracks alongside at shoulder height as the horse's breath clouds in the cold air.
10-20s: The camera rises slowly as the mist parts to reveal a pine valley below.
20-30s: She stops at the edge, pulls back her hood and looks out; the camera holds on her profile against the rising sun.
Sound: hooves on gravel, wind, a distant hawk, the horse snorting.
```

**Short verbatim prompt with timed sound (8 s, 9:16)** — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting):
```
A boxing coach in a red track jacket stands beside the ring in a sunlit gym. She looks into the lens and says, "Your first round starts the moment you hear the bell." A single bell rings as she raises her focus mitts. The camera pushes in from waist height until the mitts fill the frame. Let the ring of the bell fade into the room tone. No music or subtitles.
```

**Verbatim prompts, continuous acting (16:9) and skincare UGC (9:16)** — [apimodels GitHub](https://github.com/apimodels/muse-video-2-prompts):
```
Single 15-second continuous handheld take inside a parked sedan at dusk during light rain, zero cuts, 35mm documentary realism, dim dashboard amber glow against cool blue rain-streaked windshield. Two actors in their late 20s sit in the front seats: she starts laughing nervously while holding an opened envelope, his expression tightens into quiet disbelief, a 2-second awkward silence hangs with only rain tapping the roof, then he exhales and reaches across the console. Focus on micro-expressions, eye contact, and naturalistic overlapping dialogue.
```
```
Vertical 9:16 candid iPhone front-camera selfie video in a bright natural-light bathroom mirror, soft morning window light from the left, zero studio polish. A 24-year-old woman with shoulder-length chestnut hair in a loose claw clip and minimal makeup holds a frosted glass serum bottle near her cheek, speaking directly to the lens in natural conversational English with authentic breathing pauses: "Okay, I was genuinely skeptical about this serum for two weeks, but look at my skin texture right here in raw daylight—zero filter." Subtle handheld micro-shake, realistic room acoustics, natural blinking and eye contact, 24fps.
```

**Negatives: sources disagree**
- In favour of explicit negatives: fal closes every prompt with overlay bans ("No captions, graphics, logos or recording interface"), audio bans ("No voiceover, no music") and "no slow motion" — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide). Runway and Runware also use "No music, no captions" / "No speech or music" — [Runway](https://runway.com/articles/how-to-use-meta-muse-2); [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting). John Savage ends each prompt with a long "## Avoid" list ("no distorted hands or fingers, no extra fingers, no changing bottle shape…") — [John Savage AI](https://free.johnsavageai.com/g/meta-muse-video-2/).
- Against negatives that name objects: "Ask for what you want, not what to avoid. Write 'wearing a faded olive canvas jacket' instead of 'not wearing a red coat.' Naming an unwanted object often pulls it into the shot." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide), which says its enhancer follows Meta's official rules.
- Silence must be requested: sound is always generated and "characters may start speaking even when you write no dialogue", so write "no speech" and/or "no music". — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- Avoid meta-instructions ("add a title card later", "leave room for subtitles"): Muse "can render those notes literally onto the frame." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)

### Inferences
- The two negative camps can be reconciled. Category negatives about audio and overlays ("no music", "no speech", "no captions") are used successfully by everyone, including fal, Runway and Runware with published results. Negatives that name a concrete object ("no red coat", probably also "no extra fingers") are riskier. A sensible rule: keep the closing line for audio and overlays, and describe positive alternatives for objects and anatomy.
- Muse is strict with prompts (muku: "It's strict with prompts"). That makes long, detailed realism prompts (fal, muku) work well, but every word counts. Do not paste in things you do not want to see on screen.

### Gaps
- I could not read Meta's official guide ("Video Generation Prompting: Best Practices" on dev.meta.ai) directly. What it says comes only through Frameliq, Poyo and Runware.
- There is no controlled A/B test of "short vs long prompt" or "negatives vs positives" on Muse. The advice is based on each guide's own experience.

## 2. How to get realism: skin texture, iPhone/handheld UGC look, natural light, avoiding the "AI look", consistent product, correct hands and objects

### Takeaway
On Muse, realism comes less from adjectives such as "ultra realistic, 8K" and more from directing a real, imperfect moment. Start mid-action. Give the person a physical task, ideally using the product. Make the camera react late and include one human camera mistake. Justify why the camera is recording. Ask for skin with pores, shine and wear, ordinary light and phone quality (mild sharpening, flat HDR, noise, compression). Use a lived-in setting and location sound with no music. For product consistency, use reference images of the product from several angles, or an image-to-video first frame, and state that the label and shape do not change.

### Cited Findings

**"Anti-AI-look" techniques [MUSE, tested by fal; most are also GENERAL]** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)
- Start mid-action: "He is still swallowing when…" means the subject is not ready for the camera, "which kills the posed look."
- A late camera: "Camera tilts down, belatedly." "A camera that anticipates the action is one of the clearest signs of AI video."
- One deliberate flaw: "one slightly misjudged zoom in", "One lazy sideways reframe".
- A reason for the camera to be rolling: "unintentionally still recording… before a live cross" justifies the framing and the unguarded talk.
- A physical task (drinking, shelling pistachios, finding a chord) "so nobody stands and delivers lines". In ads: "Make using the product the task." "Put the product in someone's hands, not in front of the camera."
- Answers in two parts, with hesitations and self-corrections ("Uh, pretty good. Hang on.", "Give it here a second. No, actually, leave your hand there.").
- Motivated expressions: "An expression with a reason reads as acting; an expression without one reads as a filter."
- The speaker operates the camera in selfie UGC ("She moves it farther away", "The view tips"): "This is the most direct route to selfie-style UGC." Bad framing on purpose: "His chin is cut off."
- A 3-colour palette ("Burnt sienna, bone, sage") "does more for the grade than a paragraph of adjectives."
- Reserve silence for the reaction ("Keep the final three seconds wordless"); otherwise "the model tends to fill every second with speech."
- Skin phrases: "Honest unretouched faces, flyaway hair, fabric with wear" · "Real skin, sweat, slightly wonky teeth, clothing lived in" · "fine pores, moist eyes with real catchlights" · "Dust caked into the creases of their faces".
- Anti-posing: "No poses or theatrical acting" · "Restrained performances" · "Tiny involuntary changes in the face betray what the actors are trying to hide".
- Fix table: plastic skin → add texture phrases; robotic camera → one imperfection plus a late reaction; posing → a task plus a no-posing line; face or wardrobe drift → a continuity line.

**UGC ads, muku's method (6 parts, no references, text only) [MUSE]** — [muku archives](https://muse-video-2.pages.dev/); thread on [X](https://x.com/mukuarchives/status/2133591803198833096)
- "Write the prompt like directions for a real creator filming on her phone, not like a product brief."
- The 6 parts: camera (phone propped, static, with tiny wobbles) · setting (lived-in room: "These everyday details are what make it believable.") · creator (pores, a little shine, almost no makeup, slightly frizzy hair) · script with timestamps every 5-6 s · imperfections (knocks over the bottle, "sorry, sorry", the video cuts off mid-reach) · audio (phone mic, room echo, fan, street, no music).
- Uses an unbranded product ("plain amber bottle with an unbranded white label"). The same script with a different creator and setting = a new variation ("one good script gives you as many variations as you need").
- Settings: text-to-video, 9:16, 720p, 30 s, about $2.40 per ad on fal.

**Verbatim prompt, muku hair oil UGC (30 s, 9:16)** — [muku archives](https://muse-video-2.pages.dev/):
```
Vertical 9:16 ultra-realistic UGC video, 30 seconds, filmed on a phone propped up on a dresser at chest height, completely static except tiny wobbles when she bumps the dresser. Looks like a real TikTok from a normal household girl, not an ad.
Setting: a modest, lived-in Indian middle-class bedroom in the afternoon. A ceiling fan turns steadily overhead, its moving shadow flickering softly across the wall and her face. Faded floral curtains move slightly in the fan breeze. Clothes on a chair, a steel water bottle, a small wooden table to her side. Warm natural daylight from a window, slightly overexposed. Phone-camera quality: mild sharpening, flat HDR, slight noise, a little compression.
Her: a really beautiful young woman in her early 20s, warm brown skin with real texture, visible pores, a few tiny bumps on her forehead, natural shine on her nose. Big dark expressive eyes, thick natural brows, full lips. Almost no makeup, just kajal and lip balm. Long thick dark wavy hair, a little frizzy at the ends. She wears a loose faded mustard cotton kurti top and a thin black hair tie on her wrist.
0-6s: She is mid-action as the clip starts, both hands up, gathering her hair into a messy high ponytail, a hair clip held between her teeth. She talks around it, casual and a bit annoyed: "Okay, so humidity has declared war on my hair." She takes the clip out of her mouth and laughs. "Like personally. It's personal now."
6-12s: She keeps twisting and fixing her hair with both hands, looking between the camera and her reflection off-screen. "I've tried everything. Mom's coconut oil, the expensive serum my cousin swore by... my hair just looks at them and says no."
12-17s: She drops her hair, turns and reaches to the side table without looking, knocks the water bottle, catches it, mutters "sorry, sorry", then picks up a small amber glass bottle of hair oil with a plain unbranded white label and holds it up near her face toward the lens. "Then my friend gave me this, and I was like, ugh, another one."
17-24s: She unscrews the dropper, puts a few drops in her palm, rubs her hands together and runs them through the lengths of her hair, scrunching the ends. She tilts her head, shakes her hair out in the fan breeze, the strands catch the light, soft and frizz-free. Her eyebrows go up. "Wait. Wait wait. Look at that. It's just... chilling. It's behaving." She laughs genuinely.
24-28.5s: She leans toward the camera, lowers her voice like a secret, TikTok style: "Don't tell my cousin. She's gonna be so mad." She smiles, does a small wave: "Okay, bye bye!"
28.5-30s: She reaches toward the phone to stop recording, pauses mid-reach, looks off to the side as if someone called her name, says "haan, coming!", and the video cuts off abruptly mid-motion.
Human details: natural blinking, small breaths between lines, uneven pacing, little hesitations, hair strands falling across her face, eyes flicking to her reflection, a quick lip press before speaking. Lip movement matches speech exactly.
Audio: her voice only, recorded on a phone mic in a small room with slight echo. Ceiling fan whir throughout, faint street noise and a distant pressure-cooker whistle outside, the soft clink of the bottle. No music.
```
(muku's variation 2 adds: "It must look like a genuine TikTok filmed at home, indistinguishable from real footage, not an ad and not AI" and "No beauty filter, no airbrushed skin, no plastic look.")

**UGC template with references (creator + product), verbatim** — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide):
```
Found footage of a wonderfully specific, unscripted moment, already unfolding as the clip starts. Vertical front-camera phone video held at arm's length. The woman from @Image1, early 30s, in her small kitchen on a weekday morning, is filming a quick video for a friend while making coffee with the grinder from @Image2. American English.
Soft window light, chipped white mug, oat-coloured sweater. Real skin, slightly tired eyes, clothing lived in. Ordinary available light. She keeps doing her task while speaking. Capture involuntary micro expressions, without a staged reaction or any posing. One unbroken real-time shot at normal speed. Camera lags a little behind her movements.
Live synchronous sound: the grinder whirring, a spoon on ceramic, a radio faintly in another room. One natural voice, perfectly intelligible, accurate lip sync. Start talking immediately. Say each quoted line just ONCE in its allotted interval, in order. Uneven pace. No voiceover, no music.
0-5s: She tilts the phone toward the grinder. "Okay, so you asked what I use. It's this one."
5-11s: She presses it, waits, glances back at the screen. "It's loud for like three seconds and then you're done."
11-15s: She taps the grounds into the filter and shrugs. "That's it. That's the whole review."
The video spills beyond the recording. No captions, graphics, logos or recording interface.
```
- fal warns: "Keep anything the creator says about the product true. The model will say whatever you write." — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)

**John Savage's simplified UGC method (Markdown with sections) [MUSE]** — [John Savage AI](https://free.johnsavageai.com/g/meta-muse-video-2/)
- 7 steps:
  1. One product with no brand.
  2. One person and one normal place ("The more normal the place, the more real the video looks").
  3. A handheld selfie look with "one real moment" (hesitation, laugh, tiny mistake).
  4. Natural voice and room sound, no music.
  5. 8-10 s at 9:16.
  6. Generate 3 versions and pick the most real ("natural voice, no strange hands, the same bottle in every frame").
  7. Label it as AI.
- His prompt uses headings: `## Goal / ## Shot / ## Subject / ## Place / ## Action, beat by beat / ## Spoken words / ## Camera / ## Light / ## Sound / ## Format / ## Avoid`. A notable line from the camera section: "the face fills about half of the frame. Small framing drift when she moves her hand. A very light digital phone look, not cinematic. No dolly, no zoom, no slow motion."

**Product consistency [MUSE]**
- Image-to-video for a product: "The bottle in the image stays exactly as it is: same shape, label and color." The image already sets the look, so use the prompt only for what changes (movement, camera, sound) and say what must stay the same. — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- "For a product, several clean shots from different angles help the model keep the shape, label and colors consistent." — [TechJournal (Higgsfield how-to)](https://techjournal.org/muse-video-2-prompts-cost)
- Higgsfield notes that Muse keeps products consistent across shots (shark towel, speaker): "The towel is the same in every shot, and a caption stays fixed at the top like a real post." — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- On-screen text and labels: quote the exact lettering, name the surface it is on, and give time to read it. "If the lettering must match approved artwork in every frame, add it in your editor." — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting)
- Frameliq recommends creating the product label in Muse Image 2 first (for the opening frame) and then animating, so the video does not have to invent the label. — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)

**Hands and objects [MUSE + GENERAL]**
- Fast-moving bodies are where video models often fail ("arms melting, feet sliding"). Higgsfield presents Muse as passing its test but does not say the problem is solved. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- TechRadar: limbs, faces and people appearing and disappearing still show up in some clips. — [TechRadar](https://www.techradar.com/ai-platforms-assistants/meta-muse-video-2-goes-viral-with-clips-that-are-indistinguishable-from-reality-including-one-that-simulates-8-human-micro-expressions)
- Frameliq describes Muse as focused on "natural human faces, hands, body weight". — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- Test method for hands: "a simple physical task with hands, a tool, and a reflective surface. Check grip, tool contact, reflections". Review the whole action, not just the first frame. — [muse-video.app](https://muse-video.app/muse-video-2-guide)
- Common practice: generate 2-3 takes and pick the one with correct hands and product. — [John Savage AI](https://free.johnsavageai.com/g/meta-muse-video-2/); "Check lip sync, hands and logos before using the clip." — [Ai.Alvin](https://aialvin.substack.com/p/muse-video-2-metas-30-second-ai-video)

**Known technical limits that affect realism [MUSE]**
- 720p only. It can look soft on big screens, so upscale afterwards (Runway Upscale Video, FlashVSR). — [Runway](https://runway.com/articles/how-to-use-meta-muse-2); [apimodels](https://github.com/apimodels/muse-video-2-prompts)
- Audio: English sounds very natural, but there are reports of mid-high hiss, and Chinese speech sounds more synthetic. — [apimodels](https://github.com/apimodels/muse-video-2-prompts) (vendor source)
- Voices can change between clips. Keep a conversation in one clip. — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Celebrities, national politicians and major studio characters may be blocked. — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Meta adds Content Seal, an invisible watermark, to Muse content. — [TechRadar](https://www.techradar.com/ai-platforms-assistants/meta-muse-video-2-goes-viral-with-clips-that-are-indistinguishable-from-reality-including-one-that-simulates-8-human-micro-expressions)

### Inferences
- For dropshipping UGC, the strongest pattern combines muku's structure (phone propped, lived-in room, timestamps every 5-6 s, a knocked-over object, abrupt ending) with references for the real product (fal/Runway), because muku uses an unbranded product and gets no fidelity to a real product.
- Because the model "will say whatever you write", the script should avoid claims you cannot back up. That matters legally and for platform trust (labelling as AI, per John Savage).
- Neuromarketing note for Sanmi: the "imperfections" (knocked-over bottle, "sorry, sorry", "Don't tell my cousin") also work as persuasion levers. They create identification, authenticity and secrecy/curiosity, not just a realistic look.

### Gaps
- There is no systematic data on hand or finger error rates in Muse versus Kling, Seedance or Veo. Only anecdotes and vendor claims.
- I found no specific test of Muse with complex products (devices with buttons, small text on packaging) beyond Runware's backpack example.

## 3. Are there published Claude/agent skills, GitHub repos, prompt libraries, Notion/Gumroad templates, or Reddit/X threads specifically for Muse Video 2?

### Takeaway
There is no well-known, mature skill specifically for "Muse Video 2" yet (the model was about 5 days old). What exists: a vendor GitHub repo with 339 prompts in JSONL; a useapi skill for Muse (unofficial API, 10 s videos, not clearly v2); a skill page on vidmuse; and Claude connectors through platforms (Higgsfield MCP, Frameliq MCP). Open copy-paste libraries exist from fal, Runway, Runware, muku and John Savage. I found no Reddit threads, and no Notion or Gumroad templates.

### Cited Findings
- **apimodels/muse-video-2-prompts (GitHub, MIT):** `prompts.jsonl` with 339 cases in 13 categories (134 "Muse 2.0" plus 205 curated reference-sheet/UGC clips), a capability matrix, the "4-lock formula", 2 copy-paste recipes and a model-routing table. It is a vendor source (sells the API at $0.037/s). The "verified" claims and benchmarks have no published method. One commit, 0 stars. — [GitHub](https://github.com/apimodels/muse-video-2-prompts)
- **useapi "muse-video" skill:** lives in `github.com/useapi/muse-api` under `skills/muse-video`. Its SKILL.md generates images and 10-second videos with sound through Meta's Muse agent via the useapi.net API. Install by copying it into `.claude/skills`. Needs a Muse account added through useapi. It is not clear whether it uses Muse Video 2. — [TypingMind skills](https://www.typingmind.com/skills/useapi-muse-video) (secondary description; I did not read the SKILL.md)
- **maystudios "meta-muse-video-analysis":** analyses videos with Muse Spark. It is for analysis, not generation. — [GitHub maystudios/claude-skills](https://github.com/maystudios/claude-skills)
- **vidmuse.ai/skill:** a page for a "skill" tied to vidmuse. I could not download its content (the page renders with JS). vidmuse also publishes an "Ultimate Guide: Prompts, Pricing & API". — [vidmuse skill](https://vidmuse.ai/skill); [vidmuse guide](https://vidmuse.ai/blog/muse-video-2-ultimate-guide)
- **ClawHub "缪斯视频创作skill" (muse-video-skill by luojiangyong):** listed with a security audit. Content not reviewed. — [ClawHub](https://clawhub.ai/luojiangyong/muse-video-skill/security-audit)
- **Claude workflow via MCP:** Higgsfield documents Claude writing the prompts and running the generations through the Higgsfield MCP connector, with a person directing (a 4:37 trailer took about 10 hours: 4 generating, 6 in post). — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude). Frameliq offers an MCP integration for Claude/ChatGPT. — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- **Open copy-paste libraries:**
  - fal (7 full 30 s prompts plus boilerplate for 3 registers and a phrase table) — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)
  - Runway (5 video prompts plus image prompts and a character sheet) — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
  - Runware (prompting, references, audio references, extend guides) — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/prompting)
  - Higgsfield (8 prompts; tests with up to 7 references) — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
  - muku (2 full UGC ads) — [muku](https://muse-video-2.pages.dev/)
  - John Savage (4 prompts: UGC, street selfie, jacket swap, underwater) — [John Savage AI](https://free.johnsavageai.com/g/meta-muse-video-2/)
  - Frameliq (references, edit, extend) — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
  - Pollo (best prompts, tutorial, review) — [Pollo prompts](https://pollo.ai/hub/best-muse-video-2-prompts); [Pollo tutorial](https://pollo.ai/hub/muse-video-2-tutorial)
- **X thread:** "how to make hyper realistic AI UGC Ads with Muse Video 2 (guide for NOOBS)" by @mukuarchives. Its contents are mirrored on muse-video-2.pages.dev. — [X](https://x.com/mukuarchives/status/2133591803198833096)
- **A creator short film with every prompt:** "Muse Video 2 first look: my short film KAAMOS, every prompt" (Thomas Lundström on Higgsfield). The page loads with JS and I could not read it. — [Higgsfield KAAMOS](https://higgsfield.ai/@thomas_lundstrom/blogs/muse-video-2-first-look-my-short-film-kaamos-every-prompt)

### Inferences
- The best "skill" to build for Sanmi would be his own. It would combine fal's 5-block structure, muku's 6 UGC parts, Runware/Frameliq's reference rules (one role per @ImageN) and a pre-publish checklist (hands, label, lip sync, no repetition, no music). The project already has a `veo3-prompt-builder` and a `kling-3-animator` that can serve as the format to copy.
- Generation tools Sanmi already has connected that offer Muse Video 2: vidIQ (`model: muse-video-2`, one clip from text, start frame or references, always with sound) and Higgsfield MCP (which documents its Muse workflow with Claude).

### Gaps
- I found no Reddit threads (r/aivideo, r/StableDiffusion, r/generativeAI) about Muse Video 2 in the searches. Possibly too recent, or the search engine did not index them.
- I found no Notion or Gumroad templates specific to Muse Video 2.
- I did not read the SKILL.md for useapi, vidmuse or ClawHub, so I cannot confirm their quality or prompt wording.
- I did not watch YouTube tutorials or transcripts (none showed up in the searches).

## 4. How to best use reference images and start frames (how many, which angles, clean background, how to describe them)

### Takeaway
Muse has two ways in. **Image-to-video:** one image is the exact first frame, and the prompt describes only what changes. **References:** 1-20 images plus up to 5 audio clips and 5 videos, named @Image1…@ImageN in upload order, each given an explicit role at first mention. Best practice: a character sheet (front, 3/4, profile, back on a plain grey background with even light), a separate location plate, and a product sheet with front, back and, if it matters, side views. Ask for lighting to match when the photos come from different places. Drop duplicate angles, because references share context with the output.

### Cited Findings

**Modes and limits [MUSE]**
- Image-to-video: "the image becomes the first frame". Reference-to-video: up to 20 images and 5 voice or music clips, called `@Image1`, `@Audio1`, "Pass them in the same order you name them." — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)
- Reference videos (up to 5) guide motion and camera. Each must be at least 4 s, with no more than 30 s in total. — [TechJournal (Higgsfield how-to)](https://techjournal.org/muse-video-2-prompts-cost)
- "A sheet with several views counts as one image toward the limit of 20." Each image can be up to 50 MB. "The output and the references share the model's context. A long clip can fail even when each photo fits its own limits. Start by dropping duplicate angles." — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)
- Tags are case-sensitive and start at `@Image1`. Upload order determines the tag. — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)

**How to describe references in the prompt [MUSE]**
- Give each reference a job at first mention: "Maya from @Image1", "The whole scene takes place in @Image2". For voices, bind the clip directly to the speaker and line "without extra voice adjectives (the audio clip already defines the voice)". — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- Give the character a name you can reuse in camera instructions ("Track beside Mara"). If the photos come from different places, add "Match her lighting to the court and cast her shadow on the ground." — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)
- Verbatim example: "Mara from @Image1 walks up to the baseline on the court in @Image2. Match her lighting to the court and cast her shadow on the ground. She bounces a tennis ball twice with her free hand, then looks up at the far end of the court. Track beside Mara in one full-body shot. Two hollow bounces and shoes brushing the clay. No speech or music." — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)
- Say what each reference controls ("use the product images for the bottle and the video reference for the camera move"). — [TechJournal (Higgsfield how-to)](https://techjournal.org/muse-video-2-prompts-cost). In Higgsfield's Test 1 they used separate references for face and costume ("clothes follow Image 2"), up to 7 references (face, costume, horse, bow, location, fire, soldiers). Order mattered in the sketchbook example. For style-only references: "Take from the reference images only the way they are photographed and graded." For multiple views: "Each image shows two views of the same person". — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- Count by use case (Higgsfield): 1 reference for a face or single photo, 1 character sheet for consistency, 2-3 for style or location. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)

**Angles and background [MUSE]**
- Character sheet (verbatim Muse Image 2 prompt): "A character reference sheet of the same woman on a plain light-grey background: front view, three-quarter view, side profile and back view, full body, evenly spaced in one row. […] Soft, even studio lighting with no harsh shadows. Photorealistic, with the same face and outfit in every view. No text." Then "Edit the character into the location, in the aspect ratio you'll use for video" and use that frame for image-to-video. "Start every shot of a character from the same Muse Image 2 reference." — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Product: put front and back views on one sheet and say how many products should appear ("Show one backpack from the two views in @Image1"). "Front and back views leave the model to fill in the sides. If the placement of a zipper or pocket matters, include a side view on the sheet." The sheet in the example uses a white background, soft shadows, no labels or dividers, and matching height and proportions. — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)
- Character portraits: front and 3/4 plus an empty-room plate. Aim for natural skin texture and practical light sources, not glossy studio glamour. "Feed grounded, naturally imperfect plates (film grain, practical lights, lived-in sets) so video avoids the plastic AI sheen." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)

**Start frames and end frames: sources disagree**
- Frameliq: Muse "has no Start & end frames mode", and "From image" is first frame only. — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- Runware: one photo in `referenceImages` can frame either end of a shot through the prompt. "Open directly on @Image1. Glide straight forward…" or "…Pull straight back… ending on the composition of @Image1." — [Runware](https://runware.ai/docs/models/meta-muse-video-2/guides/reference-images)
- Reconciliation: there is no formal last-frame parameter, but an end frame can be approximated with a reference plus text.
- Image-to-video: "The image already sets the look. Use the prompt for what changes: who moves, how the camera moves and what we hear. Say what must stay the same, such as a face or a product label." — [Runway](https://runway.com/articles/how-to-use-meta-muse-2)
- Verbatim example (image-to-video with foley): "From the opening frame, the watchmaker exhales slowly, lifts the brass loupe from his eye, and sets the tiny balance wheel onto the green workbench mat with tweezers. Slow push-in on his weathered hands and face under the single warm desk lamp, shallow depth of field, subtle handheld breathing. Crisp metallic click of the tweezers on wood, faint ticking of wall clocks in a quiet room, no speech, no music." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- In image-to-video mode the aspect ratio follows the image. — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)

**Extend and edit (for series and longer pieces) [MUSE]**
- Extend: open with "Continue seamlessly from the previous video." (or "Hard cut to"), describe only what happens next, and keep the character references attached. Edit: "Restyle @Video1, do not continue it." plus the change and "Keep the audio from @Video1 unchanged." — [Frameliq](https://www.frameliq.com/blog/muse-video-2-and-muse-image-2-guide)
- For edits: repeat the original and change one thing. For colour grades: lock performances, cuts and locations. — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2?agent=claude)
- Cost: editing or extending bills input plus output (about $0.16 per finished second), so do small fixes in a normal editor. — [Ai.Alvin](https://aialvin.substack.com/p/muse-video-2-metas-30-second-ai-video)
- Up to 5 voice clips let the same creator sound the same across a series. — [fal](https://fal.ai/learn/tools/meta-muse-video-2-ugc-realism-prompting-guide)

### Inferences
- For a real product in dropshipping, the most robust flow seems to be:
  1. A product sheet with front, back and side views on a white background, as one @Image.
  2. A creator portrait or sheet as another @Image, or a creator generated in Muse Image 2 with real skin.
  3. Optionally, a lived-in location plate.
  4. A prompt that names each role, keeps fal's found-footage texture, and puts the product "in her hands" as the task.
  5. 10 s takes, 2-3 versions, then pick the best.
- If you want the product label to be exact, the safest route is image-to-video, with a first frame where the label already appears clearly (composed in Muse Image 2 or a real photo). The video then does not have to "invent" the label.

### Gaps
- There is no comparative test of how many references give the best fidelity (for example, does 1 sheet beat 3 separate photos?). Runware only warns that too many saturate the context.
- No source documents the minimum resolution of reference images, or whether a cut-out background works better than a contextual photo for a product in Muse.
