#!/usr/bin/env python3
"""Parse docs/code_quest_40_day_programming_gym.md into structured JSON files in src/data/."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCE_MD = ROOT_DIR / "docs" / "code_quest_40_day_programming_gym.md"
OUT_DIR = ROOT_DIR / "src" / "data"

PHASE_THEMES = {
    1: {"theme": "Starter Village", "colorToken": "green", "icon": "Sprout"},
    2: {"theme": "Craftsman's Forge", "colorToken": "amber", "icon": "Hammer"},
    3: {"theme": "Clockwork Observatory", "colorToken": "blue", "icon": "Compass"},
    4: {"theme": "Architect's Citadel", "colorToken": "purple", "icon": "Castle"},
    5: {"theme": "Dragon's Summit", "colorToken": "crimson", "icon": "Flame"},
}


def split_markdown_blocks(lines: list[str]) -> list[tuple[int, str]]:
    """Return (line_idx, heading_text) for headings outside fenced code blocks."""
    headings: list[tuple[int, str]] = []
    in_fence = False
    for idx, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith("```"):
            in_fence = not in_fence
            continue
        if not in_fence and stripped.startswith("#"):
            headings.append((idx, stripped))
    return headings


def extract_code_blocks(block_lines: list[str]) -> list[tuple[str, str]]:
    """Extract (lang, code) pairs from a list of lines."""
    blocks: list[tuple[str, str]] = []
    in_fence = False
    lang = ""
    buf: list[str] = []
    for line in block_lines:
        stripped = line.strip()
        if not in_fence and stripped.startswith("```"):
            in_fence = True
            lang = stripped[3:].strip().lower()
            buf = []
        elif in_fence and stripped.startswith("```"):
            in_fence = False
            blocks.append((lang, "\n".join(buf)))
            lang = ""
            buf = []
        elif in_fence:
            buf.append(line)
    return blocks


def clean_markdown(lines: list[str]) -> str:
    """Trim leading/trailing blank lines and horizontal rule separators."""
    trimmed = list(lines)
    while trimmed and trimmed[0].strip() in ("", "---"):
        trimmed.pop(0)
    while trimmed and trimmed[-1].strip() in ("", "---"):
        trimmed.pop()
    return "\n".join(trimmed).strip()


def parse_question_prompts(lines: list[str], day_num: int) -> list[dict[str, Any]]:
    """Parse bullet items under ### YOUR QUESTIONS."""
    questions: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None
    prompt_lines: list[str] = []

    bullet_re = re.compile(
        r"^\*\s+\*\*Q(\d+)\s+(.+?)\*\*\s*\|\s*([★☆]+)\s+([^|]+?)\s*\|\s*(\d+)\s*XP\s*$"
    )

    def flush_current() -> None:
        if current is None:
            return
        current["promptMarkdown"] = "\n".join(prompt_lines).strip()
        questions.append(current)

    for idx, raw_line in enumerate(lines):
        stripped = raw_line.strip()
        m = bullet_re.match(stripped)
        if m:
            flush_current()
            q_num = int(m.group(1))
            stars = m.group(3).count("★")
            current = {
                "id": f"Q{q_num}",
                "number": q_num,
                "day": day_num,
                "dayIndex": len(questions) + 1,
                "title": m.group(2).strip(),
                "difficultyStars": stars,
                "difficultyLabel": m.group(4).strip(),
                "xp": int(m.group(5)),
                "promptMarkdown": "",
                "exampleOutput": None,
                "hints": [],
            }
            prompt_lines = []
            continue

        if current is None:
            continue

        if not stripped:
            if prompt_lines:
                prompt_lines.append("")
            continue

        if stripped.startswith("*Hint:") or stripped.startswith("*Hint :"):
            hint_text = re.sub(r"^\*Hint\s*:\s*", "", stripped).rstrip("*").strip()
            current["hints"].append(hint_text)
        elif re.match(r"^\*Example(?:\s+output)?\s*:\*", stripped, re.IGNORECASE):
            ex_text = re.sub(
                r"^\*Example(?:\s+output)?\s*:\*\s*", "", stripped, flags=re.IGNORECASE
            ).strip()
            current["exampleOutput"] = ex_text
        elif re.match(r"^\*Example(?:\s+output)?\s*:", stripped, re.IGNORECASE):
            ex_text = re.sub(
                r"^\*Example(?:\s+output)?\s*:\s*", "", stripped, flags=re.IGNORECASE
            ).rstrip("*").strip()
            current["exampleOutput"] = ex_text
        else:
            # Strip two leading spaces from bullet continuation lines
            line_text = raw_line[2:] if raw_line.startswith("  ") else raw_line
            prompt_lines.append(line_text.rstrip())

    flush_current()
    return questions


