# Reply to App Review: Guidelines 4.3 and 4.2.6

Draft reply for the Nuzzle 1.0.0 rejection (submission 89f18bfb-d65d-4aa1-998d-4c58f2da79ab, rejected 28 October 2026). Not sent yet.

Ready to send. Every beta item has been confirmed by Philip.

---

Hello,

Thank you for reviewing Nuzzle. We believe it meets guidelines 4.3(a), 4.3(b) and 4.2.6, and have answered each question below.

**1. What the app does and the problem it solves**

Nuzzle is a breastfeeding timer and log for parents of newborns. The main screen has two large Left and Right buttons. One tap starts timing a feed on that side; tapping the other side switches, tapping the same side pauses, and Done saves it. Each side keeps its own total and paused time is not counted.

The problem it solves is practical: a parent feeding at 3 am, with one hand free, needs to know when the last feed started, which side to start on next, and when the next feed is likely due, without unlocking the phone and navigating an app. Nuzzle answers those three questions from the lock screen, a home screen widget, a Live Activity on the lock screen and Dynamic Island, an Apple Watch app with Left, Right and Done buttons, and Siri shortcuts ("start a feed on the left", "when was the last feed").

Every timer is stored as timestamped segments on the device, so closing the app, locking the phone, restarting it or the battery dying never loses or distorts a feed. Feeds can be edited, deleted with undo, or added afterwards if one was forgotten. It also logs bottles, nappies, pumping, sleep, weight and length, and produces a 7 or 14 day PDF summary to show a midwife or GP. It works fully offline with no account.

**2. Intended user**

Mothers who are breastfeeding a newborn, usually in the first six months, and their partners. The design assumes the user is exhausted, in the dark and using one hand: a dark theme by default, buttons at least 56 points tall, nothing that moves under the thumb between taps, and plain wording. Families with twins or more than one young child can track each baby separately, and two phones in a household (for example both parents) can share one log with a family code instead of accounts.

**3. The gap it addresses**

I built Nuzzle because my wife was using Huckleberry to track breastfeeding our newborn, and the things she needed most at night were either missing or behind a subscription:

* The lock screen timer, Apple Watch control and Siri are paid features in the leading apps. In Nuzzle the timer, the lock screen timer, the next feed countdown and reminder, logging and the full history are free, because they are the core of the problem rather than extras. Nuzzle Plus adds extras: sharing with a second phone, a daily plan, the home screen widget, week charts with a PDF summary, and more than one baby.
* In other apps a feed's length is measured from start to finish including pauses, so durations look wrong. Nuzzle only counts time actually feeding, per side.
* Parents want to know which side the last feed started on as well as ended on. Nuzzle shows both.
* Timers in other apps can reset or stop updating when the app is closed. Nuzzle's numbers are always calculated from stored timestamps, so they survive anything.
* Leading baby trackers have grown into large apps with sleep programs, AI logging and upsell banners. Nuzzle is deliberately focused: feeding first, a few related logs, no ads and no analytics.

**4. Beta testing**

Nuzzle was tested by my wife and me on our own iPhones, installed directly during development, while she was feeding our baby day and night. Automated end to end tests also run on every change on an iPhone simulator and an Android emulator. Feedback from real use that changed the production build includes:

* Minutes typed into the feed editor were not saving, and holding the plus button kept counting after it was released. Both were found on her iPhone and fixed (25 October).
* When a feed started, two lock screen timers could appear. This is fixed in version 1.1, which we will upload with our next submission.

Before and alongside beta testing, the app went through repeated design reviews against the 3 am, one handed use case, which led to changes such as a "Still feeding?" prompt if a timer is left running, and side buttons that never move under the thumb.

**5. Standalone or part of a suite**

Nuzzle is a standalone product. Our developer account (QuickQuote Group) also publishes QuickQuote, a marketplace for hiring tradespeople, and has submitted several prayer and fasting apps. None of them overlap with Nuzzle in purpose, audience or features: Nuzzle is the only app on the account for parents or for baby care, and the only one with feeding timers or baby logs.

**6. Could it be an in app purchase in another app on the account**

No. None of our other apps are aimed at new parents or touch health tracking for a baby. Adding a breastfeeding timer to a tradesperson marketplace or a prayer app would make no sense to the users of either, and Nuzzle needs its own widget, Watch app, Live Activity and Siri intents that are specific to feeding.

**7. Shared code, frameworks or assets with other apps on the account**

No. Nuzzle has its own codebase, written in React Native for this app; our other apps are native Swift and share no code, components or assets with it. It uses standard open source frameworks (Expo and React Native, SQLite for on device storage, Supabase only for the optional family sync). Its interface, icon, brand and all screens were designed for Nuzzle. Our faith apps include a "More Apps" screen that links to Nuzzle's App Store page; that link is the only connection.

**8. Shared codebase, SDK or content library with any third party app**

No, beyond standard frameworks: Expo and React Native, expo-sqlite, expo-notifications, expo-widgets and Apple's StoreKit for purchases through expo-iap, and Supabase for the optional sync. No commercial app template or app builder was used, and there is no third party content library; all text and the example daily plans were written for Nuzzle. I designed the app and wrote it myself, using standard development tools including an AI coding assistant; the concept, content and every product decision are mine.

**9. Built for a client or third party**

No. I made Nuzzle for my own family and publish it under my own business, QuickQuote Group, which is my Apple developer account. No client, partner or other third party provided the concept, content or branding.

Thank you for taking the time to look again.

Philip Nader
QuickQuote Group

---

## Notes before sending

* Apple's message says: if the app already meets the rules, **do not resubmit**, reply in the thread instead. So this goes in the App Review thread for Nuzzle and the build is not resubmitted with it.
* Questions 5 to 7 are where the other four rejected apps hurt Nuzzle. Whatever you decide for the prayer apps, Nuzzle's answers should match it.
* Every claim here should be true. Remove any line you can't stand behind rather than soften it.
