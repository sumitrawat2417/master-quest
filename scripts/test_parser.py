"""Validation tests for the Master Quest curriculum Markdown-to-JSON parser."""

import unittest
from scripts.parse_curriculum import parse_all


class CurriculumParserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.curriculum, cls.projects_data, cls.armory_data = parse_all()

    def test_totals_and_xp_invariants(self) -> None:
        meta = self.curriculum["meta"]
        self.assertEqual(meta["totalDays"], 40)
        self.assertEqual(meta["totalQuestions"], 200)
        self.assertEqual(meta["totalProjects"], 16)
        self.assertEqual(meta["totalQuestionXp"], 5360)
        self.assertEqual(meta["totalProjectXp"], 4350)
        self.assertEqual(meta["totalXp"], 9710)

    def test_phases_are_complete(self) -> None:
        phases = self.curriculum["phases"]
        self.assertEqual(len(phases), 5)
        self.assertEqual([p["phase"] for p in phases], [1, 2, 3, 4, 5])
        self.assertEqual(phases[0]["dayStart"], 1)
        self.assertEqual(phases[-1]["dayEnd"], 40)

    def test_every_day_has_five_questions_and_matching_xp(self) -> None:
        days = self.curriculum["days"]
        self.assertEqual([d["day"] for d in days], list(range(1, 41)))
        seen_q_nums = []
        for day in days:
            self.assertTrue(day["title"], f"Day {day['day']} missing title")
            self.assertTrue(
                day["conceptCornerMarkdown"],
                f"Day {day['day']} missing concept corner",
            )
            self.assertEqual(
                len(day["questions"]), 5, f"Day {day['day']} does not have 5 questions"
            )
            q_xp_sum = sum(q["xp"] for q in day["questions"])
            self.assertEqual(
                q_xp_sum,
                day["totalXp"],
                f"Day {day['day']} XP mismatch: {q_xp_sum} vs {day['totalXp']}",
            )
            for q in day["questions"]:
                seen_q_nums.append(q["number"])
                self.assertTrue(q["promptMarkdown"], f"{q['id']} missing prompt")
                self.assertTrue(
                    q["solutions"]["python"], f"{q['id']} missing python solution"
                )
                self.assertTrue(
                    q["explanationMarkdown"], f"{q['id']} missing explanation"
                )
                self.assertIn(q["difficultyStars"], (1, 2, 3, 4, 5))
        self.assertEqual(seen_q_nums, list(range(1, 201)))

    def test_c_versions_present_in_early_days(self) -> None:
        day1 = self.curriculum["days"][0]
        self.assertTrue(day1["hasCVersion"])
        self.assertIn("stdio.h", day1["questions"][0]["solutions"]["c"])

    def test_projects_are_complete(self) -> None:
        projects = self.projects_data["projects"]
        self.assertEqual([p["number"] for p in projects], list(range(1, 17)))
        for proj in projects:
            self.assertTrue(proj["missionMarkdown"], f"{proj['id']} missing mission")
            self.assertGreaterEqual(
                len(proj["requirements"]), 2, f"{proj['id']} missing requirements"
            )
            self.assertTrue(
                proj["starterSolutionPython"],
                f"{proj['id']} missing starter solution",
            )
            self.assertTrue(
                proj["howItWorksMarkdown"], f"{proj['id']} missing how it works"
            )
            self.assertGreater(proj["xp"], 0)

    def test_armory_sections_non_empty(self) -> None:
        sections = self.armory_data["sections"]
        self.assertEqual(len(sections), 7)
        for sec in sections:
            self.assertTrue(sec["markdown"], f"Armory section {sec['id']} is empty")
        self.assertTrue(self.armory_data["goldenRulesMarkdown"])
        self.assertTrue(self.armory_data["stuckLadderMarkdown"])


if __name__ == "__main__":
    unittest.main()