def parse_solutions_block(lines: list[str]) -> tuple[dict[int, dict[str, Any]], str]:
    """Parse #### Q{n} blocks and Day completion message."""
    solutions_by_num: dict[int, dict[str, Any]] = {}
    completion_message = ""
    current_q_num: int | None = None
    buf: list[str] = []
    in_fence = False

    def flush_solution() -> None:
        if current_q_num is None:
            return
        # Extract code blocks & explanation text
        python_blocks: list[str] = []
        c_blocks: list[str] = []
        expl_lines: list[str] = []
        mode = "header"
        fence = False
        fence_lang = ""
        code_buf: list[str] = []

        for ln in buf:
            s = ln.strip()
            if not fence and s.startswith("```"):
                fence = True
                fence_lang = s[3:].strip().lower()
                code_buf = []
                continue
            if fence and s.startswith("```"):
                fence = False
                code_str = "\n".join(code_buf)
                if mode == "c" or fence_lang == "c":
                    c_blocks.append(code_str)
                else:
                    python_blocks.append(code_str)
                continue
            if fence:
                code_buf.append(ln)
                continue

            if s == "**PYTHON**":
                mode = "python"
            elif s == "**C VERSION**":
                mode = "c"
            elif s.startswith("**Why it works:**"):
                mode = "explanation"
                rest = s.replace("**Why it works:**", "", 1).strip()
                if rest:
                    expl_lines.append(rest)
            elif mode == "explanation":
                if s.startswith("*Day ") and "complete:" in s:
                    continue
                if s == "---":
                    continue
                expl_lines.append(ln)

        solutions_by_num[current_q_num] = {
            "python": "\n\n".join(python_blocks).strip(),
            "c": "\n\n".join(c_blocks).strip() if c_blocks else None,
            "explanationMarkdown": clean_markdown(expl_lines),
        }

    for ln in lines:
        s = ln.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            if current_q_num is not None:
                buf.append(ln)
            continue
        if not in_fence:
            m_q = re.match(r"^####\s+Q(\d+)\b", s)
            if m_q:
                flush_solution()
                current_q_num = int(m_q.group(1))
                buf = []
                continue
            if re.match(r"^\*Day\s+\d+\s+complete:", s):
                completion_message = s.strip("*").strip()
                continue
        if current_q_num is not None:
            buf.append(ln)

    flush_solution()
    return solutions_by_num, completion_message


def parse_day(block_lines: list[str], phase_num: int, phase_title: str) -> dict[str, Any]:
    """Parse a single ## DAY N block."""
    header_m = re.match(r"^##\s+DAY\s+(\d+):\s+(.+)$", block_lines[0].strip())
    if not header_m:
        raise ValueError(f"Invalid DAY header: {block_lines[0]}")
    day_num = int(header_m.group(1))
    title = header_m.group(2).strip()

    subtitle = ""
    total_xp = 0
    for ln in block_lines[1:6]:
        s = ln.strip()
        if s.startswith("**") and s.endswith("**") and not subtitle:
            subtitle = s.strip("*").strip()
        m_xp = re.match(r"^\*\d+\s+questions\s*\|\s*(\d+)\s*XP\*$", s)
        if m_xp:
            total_xp = int(m_xp.group(1))

    # Locate subheadings outside code fences
    in_fence = False
    idx_concept = idx_questions = idx_solutions = None
    for idx, ln in enumerate(block_lines):
        s = ln.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        if s == "### CONCEPT CORNER":
            idx_concept = idx
        elif s == "### YOUR QUESTIONS":
            idx_questions = idx
        elif s == "### SOLUTIONS & EXPLANATIONS":
            idx_solutions = idx

    if idx_concept is None or idx_questions is None or idx_solutions is None:
        raise ValueError(f"Missing required sections in Day {day_num}")

    concept_md = clean_markdown(block_lines[idx_concept + 1 : idx_questions])
    q_prompts = parse_question_prompts(
        block_lines[idx_questions + 1 : idx_solutions], day_num
    )
    sol_map, completion_msg = parse_solutions_block(block_lines[idx_solutions + 1 :])

    questions: list[dict[str, Any]] = []
    has_c = False
    for q in q_prompts:
        sol = sol_map.get(q["number"])
        if not sol:
            raise ValueError(f"Missing solution for Q{q['number']} in Day {day_num}")
        if sol["c"]:
            has_c = True
        questions.append(
            {
                **q,
                "solutions": {
                    "python": sol["python"],
                    **({"c": sol["c"]} if sol["c"] else {}),
                },
                "explanationMarkdown": sol["explanationMarkdown"],
            }
        )

    return {
        "day": day_num,
        "phase": phase_num,
        "phaseTitle": phase_title,
        "title": title,
        "subtitle": subtitle,
        "totalXp": total_xp,
        "hasCVersion": has_c,
        "conceptCornerMarkdown": concept_md,
        "questions": questions,
        "completionMessage": completion_msg,
    }


