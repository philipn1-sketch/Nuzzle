import SwiftUI
import WidgetKit

// The Watch complication and Smart Stack widget. It shows the one number that matters: how long since
// the last feed started, or the feed being timed and on which side. Free for everyone. It reads what the
// Watch app shows, which the Watch app saves to the app group and refreshes on every change.

private let watchGroup = "group.com.quickquotegroup.nuzzle"
private let shownKey = "nuzzle.watch.glance"

/// The part of the Watch app's copy the complication needs.
struct ComplicationGlance: Codable {
  var name: String
  var lastStart: Double
  var letter: String
  var feeding: String
  var timerFrom: Double
  var pausedAt: Double
  var dueAt: Double?

  var isFeeding: Bool { !feeding.isEmpty }

  static func load() -> ComplicationGlance? {
    guard let data = UserDefaults(suiteName: watchGroup)?.data(forKey: shownKey) else { return nil }
    return try? JSONDecoder().decode(ComplicationGlance.self, from: data)
  }
}

struct FeedEntry: TimelineEntry {
  let date: Date
  let glance: ComplicationGlance?
  let relevance: TimelineEntryRelevance?
}

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> FeedEntry {
    FeedEntry(date: Date(), glance: ComplicationGlance(name: "", lastStart: Date().addingTimeInterval(-5_400).timeIntervalSince1970 * 1000, letter: "R", feeding: "", timerFrom: 0, pausedAt: 0, dueAt: nil), relevance: nil)
  }

  func getSnapshot(in context: Context, completion: @escaping (FeedEntry) -> Void) {
    completion(context.isPreview ? placeholder(in: context) : entry(Date()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<FeedEntry>) -> Void) {
    // The times on the face count by themselves; the Watch app asks for a new timeline when anything
    // changes. Smart Stack moves Nuzzle up while a feed runs and once the next feed is due.
    let now = Date()
    var entries = [entry(now)]
    if let g = ComplicationGlance.load(), !g.isFeeding, let due = g.dueAt, due / 1000 > now.timeIntervalSince1970 {
      entries.append(entry(Date(timeIntervalSince1970: due / 1000)))
    }
    completion(Timeline(entries: entries, policy: .never))
  }

  private func entry(_ date: Date) -> FeedEntry {
    let g = ComplicationGlance.load()
    var score: Float = 0
    if let g {
      if g.isFeeding { score = 1 } else if let due = g.dueAt, due > 0, due / 1000 <= date.timeIntervalSince1970 { score = 0.6 }
    }
    return FeedEntry(date: date, glance: g, relevance: TimelineEntryRelevance(score: score))
  }
}

private func ms(_ value: Double) -> Date { Date(timeIntervalSince1970: value / 1000) }

private func sideWord(_ letter: String) -> String {
  letter == "L" ? String(localized: "left") : String(localized: "right")
}

/// The time fed so far, without pauses: counts up while feeding, stands still while paused.
struct FeedTimer: View {
  let g: ComplicationGlance
  var body: some View {
    Text(
      timerInterval: ms(g.timerFrom)...ms(g.timerFrom).addingTimeInterval(86_400),
      pauseTime: g.pausedAt > 0 ? ms(g.pausedAt) : nil,
      countsDown: false
    )
    .monospacedDigit()
  }
}

struct ComplicationView: View {
  @Environment(\.widgetFamily) private var family
  let entry: FeedEntry

  var body: some View {
    switch family {
    case .accessoryCircular: circular
    case .accessoryCorner: corner
    case .accessoryInline: inline
    default: rectangular
    }
  }

  private var g: ComplicationGlance? { entry.glance }

  @ViewBuilder private var circular: some View {
    ZStack {
      AccessoryWidgetBackground()
      VStack(spacing: 0) {
        Text(g?.letter.isEmpty == false ? g!.letter : "N")
          .font(.system(size: 14, weight: .bold, design: .rounded))
          .widgetAccentable()
        if let g, g.isFeeding {
          FeedTimer(g: g).font(.system(size: 11, weight: .semibold, design: .rounded)).minimumScaleFactor(0.5)
        } else if let g, g.lastStart > 0 {
          Text(ms(g.lastStart), style: .timer).font(.system(size: 11, weight: .semibold, design: .rounded)).monospacedDigit().minimumScaleFactor(0.5)
        }
      }
      .padding(4)
      .multilineTextAlignment(.center)
    }
  }

  @ViewBuilder private var corner: some View {
    Text(g?.letter.isEmpty == false ? g!.letter : "N")
      .font(.system(size: 20, weight: .bold, design: .rounded))
      .widgetAccentable()
      .widgetLabel {
        if let g, g.isFeeding {
          FeedTimer(g: g)
        } else if let g, g.lastStart > 0 {
          Text(ms(g.lastStart), style: .timer)
        } else {
          Text("No feeds yet")
        }
      }
  }

  @ViewBuilder private var inline: some View {
    if let g, g.isFeeding {
      Text("\(g.letter) ") + Text(timerInterval: ms(g.timerFrom)...ms(g.timerFrom).addingTimeInterval(86_400), pauseTime: g.pausedAt > 0 ? ms(g.pausedAt) : nil, countsDown: false)
    } else if let g, g.lastStart > 0 {
      Text("\(g.letter.isEmpty ? "Nuzzle" : g.letter) ") + Text(ms(g.lastStart), style: .timer)
    } else {
      Text("No feeds yet")
    }
  }

  @ViewBuilder private var rectangular: some View {
    VStack(alignment: .leading, spacing: 1) {
      Text(g?.name.isEmpty == false ? g!.name : String(localized: "Baby"))
        .font(.system(size: 14, weight: .bold, design: .rounded))
        .widgetAccentable()
        .lineLimit(1)
      if let g, g.isFeeding {
        Text(String(format: g.pausedAt > 0 ? String(localized: "Paused on the %@") : String(localized: "Feeding on the %@"), sideWord(g.letter)))
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .lineLimit(1)
          .minimumScaleFactor(0.7)
        FeedTimer(g: g).font(.system(size: 22, weight: .bold, design: .rounded))
      } else if let g, g.lastStart > 0 {
        Text("Since last feed")
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .lineLimit(1)
          .minimumScaleFactor(0.7)
        Text(ms(g.lastStart), style: .timer)
          .font(.system(size: 22, weight: .bold, design: .rounded))
          .monospacedDigit()
        if !g.letter.isEmpty {
          Text(String(format: String(localized: "Start on the %@"), sideWord(g.letter)))
            .font(.system(size: 12, weight: .medium, design: .rounded))
            .foregroundStyle(.secondary)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
        }
      } else {
        Text("No feeds yet")
          .font(.system(size: 13, weight: .medium, design: .rounded))
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

@main
struct NuzzleComplication: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "NuzzleComplication", provider: Provider()) { entry in
      ComplicationView(entry: entry)
        .containerBackground(.fill.tertiary, for: .widget)
    }
    .configurationDisplayName("Nuzzle")
    .description("Time since the last feed, or the feed being timed.")
    .supportedFamilies([.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
  }
}
