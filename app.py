from __future__ import annotations

import argparse
import json
import os
import random
import socket
import sys
import threading
import webbrowser
from datetime import datetime
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
STATIC_DIR = BASE_DIR / "static"
READINGS_PATH = DATA_DIR / "readings.json"
GRAMMAR_INDEX_PATH = DATA_DIR / "grammar_index.json"
PROGRESS_PATH = DATA_DIR / "progress.json"
PROGRESS_LOCK = threading.RLock()
CONTENT_LOCK = threading.RLock()
CONTENT_MTIME = None

DEFAULT_SETTINGS = {
    "studyOrder": "random",
}


def now_iso() -> str:
    return datetime.now().replace(microsecond=0).isoformat()


def load_json(path: Path, default):
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8-sig") as f:
        return json.load(f)


def save_json(path: Path, value) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f"{path.name}.{os.getpid()}.{threading.get_ident()}.tmp")
    with tmp.open("w", encoding="utf-8") as f:
        json.dump(value, f, ensure_ascii=False, indent=2)
        f.flush()
        os.fsync(f.fileno())
    tmp.replace(path)


READINGS = []
READING_BY_ID = {}
GRAMMAR_INDEX = {}


def refresh_content(force: bool = False) -> None:
    global READINGS, READING_BY_ID, GRAMMAR_INDEX, CONTENT_MTIME
    with CONTENT_LOCK:
        readings_mtime = READINGS_PATH.stat().st_mtime if READINGS_PATH.exists() else 0
        grammar_mtime = GRAMMAR_INDEX_PATH.stat().st_mtime if GRAMMAR_INDEX_PATH.exists() else 0
        current_mtime = (readings_mtime, grammar_mtime)
        if not force and CONTENT_MTIME == current_mtime:
            return
        READINGS = load_json(READINGS_PATH, [])
        READING_BY_ID = {item["id"]: item for item in READINGS}
        GRAMMAR_INDEX = load_json(GRAMMAR_INDEX_PATH, {})
        CONTENT_MTIME = current_mtime


refresh_content(force=True)


def reading_text(reading: dict) -> str:
    return "".join(
        ("\n" if index and sentence.get("paragraph", True) else "") + sentence["text"]
        for index, sentence in enumerate(reading.get("sentences", []))
    )


def load_progress() -> dict:
    with PROGRESS_LOCK:
        try:
            value = load_json(PROGRESS_PATH, {})
        except json.JSONDecodeError:
            broken = PROGRESS_PATH.with_name(f"progress.json.broken-{datetime.now().strftime('%Y%m%d-%H%M%S')}")
            if PROGRESS_PATH.exists():
                PROGRESS_PATH.replace(broken)
            value = {}
        return value if isinstance(value, dict) else {}


def sentence_states(progress: dict, reading_id: str) -> dict:
    return progress.get(reading_id, {}).get("sentences", {})


def quiz_states(progress: dict, reading_id: str) -> dict:
    return progress.get(reading_id, {}).get("quiz", {})


def reading_score(progress: dict, reading: dict) -> float:
    detail = reading_score_detail(progress, reading)
    return detail["score"]


def reading_score_detail(progress: dict, reading: dict) -> dict:
    sentence_quality = 0
    quiz_accuracy = 0
    sentences = reading.get("sentences", [])
    judged_count = 0
    quiz_answered = 0
    if sentences:
        states = sentence_states(progress, reading["id"])
        judged = [states.get(sentence["id"], {}).get("result") for sentence in sentences if states.get(sentence["id"], {}).get("result") in {"good", "weak"}]
        judged_count = len(judged)
        good = sum(1 for result in judged if result == "good")
        sentence_quality = good / len(sentences)
    questions = reading.get("questions", [])
    if questions:
        states = quiz_states(progress, reading["id"])
        answered = [states.get(question["id"]) for question in questions if question["id"] in states]
        quiz_answered = len(answered)
        correct = sum(1 for item in answered if item.get("correct"))
        quiz_accuracy = correct / len(questions)

    sentence_coverage = judged_count / len(sentences) if sentences else 0
    quiz_coverage = quiz_answered / len(questions) if questions else 0
    completion = (sentence_coverage * 0.5 + quiz_coverage * 0.5) if questions else sentence_coverage

    score = sentence_quality * 45 + quiz_accuracy * 45 + completion * 10
    return {
        "score": round(max(0, min(100, score)), 1),
        "sentenceQuality": round(sentence_quality * 100, 1),
        "quizAccuracy": round(quiz_accuracy * 100, 1),
        "completion": round(completion * 100, 1),
    }