def parse_project(
    block_lines: list[str], phase_num: int, after_day: int
) -> dict[str, Any]:
    """Parse a single ## PROJECT N block."""
    header_m = re.match(
        r"^##\s+PROJECT\s+(\d+)\s*\|\s*([A-Za-z]+)\s+LEVEL:\s+(.+)$",
        block_lines[0].strip(),
    )
    if not header_m:
        raise ValueError(f"Invalid PROJECT header: {block_lines[0]}")
    proj_num = int(header_m.group(1))
    level_raw = header_m.group(2).strip().capitalize()
    title = header_m.group(3).strip()

    meta_line = block_lines[1].strip() if len(block_lines) > 1 else ""
    est_m = re.search(r"\*\*Estimated time:\*\*\s*([^|]+)", meta_line)
    xp_m = re.search(r"\*\*Reward:\*\*\s*(\d+)\s*XP", meta_line)
    estimated_time = est_m.group(1).strip() if est_m else ""
    xp = int(xp_m.group(1)) if xp_m else 0

    in_fence = False
    idx_mission = idx_req = idx_sol = None
    for idx, ln in enumerate(block_lines):
        s = ln.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        if s == "### THE MISSION":
            idx_mission = idx
        elif s == "### REQUIREMENTS":
            idx_req = idx
        elif s == "### STARTER SOLUTION":
            idx_sol = idx

    if idx_mission is None or idx_req is None or idx_sol is None:
        raise ValueError(f"Missing required sections in Project {proj_num}")

    mission_md = clean_markdown(block_lines[idx_mission + 1 : idx_req])

    requirements: list[str] = []
    for ln in block_lines[idx_req + 1 : idx_sol]:
        s = ln.strip()
        if s.startswith("*"):
            req = re.sub(r"^\*\s*(?:\[\s*\]\s*)?", "", s).strip()
            if req:
                requirements.append(req)

    sol_section = block_lines[idx_sol + 1 :]
    code_blocks = extract_code_blocks(sol_section)
    starter_python = code_blocks[0][1].strip() if code_blocks else ""

    how_lines: list[str] = []
    challenge_lines: list[str] = []
    mode = "code"
    fence = False
    for ln in sol_section:
        s = ln.strip()
        if s.startswith("```"):
            fence = not fence
            continue
        if fence:
            continue
        if s.startswith("**How it works:**"):
            mode = "how"
            rest = s.replace("**How it works:**", "", 1).strip()
            if rest:
                how_lines.append(rest)
        elif s.startswith("**LEVEL-UP CHALLENGES:**"):
            mode = "challenges"
            rest = s.replace("**LEVEL-UP CHALLENGES:**", "", 1).strip()
            if rest:
                challenge_lines.append(rest)
        elif mode == "how" and s != "---":
            how_lines.append(ln)
        elif mode == "challenges" and s != "---":
            challenge_lines.append(ln)

    challenges_md = clean_markdown(challenge_lines)
    # Split sentence-like challenges into discrete checkable items when clean, else keep single
    raw_items = [
        c.strip()
        for c in re.split(r"(?<=[.!?])\s+(?=[A-Z])", challenges_md)
        if c.strip()
    ]

    return {
        "id": f"P{proj_num}",
        "number": proj_num,
        "phase": phase_num,
        "afterDay": after_day,
        "level": level_raw,
        "title": title,
        "estimatedTime": estimated_time,
        "xp": xp,
        "missionMarkdown": mission_md,
        "requirements": requirements,
        "starterSolutionPython": starter_python,
        "howItWorksMarkdown": clean_markdown(how_lines),
        "levelUpChallengesMarkdown": challenges_md,
        "levelUpChallenges": raw_items if raw_items else ([challenges_md] if challenges_md else []),
    }


