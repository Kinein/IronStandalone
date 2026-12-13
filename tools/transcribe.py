#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["av==18.1.1"]
# ///
"""Read an Aldmere message ZIP or one audio clip using on-device macOS speech recognition."""

import argparse
import re
import subprocess
import sys
import tempfile
import wave
from itertools import chain
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import av


FORMATS = {".webm": "matroska", ".ogg": "ogg", ".m4a": "mov", ".mp4": "mov", ".wav": "wav"}
READ_ERRORS = (OSError, BadZipFile, av.error.FFmpegError, ValueError)


def transcribe(stream, name, locale):
    # SpeechAnalyzer reads PCM. Decode only the supplied stream, never external URLs.
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "clip.wav"
        with (
            av.open(stream, format=FORMATS[Path(name).suffix.lower()],
                    options={"protocol_whitelist": ""}) as source,
            wave.open(str(path), "wb") as wav,
        ):
            wav.setparams((1, 2, 16000, 0, "NONE", "NONE"))
            if not source.streams.audio:
                raise ValueError("No audio track")
            resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
            for frame in chain(source.decode(audio=0), [None]):  # Flush the last samples.
                for pcm in resampler.resample(frame):
                    wav.writeframesraw(bytes(pcm.planes[0])[:pcm.samples * 2])
            if not wav.getnframes():
                raise ValueError("Empty recording")
        result = subprocess.run(
            ["swift", Path(__file__).with_suffix(".swift"), path, locale],
            stderr=subprocess.PIPE, text=True,
        )
        if result.returncode:
            raise ValueError(result.stderr.strip() or "Speech recognition failed")


def read_export(archive, locale):
    notes = {}
    for entry in archive.infolist():
        match = re.fullmatch(r"(\d+-(?:text|voice))/(message\.txt|\d+\.(?:webm|ogg|m4a))", entry.filename)
        if match:
            folder, name = match.groups()
            notes.setdefault(folder, {})[name] = entry
    if not notes:
        raise ValueError("No Aldmere messages found in this ZIP")

    failed = False
    for folder in sorted(notes, key=lambda key: int(key.split("-")[0])):
        files = notes[folder]
        print(f"--- {folder} ---")
        if "message.txt" in files:
            print(archive.read(files.pop("message.txt")).decode("utf-8"))
        if folder.endswith("-voice") and not files:
            print(f"{folder} has no audio parts", file=sys.stderr)
            failed = True
        for name in sorted(files, key=lambda key: int(Path(key).stem)):
            print(f"\nTranscript · {name}", flush=True)
            try:
                with archive.open(files[name]) as stream:
                    transcribe(stream, name, locale)
            except READ_ERRORS as error:
                print("[Transcription failed]")
                print(f"{folder}/{name} failed ({error})", file=sys.stderr)
                failed = True
        print()
    return int(failed)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="Message ZIP, WebM, Ogg, M4A, MP4 or WAV")
    parser.add_argument("--locale", default="en-US", help="Installed speech locale (default en-US)")
    args = parser.parse_args()
    extension = args.file.suffix.lower()
    try:
        if extension == ".zip":
            with ZipFile(args.file) as archive:
                return read_export(archive, args.locale)
        if extension not in FORMATS:
            parser.error("Unsupported file type")
        with args.file.open("rb") as stream:
            transcribe(stream, args.file.name, args.locale)
    except READ_ERRORS as error:
        parser.exit(1, f"{args.file.name} failed ({error})\n")


if __name__ == "__main__":
    sys.exit(main())
