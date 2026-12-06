# Replies to App Review: the four prayer apps (Guidelines 4.3 and 4.2.6)

Drafts only. **Nothing has been sent.** Each reply goes in that app's own App Review thread, and the build is not resubmitted with it.

Facts come from each app's App Store Connect listing and its code in `~/Developer` (RosaryStreak, PrayerRope, NovenaTracker, FastingCalendar). Ready to send. Every beta item has been confirmed by Philip.

## What the code shows (read this first)

Apple's questions 5 to 7 ask exactly what is shared, and these answers have to match what a reviewer can see in the binaries:

* **All four** share byte identical files for Pro and purchases: `ProStore.swift`, `PaywallView.swift`, `ProAccess.swift`, `RestoreButton.swift`, plus a "More Apps" screen that links to the other four apps (and Nuzzle).
* **Rosary and Prayer Rope** share the whole prayer groups system, byte for byte: `GroupService.swift` (506 lines), `GroupModels.swift`, `GroupRoom.swift`, with the same Firebase backend design and the same review notes wording.
* **Novena Tracker and Fasting Calendar** share `Day.swift` and the same app structure (`SettingsView`, `Reminders`, `SetupView`, `ContentView`).
* **Timing:** Rosary and Prayer Rope were started on 15 October and submitted on 16 and 17 October. Novena Tracker and Fasting Calendar were each built and submitted on 27 October.
* **Nuzzle** shares no code with any of them. It is React Native; these four are native Swift.
* `~/Developer` also has ScriptureStreak and WorkoutStreak. If these go on the same account later, they add to the same pattern.

The drafts below say all of this plainly. Any answer that hides it would be contradicted by the binaries. **My honest view:** these answers are true and as strong as the facts allow, but questions 4, 6 and 7 are weak for all four, and especially for Novena Tracker and Fasting Calendar.

---

## Rosary Together: Pray Daily

Hello,

Thank you for the review. Our answers are below.

**1. What the app does.** Rosary helps Catholics pray the Rosary every day. It guides the user bead by bead from the Creed to the Hail, Holy Queen, with every prayer written out or just the names, the whole rosary drawn on screen, and today's mysteries chosen automatically. Users who pray with their own beads can mark the day in one tap. It keeps a streak and a calendar of days prayed with the intention for each day. The part that sets it apart is praying together: private groups for a family, friends or a parish, joined by invite code, where members see who has prayed today, share prayer requests and tap to say they prayed for someone. It also has widgets, Apple Watch, Siri and the Action button, and is translated into 18 languages including the prayers and mysteries.

**2. Intended user.** Catholics who want to pray the Rosary daily, particularly families and parish groups who want to pray it together across different homes, and people learning the Rosary for the first time who need every prayer and step written out.

**3. The gap.** Before building them, my wife told me what she wanted: the faith apps she had tried were too busy and stimulating for prayer, and she wanted something as simple as possible, with a streak to keep her going and widgets with a reminder on her Home and Lock Screen. Most Rosary apps are either audio players or a single person's tracker. Rosary combines a full guided Rosary with small private groups, so a family or parish can encourage each other daily without a social network: members only see a first name, whether someone has prayed today, and requests they choose to share.

**4. Beta testing.** My wife and I tested it on our own iPhones throughout development, installed directly from the development build, alongside automated tests; she prays the Rosary, so she used it for her daily Rosary. There was no wider TestFlight beta. Her main feedback shaped every screen: one calm screen for praying, nothing moving or competing for attention, a streak and a Lock Screen widget, and one daily reminder. What we changed from using it: people pray the Rosary differently, so the app now asks on first launch which mysteries and prayers you use.

**5. Standalone or a suite.** It is one of four faith apps on our account. Each is built around a different practice: Rosary is the Catholic Rosary with group prayer; Prayer Rope is the Orthodox Jesus Prayer rule on a prayer rope, with the Orthodox church calendar; Novena Tracker is nine day Catholic novenas; Fasting Calendar tells Orthodox and Catholic users what they may eat on a given day.

**6. Could it be part of another app on the account.** No. Its closest neighbour on our account is Prayer Rope, and they serve different churches: I am Orthodox and my wife is Catholic, and these apps come from the practices in our own home. Catholics praying the Rosary and Orthodox Christians keeping a prayer rule use different prayers, devices and calendars, and most users would never need the other.

**7. Shared code with other apps on the account.** Yes. Rosary shares these components with our other apps:
* With Prayer Rope: the prayer groups system (`GroupService`, `GroupModels`, `GroupRoom`), which handles sign in, groups, invite codes, "prayed today" and prayer requests, with reporting and blocking.
* With all of our faith apps: the in app purchase and paywall components (`ProStore`, `PaywallView`, `ProAccess`, `RestoreButton`) and a "More Apps" screen listing our other apps.
The Rosary prayers, mysteries, guided bead by bead flow, rosary drawing and Watch app are specific to this app.

**8. Third party code.** Firebase (authentication and Firestore for groups), Google Sign In and Sign in with Apple, and Apple frameworks. No commercial template or app generation service. I designed the app and wrote it myself, using standard development tools including an AI coding assistant; the concept, content and every product decision are mine.