def parse_armory(lines: list[str], appendix_idx: int, toc_idx: int) -> dict[str, Any]:
    """Extract Start Here guides and Appendix reference sections."""
    # Start Here subsections (before Table of Contents)
    start_headings = split_markdown_blocks(lines[:toc_idx])
    h3_sections: dict[str, str] = {}
    h3_indices = [(idx, h) for idx, h in start_headings if h.startswith("### ")]
    for i, (idx, heading) in enumerate(h3_indices):
        end = h3_indices[i + 1][0] if i + 1 < len(h3_indices) else toc_idx
        title = heading[4:].strip()
        h3_sections[title] = clean_markdown(lines[idx + 1 : end])

    # Appendix subsections (from # Congratulations and Appendix onward)
    app_lines = lines[appendix_idx:]
    app_headings = split_markdown_blocks(app_lines)
    h2_indices = [(idx, h) for idx, h in app_headings if h.startswith("## ")]
    app_sections: dict[str, str] = {}
    for i, (idx, heading) in enumerate(h2_indices):
        end = h2_indices[i + 1][0] if i + 1 < len(h2_indices) else len(app_lines)
        title = heading[3:].strip()
        app_sections[title] = clean_markdown(app_lines[idx + 1 : end])

    sections = [
        {
            "id": "python-cheat-sheet",
            "title": "Python Cheat Sheet",
            "category": "Syntax & Built-ins",
            "icon": "Code2",
            "markdown": app_sections.get("Python Cheat Sheet", ""),
        },
        {
            "id": "python-to-c",
            "title": "Python to C Translator",
            "category": "C Bonus Track",
            "icon": "ArrowLeftRight",
            "markdown": app_sections.get("Python to C translation", ""),
        },
        {
            "id": "debugging-guide",
            "title": "Debugging Error Decoder",
            "category": "Troubleshooting",
            "icon": "Bug",
            "markdown": "\n\n".join(
                filter(
                    None,
                    [
                        app_sections.get("Debugging Guide", ""),
                        "### Debugging Mindset\n" + h3_sections.get("Debugging mindset", ""),
                    ],
                )
            ),
        },
        {
            "id": "pattern-playbook",
            "title": "Algorithm Pattern Playbook",
            "category": "Problem Solving",
            "icon": "Sparkles",
            "markdown": app_sections.get("Pattern Playbook: which technique for which clue?", ""),
        },
        {
            "id": "big-o",
            "title": "Big-O Speed Guide",
            "category": "Complexity",
            "icon": "Gauge",
            "markdown": app_sections.get("How fast is your code? (Big-O)", ""),
        },
        {
            "id": "problem-solving",
            "title": "Problem-Solving Method & Stuck Ladder",
            "category": "Core Habits",
            "icon": "LifeBuoy",
            "markdown": "\n\n".join(
                [
                    "### The 5 Golden Rules\n" + h3_sections.get("The 5 golden rules", ""),
                    "### The Problem-Solving Method\n" + h3_sections.get("The Problem-Solving Method", ""),
                    "### When You Are Stuck: The Ladder\n" + h3_sections.get("When you are stuck: the ladder", ""),
                ]
            ),
        },
        {
            "id": "setup-and-next",
            "title": "Setup, Daily Routine & Next Steps",
            "category": "Roadmap",
            "icon": "Compass",
            "markdown": "\n\n".join(
                [
                    "### Setup and Daily Routine\n" + h3_sections.get("Setup and Daily Routine", ""),
                    "### A 60-Minute Day\n" + h3_sections.get("A 60-minute day", ""),
                    "### Where to Go Next\n" + app_sections.get("You did it. What now?", ""),
                    "### Next-Level Project Ideas\n" + app_sections.get("Next-Level Project Ideas", ""),
                ]
            ),
        },
    ]

    return {
        "sections": sections,
        "goldenRulesMarkdown": h3_sections.get("The 5 golden rules", ""),
        "stuckLadderMarkdown": h3_sections.get("When you are stuck: the ladder", ""),
    }