def public_progress(progress: dict, reading: dict) -> dict:
    state = progress.get(reading["id"], {})
    sentence_state = sentence_states(progress, reading["id"])
    quiz_state = quiz_states(progress, reading["id"])
    learned_sentences = sum(1 for item in sentence_state.values() if item.get("result") in {"good", "weak"})
    weak_sentences = sum(1 for item in sentence_state.values() if item.get("result") == "weak")
    quiz_answered = len(quiz_state)
    quiz_correct = sum(1 for item in quiz_state.values() if item.get("correct"))
    return {
        "learned": bool(state.get("learned")),
        "familiarity": state.get("familiarity", "new"),
        "score": reading_score(progress, reading),
        "scoreDetail": reading_score_detail(progress, reading),
        "lastStudied": state.get("lastStudied"),
        "reviewCount": int(state.get("reviewCount", 0) or 0),
        "learnedSentences": learned_sentences,
        "weakSentences": weak_sentences,
        "totalSentences": len(reading.get("sentences", [])),
        "quizAnswered": quiz_answered,
        "quizCorrect": quiz_correct,
        "totalQuestions": len(reading.get("questions", [])),
    }


def with_progress(reading: dict, progress: dict, include_sentences: bool = False) -> dict:
    item = dict(reading)
    item["text"] = reading_text(reading)
    item["progress"] = public_progress(progress, reading)
    if not include_sentences:
        item.pop("sentences", None)
    else:
        states = sentence_states(progress, reading["id"])
        item["sentences"] = [
            {
                **sentence,
                "progress": states.get(sentence["id"], {}),
                "grammarPoints": [normalize_grammar_point(point) for point in sentence.get("grammarPoints", [])],
            }
            for sentence in reading.get("sentences", [])
        ]
        quiz_state = quiz_states(progress, reading["id"])
        item["progress"]["quiz"] = quiz_state
    return item


def normalize_grammar_point(point: dict) -> dict:
    grammar = point.get("grammar", "")
    indexed = GRAMMAR_INDEX.get(grammar)
    value = dict(point)
    if indexed:
        value["level"] = indexed.get("level", value.get("level", "未收录"))
        value["fromGrammarLearner"] = True
    else:
        value["level"] = value.get("level") or "未收录"
        value["fromGrammarLearner"] = False
    return value


def progress_summary(progress: dict) -> dict:
    learned = 0
    weak = 0
    strong = 0
    scores = []
    for reading in READINGS:
        rp = public_progress(progress, reading)
        if rp["learned"]:
            learned += 1
        if rp["weakSentences"] > 0 or rp["familiarity"] == "weak":
            weak += 1
        if rp["familiarity"] == "strong":
            strong += 1
        if rp["learned"]:
            scores.append(rp["score"])
    return {
        "total": len(READINGS),
        "learned": learned,
        "unlearned": max(0, len(READINGS) - learned),
        "weak": weak,
        "strong": strong,
        "averageScore": round(sum(scores) / len(scores), 1) if scores else 0,
        "settings": get_settings(progress),
    }


def get_settings(progress: dict) -> dict:
    saved = progress.get("__settings", {})
    settings = dict(DEFAULT_SETTINGS)
    if isinstance(saved, dict):
        settings.update({key: saved[key] for key in DEFAULT_SETTINGS if key in saved})
    if settings.get("studyOrder") not in {"lengthAsc", "lengthDesc", "random"}:
        settings["studyOrder"] = DEFAULT_SETTINGS["studyOrder"]
    return settings


def save_settings(body: dict) -> dict:
    with PROGRESS_LOCK:
        progress = load_progress()
        study_order = body.get("studyOrder", DEFAULT_SETTINGS["studyOrder"])
        if study_order not in {"lengthAsc", "lengthDesc", "random"}:
            study_order = DEFAULT_SETTINGS["studyOrder"]
        progress["__settings"] = {"studyOrder": study_order}
        save_json(PROGRESS_PATH, progress)
        return {"settings": get_settings(progress), "summary": progress_summary(progress)}


