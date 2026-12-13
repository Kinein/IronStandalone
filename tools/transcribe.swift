// Called by transcribe.py with one decoded clip and an installed speech locale.
import AVFoundation
import Foundation
import Speech

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

guard CommandLine.arguments.count == 3 else { fail("Run tools/transcribe.py with a ZIP or audio file.") }
guard #available(macOS 26, *) else { fail("Transcription needs macOS 26 or newer.") }
let requested = Locale(identifier: CommandLine.arguments[2])
let installed = await SpeechTranscriber.installedLocales
guard let locale = installed.first(where: { $0.identifier(.bcp47) == requested.identifier(.bcp47) }) else {
    let choices = installed.map(\.identifier).sorted().joined(separator: ", ")
    fail("Speech model unavailable for \(requested.identifier). Installed locales — \(choices.isEmpty ? "none" : choices).")
}

do {
    let file = try AVAudioFile(forReading: URL(fileURLWithPath: CommandLine.arguments[1]))
    let transcriber = SpeechTranscriber(locale: locale, preset: .timeIndexedTranscriptionWithAlternatives)
    let analyzer = SpeechAnalyzer(modules: [transcriber])
    let output = Task {
        var line = ""
        var start = 0
        var end = 0.0
        func flush() {
            if line.isEmpty { return }
            print(String(format: "[%02d:%02d] ", start / 60, start % 60) + line)
            line = ""
        }
        for try await result in transcriber.results {
            for (timing, indices) in result.text.runs[\.audioTimeRange] {
                let range = timing ?? result.range
                if range.start.seconds - end > 0.9 || line.count >= 110 { flush() }
                if line.isEmpty { start = Int(range.start.seconds) }
                line += String(result.text[indices].characters)
                line = line.trimmingCharacters(in: .whitespacesAndNewlines)
                end = range.end.seconds
                if let last = line.last, ".!?。！？".contains(last) || (last == "," && line.count > 55) {
                    flush()
                }
            }
        }
        flush()
        if end == 0 { print("[No speech detected]") }
    }
    try await analyzer.start(inputAudioFile: file, finishAfterFile: true)
    try await output.value
} catch {
    fail(error.localizedDescription)
}
