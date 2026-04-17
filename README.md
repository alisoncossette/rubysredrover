# Ruby's Red Rover

**An always-on emotion awareness system for the Innate MARS robot — built for people who communicate differently.**

Ruby's Red Rover gives MARS the ability to see a person, recognize who they are, read their emotional state, and remember how they've been feeling over time. It was designed from day one for people with cerebral palsy and other motor disabilities, where standard emotion detection fails because it mistakes involuntary muscle movements for emotional expressions.

This isn't a demo. It's a tool that watches, learns, and adapts — scanning more frequently when it detects distress, backing off when things are stable, and building a longitudinal mood record that caregivers and researchers can use.

Ruby is built around a continuous loop: **sense → understand → score → act**.

---

## What It Does

**Sees you.** MARS captures frames from its onboard RGBD camera.

**Knows you.** Local face recognition (on-device, no cloud) generates a 128-dimensional face embedding. If MARS has seen you before, it identifies you in milliseconds — no API call needed.

**Reads you.** The frame is sent to Google Gemini Vision with a prompt specifically tuned for people with motor disabilities. It distinguishes spasticity from anger, fatigue from sadness, motor frustration from emotional distress.

**Remembers you.** Every observation is logged — who, what emotion, what cues, when. The first time MARS meets someone, it asks their name. Every time after that, it knows.

**Shows you.** Colored Reachy Mini LEDs on top of MARS act as Ruby's **mood ring**. Walk into the room and get an instant vibe check — no screen, no app, just color.

| Color | Meaning |
|---|---|
| Warm yellow | Happy |
| Soft green | Content |
| Calm blue | Relaxed |
| Lavender | Neutral |
| Deep blue | Sad |
| Muted purple | Tired |
| Amber-orange | Stressed |
| Red (pulsing) | In pain |
| Red-orange (pulsing) | Frustrated |

Mom walks in at 3pm. The lights are soft green. She knows Ruby's having a good afternoon — without asking, without interrupting.

**Tells you.** Ask MARS "how was Ruby's day?" and it generates a natural language summary from the mood log:

> *"Ruby was mostly content today (68% of readings). There were 3 readings showing concern (frustrated, tired), starting around 2:15pm. Mood changed 