def parse_all(source_path: Path = SOURCE_MD) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    text = source_path.read_text(encoding="utf-8")
    lines = text.splitlines()
    headings = split_markdown_blocks(lines)

    toc_idx = next(idx for idx, h in headings if h == "## Table of Contents")
    phase1_idx = next(idx for idx, h in headings if h.startswith("# PHASE 1:"))
    appendix_idx = next(idx for idx, h in headings if h == "# Congratulations and Appendix")

    # Collect top-level sequence of Phase / Day / Project blocks between phase1_idx and appendix_idx
    block_markers: list[tuple[int, str, str]] = []
    for idx, h in headings:
        if idx < phase1_idx or idx >= appendix_idx:
            continue
        if h.startswith("# PHASE "):
            block_markers.append((idx, "phase", h))
        elif h.startswith("## DAY "):
            block_markers.append((idx, "day", h))
        elif h.startswith("## PROJECT "):
            block_markers.append((idx, "project", h))

    phases: list[dict[str, Any]] = []
    days: list[dict[str, Any]] = []
    projects: list[dict[str, Any]] = []

    current_phase = 0
    current_phase_title = ""
    last_day = 0

    for i, (start_idx, kind, heading) in enumerate(block_markers):
        end_idx = (
            block_markers[i + 1][0] if i + 1 < len(block_markers) else appendix_idx
        )
        block_lines = lines[start_idx:end_idx]

        if kind == "phase":
            m = re.match(r"^#\s+PHASE\s+(\d+):\s+(.+)$", heading)
            if not m:
                raise ValueError(f"Invalid phase heading: {heading}")
            current_phase = int(m.group(1))
            current_phase_title = m.group(2).strip()
            tagline = ""
            for ln in block_lines[1:4]:
                s = ln.strip()
                if s.startswith("**") and s.endswith("**"):
                    tagline = s.strip("*").strip()
                    break
            meta = PHASE_THEMES[current_phase]
            phases.append(
                {
                    "phase": current_phase,
                    "title": current_phase_title,
                    "tagline": tagline,
                    "theme": meta["theme"],
                    "colorToken": meta["colorToken"],
                    "icon": meta["icon"],
                }
            )
        elif kind == "day":
            day_obj = parse_day(block_lines, current_phase, current_phase_title)
            days.append(day_obj)
            last_day = day_obj["day"]
        elif kind == "project":
            proj_obj = parse_project(block_lines, current_phase, last_day)
            projects.append(proj_obj)

    # Annotate dayStart/dayEnd on phases
    for p in phases:
        p_days = [d["day"] for d in days if d["phase"] == p["phase"]]
        p["dayStart"] = min(p_days)
        p["dayEnd"] = max(p_days)

    total_q_xp = sum(q["xp"] for d in days for q in d["questions"])
    total_p_xp = sum(p["xp"] for p in projects)

    curriculum = {
        "meta": {
            "appName": "Master Quest",
            "totalDays": len(days),
            "totalQuestions": sum(len(d["questions"]) for d in days),
            "totalProjects": len(projects),
            "totalQuestionXp": total_q_xp,
            "totalProjectXp": total_p_xp,
            "totalXp": total_q_xp + total_p_xp,
        },
        "phases": phases,
        "days": days,
    }

    projects_data = {"projects": projects}
    armory_data = parse_armory(lines, appendix_idx, toc_idx)
    return curriculum, projects_data, armory_data


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    curriculum, projects_data, armory_data = parse_all()

    (OUT_DIR / "curriculum.json").write_text(
        json.dumps(curriculum, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (OUT_DIR / "projects.json").write_text(
        json.dumps(projects_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (OUT_DIR / "armory.json").write_text(
        json.dumps(armory_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    meta = curriculum["meta"]
    print(
        f"Parsed {meta['totalDays']} days, {meta['totalQuestions']} questions "
        f"({meta['totalQuestionXp']} XP), {meta['totalProjects']} projects "
        f"({meta['totalProjectXp']} XP) -> Total {meta['totalXp']} XP."
    )
    print(f"Generated JSON files in {OUT_DIR}")


if __name__ == "__main__":
    main()
