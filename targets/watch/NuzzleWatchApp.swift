import SwiftUI
import WatchConnectivity
import WidgetKit

// Nuzzle on the Apple Watch: the time since the last feed, the side to start on, and Left, Right and Done.
// The iPhone keeps the feeds. The Watch shows the latest copy it was sent, and works on by itself when
// the phone is out of reach: each tap changes what the Watch shows straight away and is queued for the
// phone with the time it was made, so a feed starts when she tapped even if the phone hears much later.
// When the phone's next copy says it has a tap (`watchAt`), the Watch lets that tap go.

/// The app group the Watch shares with its complication.
let watchGroup = "group.com.quickquotegroup.nuzzle"

struct Glance: Codable, Equatable {
  var name: String
  var lastStart: Double
  var lastLine: String
  var next: String
  var letter: String
  var feeding: String
  var timerFrom: Double
  var pausedAt: Double
  /// The end of her window; missing from phones on an older version.
  var dueAt: Double?
  /// Fixed words in her language, sent by the phone. The Watch uses its own translations first.
  var words: [String: String]?
  /// The time of the latest Watch tap the phone has taken in.
  var watchAt: Double?
  /// The start of the feed being timed.
  var feedStart: Double?
  /// Her gap between feeds, for the next feed countdown after a feed saved on the Watch.
  var gapMs: Double?

  static let empty = Glance(name: "", lastStart: 0, lastLine: "", next: "", letter: "", feeding: "", timerFrom: 0, pausedAt: 0)

  var isFeeding: Bool { !feeding.isEmpty }
}

/// A tap made on the Watch, kept until the phone has it.
struct WatchTap: Codable, Equatable {
  var action: String
  var at: Double
}

enum Words {
  static func side(_ letter: String) -> String {
    letter == "L" ? String(localized: "left") : String(localized: "right")
  }
  static func sideName(_ letter: String) -> String {
    letter == "L" ? String(localized: "Left") : String(localized: "Right")
  }
  static func feeding(_ g: Glance) -> String {
    let format = g.pausedAt > 0 ? String(localized: "Paused on the %@") : String(localized: "Feeding on the %@")
    return String(format: format, side(g.letter))
  }
  static func ended(_ letter: String) -> String {
    String(format: String(localized: "Ended on the %@"), side(letter))
  }
}

/// Applies the Watch's own taps on top of the phone's copy, the same way the phone does.
enum Feeding {
  static let minFeedMs: Double = 5_000

  static func apply(_ tap: WatchTap, to g: Glance) -> Glance {
    var g = g
    let at = tap.at
    switch tap.action {
    case "L", "R":
      if !g.isFeeding {
        g.feeding = "running"
        g.letter = tap.action
        g.timerFrom = at
        g.pausedAt = 0
        g.feedStart = at
      } else if g.pausedAt > 0 {
        // carry on: the pause is left out of the time fed
        g.timerFrom += at - g.pausedAt
        g.pausedAt = 0
        g.letter = tap.action
      } else if g.letter == tap.action {
        g.pausedAt = at
      } else {
        g.letter = tap.action
      }
      g.feeding = Words.feeding(g)
    case "done":
      guard g.isFeeding else { return g }
      let end = g.pausedAt > 0 ? g.pausedAt : at
      let saved = end - g.timerFrom >= minFeedMs
      if saved {
        g.lastStart = g.feedStart ?? g.timerFrom
        g.lastLine = Words.ended(g.letter)
        let next = g.letter == "L" ? "R" : "L"
        g.next = Words.sideName(next)
        g.letter = next
        g.dueAt = g.lastStart + (g.gapMs ?? 7_200_000)
      }
      g.feeding = ""
      g.timerFrom = 0
      g.pausedAt = 0
      g.feedStart = 0
    default:
      break
    }
    return g
  }
}

enum Palette {
  static let bg = Color(red: 0x1A / 255, green: 0x12 / 255, blue: 0x21 / 255)
  static let surface = Color(red: 0x2A / 255, green: 0x1E / 255, blue: 0x33 / 255)
  static let ink = Color(red: 0xF4 / 255, green: 0xE9 / 255, blue: 0xEF / 255)
  static let muted = Color(red: 0xBB / 255, green: 0xA9 / 255, blue: 0xC2 / 255)
  static let left = Color(red: 0xEB / 255, green: 0xA3 / 255, blue: 0xB9 / 255)
  static let right = Color(red: 0xF4 / 255, green: 0xBC / 255, blue: 0x9C / 255)
}

