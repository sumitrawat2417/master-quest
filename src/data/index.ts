import curriculumJson from './curriculum.json';
import projectsJson from './projects.json';
import armoryJson from './armory.json';
import type {
  ArmoryData,
  CurriculumData,
  DayLesson,
  Project,
  ProjectsData,
  Question,
} from '../types/quest';

export const curriculum = curriculumJson as CurriculumData;
export const projectsData = projectsJson as ProjectsData;
export const armoryData = armoryJson as ArmoryData;

const daysByNumber = new Map<number, DayLesson>(
  curriculum.days.map((d) => [d.day, d])
);

const projectsById = new Map<string, Project>(
  projectsData.projects.map((p) => [p.id, p])
);

const questionsById = new Map<string, Question>(
  curriculum.days.flatMap((d) => d.questions.map((q) => [q.id, q]))
);

export function getDayByNumber(dayNumber: number): DayLesson | undefined {
  return daysByNumber.get(dayNumber);
}

export function getProjectById(projectId: string): Project | undefined {
  return projectsById.get(projectId);
}

export function getQuestionById(questionId: string): Question | undefined {
  return questionsById.get(questionId);
}

export function getProjectsAfterDay(dayNumber: number): Project[] {
  return projectsData.projects.filter((p) => p.afterDay === dayNumber);
}
