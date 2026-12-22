"""Offline checks for the N2 practice corpus (no progress or network access)."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data" / "readings.json"
HAN = re.compile(r"[一-龯々〇]")


def check_ruby(text, kana):
    assert len(HAN.findall(text)) == len(kana), text
    assert all(re.fullmatch("[ぁ-ゖー]+", item) for item in kana), text


def validate(articles, *, complete=True):
    if complete:
        assert len(articles) == 80
    assert len({a["id"] for a in articles}) == len(articles)
    assert len({a["title"] for a in articles}) == len(articles)
    sentences = Counter()
    prompts = Counter()
    positions = Counter()
    kinds = Counter()
    expected = {"内容理解": 3, "统合理解": 2, "信息检索": 2, "主张理解": 4}
    minimum = {"内容理解": 400, "统合理解": 520, "信息检索": 560, "主张理解": 780}
    for number, article in enumerate(articles, 1):
        title = article["title"]
        assert article["id"] == f"n2-v2-{number:03}", title
        assert article["level"] == "N2" and "非" in article["sourceNote"], title
        check_ruby(title, article["titleRuby"])
        lines = article["sentences"]
        texts = [s["text"] for s in lines]
        body = "".join(texts)
        kind = article["tags"][0]
        kinds[kind] += 1
        if kind == "统合理解":
            assert texts[0].startswith("A：") and sum(t.startswith("B：") for t in texts) == 1, title
            boundary = next(i for i, t in enumerate(texts) if t.startswith("B："))
            assert lines[boundary]["paragraph"] and boundary >= 2, title
        check_ruby(body, article["ruby"])
        assert len(body) >= minimum[kind] and len(set(texts)) == len(lines), title
        assert lines[0]["paragraph"] and article["sourceNote"].startswith(f"{len(body)} 字 · {expected[kind]} 题"), title
        assert all(s["id"] == f"s{i}" for i, s in enumerate(lines, 1)), title
        sentences.update(t for t in texts if len(t) >= 20)
        assert "�" not in str(article) and "??" not in str(article), title
        for s in lines:
            assert s["translation"] and not re.search("[ぁ-ヿ]", s["translation"]), s
            assert s["grammarPoints"], s
            for point in s["grammarPoints"]:
                assert point["meaning"] and point["parts"], point
                for part in point["parts"]:
                    assert part["text"] and part["text"] in s["text"], s
        quiz = article["questions"]
        assert len(quiz) == expected[kind], title
        assert all(q["id"] == f"q{i}" for i, q in enumerate(quiz, 1)), title
        translation = dict(zip(texts, (s["translation"] for s in lines)))
        for q in quiz:
            prompts[q["prompt"]] += 1
            for quoted in re.findall(r"「([^」]+)」", q["prompt"]):
                assert quoted in body, (title, quoted)
            assert len(set(q["options"])) == len(q["options"]) == 4 and all(q["options"]), q
            assert q["answer"] in range(4) and q["answerTranslation"], q
            assert not re.search("[ぁ-ヿ]", q["answerTranslation"]), q
            positions[q["answer"]] += 1
            quotes = q["evidence"].splitlines()
            if kind == "统合理解":
                assert set(quotes).intersection(texts[:boundary]) and set(quotes).intersection(texts[boundary:]), (title, q["prompt"])
            assert quotes and all(line in translation for line in quotes), q
            assert q["evidenceTranslation"] == "\n".join(translation[line] for line in quotes), q
    assert max(sentences.values()) == 1, sentences.most_common(2)
    assert len(prompts) >= sum(prompts.values()) * .7, prompts.most_common(2)
    if complete:
        assert kinds == {"内容理解": 40, "统合理解": 14, "信息检索": 12, "主张理解": 14}, kinds
        assert all(.15 <= positions[i] / sum(positions.values()) <= .35 for i in range(4)), positions
    print(f"{len(articles)} readings, {sum(positions.values())} questions, "
          f"{len(prompts)} distinct prompts, answer positions {dict(positions)}")


if __name__ == "__main__":
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DATA
    validate(json.loads(path.read_text(encoding="utf-8")), complete="--partial" not in sys.argv)