final class PhoneLink: NSObject, ObservableObject, WCSessionDelegate {
  /// What the Watch shows: the phone's copy with any taps it doesn't have yet.
  @Published private(set) var glance: Glance
  /// Taps the phone doesn't have yet, oldest first.
  @Published private(set) var pending: [WatchTap]
  @Published private(set) var reachable = false

  private var fromPhone: Glance
  private let store = UserDefaults(suiteName: watchGroup) ?? .standard

  private static let phoneKey = "nuzzle.watch.phone"
  private static let pendingKey = "nuzzle.watch.pending"
  /// Read by the complication.
  static let shownKey = "nuzzle.watch.glance"
  /// Where versions before 1.2 kept the phone's copy.
  private static let oldKey = "nuzzle.glance"

  override init() {
    let decoder = JSONDecoder()
    let old = UserDefaults.standard.data(forKey: Self.oldKey)
    let saved = store.data(forKey: Self.phoneKey) ?? old
    fromPhone = saved.flatMap { try? decoder.decode(Glance.self, from: $0) } ?? .empty
    pending = store.data(forKey: Self.pendingKey).flatMap { try? decoder.decode([WatchTap].self, from: $0) } ?? []
    glance = .empty
    super.init()
    rebuild()
    if WCSession.isSupported() {
      WCSession.default.delegate = self
      WCSession.default.activate()
    }
  }

  func tap(_ action: String) {
    // a tap a moment after the last is still later, so the phone can tell them apart
    let now = Date().timeIntervalSince1970 * 1000
    let at = max(now, (pending.last?.at ?? 0) + 1, (fromPhone.watchAt ?? 0) + 1)
    let tap = WatchTap(action: action, at: at)
    pending.append(tap)
    rebuild()
    send(tap)
  }

  private func send(_ tap: WatchTap) {
    let message: [String: Any] = ["action": tap.action, "at": tap.at]
    let session = WCSession.default
    guard session.activationState == .activated else { return } // sent again once the session is up
    if session.isReachable {
      session.sendMessage(message, replyHandler: nil) { _ in
        // not reachable after all: queue it, it arrives when the phone wakes
        session.transferUserInfo(message)
      }
    } else {
      session.transferUserInfo(message)
    }
  }

  /// Rebuilds what is shown, saves it for next launch and the complication, and refreshes the complication.
  private func rebuild() {
    var shown = fromPhone
    for tap in pending { shown = Feeding.apply(tap, to: shown) }
    glance = shown
    let encoder = JSONEncoder()
    if let data = try? encoder.encode(fromPhone) { store.set(data, forKey: Self.phoneKey) }
    if let data = try? encoder.encode(pending) { store.set(data, forKey: Self.pendingKey) }
    if let data = try? encoder.encode(shown) { store.set(data, forKey: Self.shownKey) }
    WidgetCenter.shared.reloadAllTimelines()
  }

  private func apply(_ context: [String: Any]) {
    guard let json = context["glance"] as? String, let g = try? JSONDecoder().decode(Glance.self, from: Data(json.utf8)) else { return }
    DispatchQueue.main.async {
      self.fromPhone = g
      // the phone has every tap up to watchAt; an older phone doesn't say, and had them all once it answers
      if let had = g.watchAt {
        self.pending.removeAll { $0.at <= had }
      } else {
        self.pending.removeAll()
      }
      self.rebuild()
    }
  }

  private func updateReachable(_ session: WCSession) {
    let now = session.isReachable
    DispatchQueue.main.async { self.reachable = now }
  }

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
    apply(session.receivedApplicationContext)
    updateReachable(session)
    // taps from before this launch that the system no longer holds for the phone: send them again.
    // The phone takes each tap once, by its time, so a copy that arrives twice changes nothing.
    DispatchQueue.main.async {
      guard activationState == .activated, session.outstandingUserInfoTransfers.isEmpty else { return }
      self.pending.forEach(self.send)
    }
  }

  func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
    apply(applicationContext)
  }

  func sessionReachabilityDidChange(_ session: WCSession) {
    updateReachable(session)
  }
}