def filter_readings(query: dict, progress: dict) -> list[dict]:
    q = (query.get("q", [""])[0] or "").strip().lower()
    status = query.get("status", ["all"])[0]
    genre = query.get("genre", ["all"])[0]
    source = query.get("source", ["all"])[0]
    result = []
    for reading in READINGS:
        rp = public_progress(progress, reading)
        haystack = " ".join(
            [
                reading.get("title", ""),
                reading.get("genre", ""),
                reading.get("sourceType", ""),
                reading.get("sourceNote", ""),
                reading_text(reading),
                *(tag for tag in reading.get("tags", [])),
            ]
        ).lower()
        if q and q not in haystack:
            continue
        if genre != "all" and reading.get("genre") != genre:
            continue
        if source != "all" and reading.get("sourceType") != source:
            continue
        if status == "new" and rp["learned"]:
            continue
        if status == "learned" and not rp["learned"]:
            continue
        if status == "weak" and not (rp["weakSentences"] > 0 or rp["familiarity"] == "weak"):
            continue
        if status == "strong" and rp["familiarity"] != "strong":
            continue
        result.append(with_progress(reading, progress))
    return result


def pick_reading(mode: str, progress: dict) -> dict | None:
    if mode == "review":
        pool = [
            reading
            for reading in READINGS
            if public_progress(progress, reading)["learned"]
            and (public_progress(progress, reading)["weakSentences"] > 0 or public_progress(progress, reading)["score"] < 85)
        ]
        if not pool:
            pool = [reading for reading in READINGS if public_progress(progress, reading)["learned"]]
        pool.sort(key=lambda reading: (public_progress(progress, reading)["score"], public_progress(progress, reading)["lastStudied"] or ""))
    else:
        pool = [reading for reading in READINGS if not public_progress(progress, reading)["learned"]]
        apply_study_order(pool, get_settings(progress).get("studyOrder", "random"))
        if not pool:
            pool = READINGS[:]
            apply_study_order(pool, get_settings(progress).get("studyOrder", "random"))
    return pool[0] if pool else None


def reading_length(reading: dict) -> int:
    return len(reading_text(reading).replace("\n", ""))


def apply_study_order(pool: list[dict], study_order: str) -> None:
    if study_order == "lengthAsc":
        pool.sort(key=lambda reading: (reading_length(reading), reading.get("id", "")))
    elif study_order == "lengthDesc":
        pool.sort(key=lambda reading: (-reading_length(reading), reading.get("id", "")))
    else:
        random.shuffle(pool)


def get_request_body(handler: SimpleHTTPRequestHandler) -> dict:
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length <= 0:
        return {}
    raw = handler.rfile.read(length).decode("utf-8")
    return json.loads(raw) if raw else {}


def mark_sentence(body: dict) -> dict:
    refresh_content()
    reading_id = body.get("readingId")
    sentence_id = body.get("sentenceId")
    result = body.get("result")
    if reading_id not in READING_BY_ID:
        raise ValueError("Unknown reading")
    if result not in {"good", "weak"}:
        raise ValueError("Unknown sentence result")
    sentence_ids = {sentence["id"] for sentence in READING_BY_ID[reading_id].get("sentences", [])}
    if sentence_id not in sentence_ids:
        raise ValueError("Unknown sentence")
    with PROGRESS_LOCK:
        progress = load_progress()
        state = progress.setdefault(reading_id, {})
        state.setdefault("sentences", {})[sentence_id] = {"result": result, "updatedAt": now_iso()}
        state["lastStudied"] = now_iso()
        save_json(PROGRESS_PATH, progress)
        return {"reading": with_progress(READING_BY_ID[reading_id], progress, include_sentences=True), "summary": progress_summary(progress)}


def mark_reading(body: dict) -> dict:
    refresh_content()
    reading_id = body.get("readingId")
    familiarity = body.get("familiarity")
    if reading_id not in READING_BY_ID:
        raise ValueError("Unknown reading")
    if familiarity not in {"strong", "weak"}:
        raise ValueError("Unknown familiarity")
    with PROGRESS_LOCK:
        progress = load_progress()
        state = progress.setdefault(reading_id, {})
        state["learned"] = True
        state["familiarity"] = familiarity
        state["lastStudied"] = now_iso()
        state["reviewCount"] = int(state.get("reviewCount", 0) or 0) + 1
        state["score"] = reading_score(progress, READING_BY_ID[reading_id])
        save_json(PROGRESS_PATH, progress)
        return {"reading": with_progress(READING_BY_ID[reading_id], progress, include_sentences=True), "summary": progress_summary(progress)}