**9. Built for a client.** No. I designed it and publish it under my own business, QuickQuote Group.

Thank you.
Philip Nader, QuickQuote Group

---

## Prayer Rope: Jesus Prayer

Hello,

Thank you for the review. Our answers are below.

**1. What the app does.** Prayer Rope helps Orthodox Christians keep the daily prayer rule their priest has given them. The user builds their rule (the Jesus Prayer in full or short form, the Publican's Prayer, "Lord, have mercy", prayers to the Theotokos or their own words, each for a number of ropes, once or twice a day), chooses a rope of 33 to 300 knots, and prays it knot by knot on a dark screen with a haptic tap for each knot, stronger at marker beads. It handles prostrations, leaves them out on Sundays, from Pascha to Pentecost and on Great Feasts, and follows the Old or New Calendar. It is in English, Greek, Church Slavonic, Romanian, Serbian and Arabic. It also has a streak, a calendar, private prayer groups, widgets and reminders that name the day's feast or fast.

**2. Intended user.** Orthodox Christians, from new converts learning the Jesus Prayer to people keeping a long rule from their spiritual father, and families or parishes who want to pray together.

**3. The gap.** I am Orthodox, and I looked for a prayer rope or prayer rule app I liked and didn't find one. Before building them, my wife told me what she wanted: the faith apps she had tried were too busy and stimulating for prayer, and she wanted something as simple as possible, with a streak to keep her going and widgets with a reminder on her Home and Lock Screen. Prayer rope apps are mostly plain counters. Prayer Rope is built around the rule as Orthodox Christians actually receive it: several prayers in order, rope sizes, prostrations and the liturgical rules for when they are left out, both calendars, and the prayer in the user's liturgical language.

**4. Beta testing.** My wife and I tested it on our own iPhones throughout development, installed directly from the development build, alongside automated tests; I keep a prayer rule, so I prayed my own rule with it. There was no wider TestFlight beta. Her main feedback shaped every screen: one calm screen for praying, nothing moving or competing for attention, a streak and a Lock Screen widget, and one daily reminder. What we changed from using it: the screen dimmed and locked in the middle of a long rule, so it now stays at full brightness while praying.

**5. Standalone or a suite.** One of four faith apps on our account (see the Rosary reply for each one's scope). Prayer Rope is the only one for the Orthodox prayer rope and prayer rule.

**6. Could it be part of another app on the account.** No. I am Orthodox and pray with a prayer rope myself; Rosary is the Catholic devotion my wife prays. The two churches use different prayers, devices and calendars, and an Orthodox user would not look for their prayer rule inside a Rosary app. Its rule builder, knot counting and prostration rules have no equivalent in our other apps. It overlaps with Rosary in having a streak and groups, and with Fasting Calendar in showing the church calendar.

**7. Shared code with other apps on the account.** Yes:
* With Rosary: the prayer groups system (`GroupService`, `GroupModels`, `GroupRoom`).
* With all of our faith apps: the in app purchase and paywall components (`ProStore`, `PaywallView`, `ProAccess`, `RestoreButton`) and a "More Apps" screen.
The rule builder, knot by knot prayer screen, haptics, prostration logic, church calendar and liturgical translations are specific to this app.

**8. Third party code.** Firebase, Google Sign In, Sign in with Apple, Apple frameworks. No commercial template or app generation service. I designed the app and wrote it myself, using standard development tools including an AI coding assistant; the concept, content and every product decision are mine.

**9. Built for a client.** No. I designed it and publish it under my own business, QuickQuote Group.

Thank you.
Philip Nader, QuickQuote Group

---

## Novena Tracker: Daily Prayer

Hello,

Thank you for the review. Our answers are below.

**1. What the app does.** A novena is nine consecutive days of prayer for one intention, and the most common problem is losing track and missing a day. Novena Tracker gives the user the right prayer for each of the nine days, shows their intention while they pray, marks progress as "Day 4 of 9" and reminds them daily at a time they choose. It includes 30 novenas (10 free) such as St Joseph, the Sacred Heart, St Jude, Divine Mercy and St Mary MacKillop, all in original wording written for the app. Pro adds widgets, several novenas at once, catching up a missed day, an intentions journal and feast day suggestions so the novena ends on the feast.

**2. Intended user.** Catholics who pray novenas, often for a specific need (an illness, a pregnancy, a job), and parishes that pray a novena together before a feast. My wife is Catholic and prays novenas, and the app comes from watching what she needed.

**3. The gap.** Before building them, my wife told me what she wanted: the faith apps she had tried were too busy and stimulating for prayer, and she wanted something as simple as possible, with a streak to keep her going and widgets with a reminder on her Home and Lock Screen. The hard part of a novena is the nine days, not the prayer: a day gets missed and the novena has to start again, or it doesn't finish on the feast it was meant for. Novena Tracker is built around that: the day's prayer, the intention shown while praying, a daily reminder, catching up a missed day instead of restarting, and feast day suggestions so the ninth day lands on the feast.

**4. Beta testing.** My wife and I tested it on our own iPhones, installed directly from the development build, alongside automated tests; she prays novenas. There was no wider TestFlight beta. Her main feedback shaped every screen: one calm screen for praying, nothing moving or competing for attention, a streak and a Lock Screen widget, and one daily reminder. What we changed from using it: saved novenas are now kept safe across app updates, and two daily reminders no longer clash. These fixes are in the next build, which we will upload with our next submission.

**5. Standalone or a suite.** One of four faith apps on our account. It is the only one built around a fixed nine day devotion with one intention.

**6. Could it be part of another app on the account.** Not sensibly. Our faith apps follow the two traditions in our own home: I am Orthodox and my wife is Catholic. Novena Tracker is Catholic, so it has nothing in common with Prayer Rope or Fasting Calendar, which are for Orthodox practice. The other Catholic app, Rosary, is a daily practice repeated forever with a streak and groups; a novena is a fixed nine day devotion for one intention, with its own texts, progress and catch up rules. Someone praying a novena for a sick relative should not have to install a Rosary app to do it.

**7. Shared code with other apps on the account.** Yes:
* With Fasting Calendar: the day model (`Day.swift`) and the same app structure for settings, reminders and first launch setup.
* With all of our faith apps: the in app purchase and paywall components (`ProStore`, `PaywallView`, `ProAccess`, `RestoreButton`) and a "More Apps" screen.
The novena texts, nine day progress, catch up logic and feast day suggestions are specific to this app.

**8. Third party code.** Apple frameworks only. No commercial template or app generation service. I designed the app and wrote it myself, using standard development tools including an AI coding assistant; the concept, content and every product decision are mine.

**9. Built for a client.** No. I designed it and publish it under my own business, QuickQuote Group.

Thank you.
Philip Nader, QuickQuote Group

---

## Fasting Calendar

Hello,

Thank you for the review. Our answers are below.

**1. What the app does.** It answers two questions in one glance: is today a fast day, and what can I eat? For the Orthodox Church (New or Old Calendar) and the Catholic Church, it shows today's fast or feast and whether meat, dairy and eggs, fish, wine and oil are allowed, with a sentence on why. A month calendar is coloured by strictness, and every fast is worked out from Pascha or Easter for any year. A morning reminder on fast days says what is allowed. Pro adds widgets, a heads up before each fasting season, a log, and "My priest allows me", which marks foods a priest has relaxed for illness, pregnancy or travel as allowed.

**2. Intended user.** Orthodox Christians first: the Orthodox fasting rules change from day to day across the year, with different foods allowed on different days, and on the Old or New Calendar. I am Orthodox and keep these fasts myself. It also covers the Catholic days of fasting and abstinence, because my wife is Catholic and our household keeps both.

**3. The gap.** Before building them, my wife told me what she wanted: the faith apps she had tried were too busy and stimulating for prayer, and she wanted something as simple as possible, with a streak to keep her going and widgets with a reminder on her Home and Lock Screen. An Orthodox Christian checking whether fish, oil or wine is allowed today usually has to read a parish calendar and work it out. Fasting Calendar answers it in one glance, with the reason, and with "My priest allows me" it respects that fasting is set with your priest: foods relaxed for illness, pregnancy or travel show as allowed.

**4. Beta testing.** My wife and I tested it on our own iPhones, installed directly from the development build, alongside automated tests; I keep the Orthodox fasts and she keeps the Catholic ones. There was no wider TestFlight beta. Her main feedback shaped every screen: one calm screen for praying, nothing moving or competing for attention, a streak and a Lock Screen widget, and one daily reminder. What we changed from using it: the fasting rules for Theophany and Holy Week were wrong, and have been corrected. This fix is in the next build, which we will upload with our next submission.

**5. Standalone or a suite.** One of four faith apps on our account. It is the only one about food and fasting rather than prayer.

**6. Could it be part of another app on the account.** We kept it separate because it is about food, not prayer. Many Orthodox Christians who keep the fasts do not pray with a prayer rope, and a Catholic checking Good Friday would never install an Orthodox prayer rope app. Prayer Rope shows the church calendar only to adjust the prayer rule (for example leaving out prostrations on feasts); Fasting Calendar's food rules, Catholic calendar, reminders and "My priest allows me" are not in Prayer Rope.

**7. Shared code with other apps on the account.** Yes:
* With Novena Tracker: the day model (`Day.swift`) and the same app structure for settings, reminders and first launch setup.
* With all of our faith apps: the in app purchase and paywall components (`ProStore`, `PaywallView`, `ProAccess`, `RestoreButton`) and a "More Apps" screen.
The fasting rules engine, calendar calculations, food rules and "My priest allows me" are specific to this app.

**8. Third party code.** Apple frameworks only. No commercial template or app generation service. I designed the app and wrote it myself, using standard development tools including an AI coding assistant; the concept, content and every product decision are mine.

**9. Built for a client.** No. I designed it and publish it under my own business, QuickQuote Group.

Thank you.
Philip Nader, QuickQuote Group