struct SideButton: View {
  let label: String
  let color: Color
  let highlighted: Bool
  let action: () -> Void

  var body: some View {
    Button(action: action) {
      Text(label)
        .font(.system(size: 18, weight: .bold, design: .rounded))
        .lineLimit(1)
        .minimumScaleFactor(0.6)
        .frame(maxWidth: .infinity, minHeight: 44)
        .foregroundStyle(highlighted ? Palette.bg : Palette.ink)
        .background(RoundedRectangle(cornerRadius: 14).fill(highlighted ? color : Palette.surface))
    }
    .buttonStyle(.plain)
  }
}

struct ContentView: View {
  @EnvironmentObject var link: PhoneLink

  var body: some View {
    let g = link.glance
    let feeding = g.isFeeding
    ScrollView {
      VStack(alignment: .leading, spacing: 8) {
        Text(g.name.isEmpty ? String(localized: "Baby") : g.name)
          .font(.system(size: 15, weight: .bold, design: .rounded))
          .foregroundStyle(Palette.ink)
        if feeding {
          Text(Words.feeding(g))
            .font(.system(size: 14, weight: .semibold, design: .rounded))
            .foregroundStyle(g.letter == "L" ? Palette.left : Palette.right)
          Text(
            timerInterval: Date(timeIntervalSince1970: g.timerFrom / 1000)...Date(timeIntervalSince1970: g.timerFrom / 1000 + 86_400),
            pauseTime: g.pausedAt > 0 ? Date(timeIntervalSince1970: g.pausedAt / 1000) : nil,
            countsDown: false
          )
          .font(.system(size: 34, weight: .bold, design: .rounded).monospacedDigit())
          .foregroundStyle(Palette.ink)
        } else if let due = g.dueAt, due / 1000 > Date().timeIntervalSince1970, g.lastStart > 0 {
          Text("Next feed in")
            .font(.system(size: 13, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
          Text(
            timerInterval: Date(timeIntervalSince1970: g.lastStart / 1000)...Date(timeIntervalSince1970: due / 1000),
            countsDown: true
          )
          .font(.system(size: 30, weight: .bold, design: .rounded).monospacedDigit())
          .foregroundStyle(Palette.ink)
          Text(g.lastLine)
            .font(.system(size: 13, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
        } else if g.lastStart > 0 {
          Text("Since the last feed started")
            .font(.system(size: 13, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
          Text(Date(timeIntervalSince1970: g.lastStart / 1000), style: .relative)
            .font(.system(size: 22, weight: .bold, design: .rounded))
            .foregroundStyle(Palette.ink)
            .minimumScaleFactor(0.6)
          Text(g.lastLine)
            .font(.system(size: 13, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
        } else {
          Text("No feeds yet")
            .font(.system(size: 15, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
        }

        HStack(spacing: 8) {
          SideButton(label: String(localized: "Left"), color: Palette.left, highlighted: g.letter == "L") { link.tap("L") }
          SideButton(label: String(localized: "Right"), color: Palette.right, highlighted: g.letter == "R") { link.tap("R") }
        }
        if feeding {
          Button { link.tap("done") } label: {
            Text("Done")
              .font(.system(size: 18, weight: .bold, design: .rounded))
              .frame(maxWidth: .infinity, minHeight: 44)
              .foregroundStyle(Palette.bg)
              .background(RoundedRectangle(cornerRadius: 14).fill(Palette.muted))
          }
          .buttonStyle(.plain)
        }
        if !link.pending.isEmpty {
          Text(link.reachable ? "Sent to your iPhone" : "Saved on your watch. Your iPhone gets it when it is near.")
            .font(.system(size: 12, weight: .medium, design: .rounded))
            .foregroundStyle(Palette.muted)
            .fixedSize(horizontal: false, vertical: true)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    .background(Palette.bg)
  }
}

@main
struct NuzzleWatchApp: App {
  @StateObject private var link = PhoneLink()

  var body: some Scene {
    WindowGroup {
      ContentView().environmentObject(link)
    }
  }
}