def mark_quiz(body: dict) -> dict:
    refresh_content()
    reading_id = body.get("readingId")
    question_id = body.get("questionId")
    selected = body.get("selected")
    if reading_id not in READING_BY_ID:
        raise ValueError("Unknown reading")
    try:
        selected = int(selected)
    except (TypeError, ValueError):
        raise ValueError("Invalid selected option")
    questions = {question["id"]: question for question in READING_BY_ID[reading_id].get("questions", [])}
    if question_id not in questions:
        raise ValueError("Unknown question")
    question = questions[question_id]
    correct = selected == int(question.get("answer", -1))
    with PROGRESS_LOCK:
        progress = load_progress()
        state = progress.setdefault(reading_id, {})
        state["learned"] = True
        state["lastStudied"] = now_iso()
        state.setdefault("quiz", {})[question_id] = {
            "selected": selected,
            "correct": correct,
            "updatedAt": now_iso(),
        }
        state["score"] = reading_score(progress, READING_BY_ID[reading_id])
        save_json(PROGRESS_PATH, progress)
        return {"reading": with_progress(READING_BY_ID[reading_id], progress, include_sentences=True), "summary": progress_summary(progress)}


class ReadingHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def log_message(self, format, *args):
        print(f"[{self.log_date_time_string()}] {format % args}")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_json(self, value, status=HTTPStatus.OK):
        encoded = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def do_GET(self):
        refresh_content()
        parsed = urlparse(self.path)
        progress = load_progress()
        if parsed.path == "/api/readings":
            self.send_json({"items": filter_readings(parse_qs(parsed.query), progress), "summary": progress_summary(progress)})
            return
        if parsed.path.startswith("/api/readings/"):
            reading_id = unquote(parsed.path.rsplit("/", 1)[-1])
            reading = READING_BY_ID.get(reading_id)
            if not reading:
                self.send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
                return
            self.send_json({"reading": with_progress(reading, progress, include_sentences=True)})
            return
        if parsed.path == "/api/pick":
            mode = parse_qs(parsed.query).get("mode", ["learn"])[0]
            reading = pick_reading(mode, progress)
            self.send_json({"reading": with_progress(reading, progress, include_sentences=True) if reading else None, "summary": progress_summary(progress)})
            return
        if parsed.path == "/api/summary":
            self.send_json({"summary": progress_summary(progress)})
            return
        if parsed.path == "/api/settings":
            self.send_json({"settings": get_settings(progress), "summary": progress_summary(progress)})
            return
        return super().do_GET()

    def do_POST(self):
        refresh_content()
        parsed = urlparse(self.path)
        try:
            body = get_request_body(self)
            if parsed.path == "/api/progress/sentence":
                self.send_json(mark_sentence(body))
                return
            if parsed.path == "/api/progress/reading":
                self.send_json(mark_reading(body))
                return
            if parsed.path == "/api/progress/quiz":
                self.send_json(mark_quiz(body))
                return
            if parsed.path == "/api/settings":
                self.send_json(save_settings(body))
                return
            self.send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
        except Exception as exc:
            self.send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def open_app_url(url: str) -> None:
    try:
        if sys.platform.startswith("win"):
            os.startfile(url)
        else:
            webbrowser.open(url)
    except Exception as exc:
        print(f"Could not open browser automatically: {exc}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="N2 Japanese reading learner")
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8081)
    parser.add_argument("--open", action="store_true", help="open the app in the default browser")
    args = parser.parse_args()
    port = args.port
    server = None
    for candidate in range(args.port, args.port + 20):
        try:
            server = ThreadingHTTPServer((args.host, candidate), ReadingHandler)
            port = candidate
            break
        except OSError:
            continue
    if server is None:
        raise OSError(f"Could not start japanese-reading-learner on ports {args.port}-{args.port + 19}")
    lan_ip = get_lan_ip()
    print("japanese-reading-learner is running.", flush=True)
    print(f"Computer: http://127.0.0.1:{port}", flush=True)
    print(f"Android phone on the same Wi-Fi: http://{lan_ip}:{port}", flush=True)
    print("Press Ctrl+C to stop.", flush=True)
    if args.open:
        open_app_url(f"http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
