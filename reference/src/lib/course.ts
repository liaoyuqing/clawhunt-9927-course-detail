import courseJson from "../data/course.json";

export interface Lesson {
  id: string;
  title: string;
  moduleId: string;
  durationSeconds: number;
  preview: boolean;
  chapterStartSeconds: number;
}

export interface CourseModule {
  id: string;
  title: string;
  outcomes: string[];
  startSeconds: number;
  durationSeconds: number;
  lessonCount: number;
  lessons: Lesson[];
}

export const courseInfo = courseJson.course;
export const brand = courseJson.brand;
export const modules: CourseModule[] = courseJson.modules as CourseModule[];
export const allLessons: Lesson[] = modules.flatMap((module) => module.lessons);
export const totalLessons = allLessons.length;
export const totalModuleCount = modules.length;
export const totalDurationSeconds = allLessons.reduce((sum, lesson) => sum + lesson.durationSeconds, 0);
export const previewLessonIds = allLessons.filter((lesson) => lesson.preview).map((lesson) => lesson.id);

export const PREVIEW_VIDEO_DURATION = courseInfo.previewVideo.durationSeconds;

export interface ChapterMarker {
  index: number;
  lessonId: string;
  title: string;
  moduleId: string;
  preview: boolean;
  courseSeconds: number;
  /** 在试看源视频（180 秒）时间轴上的位置（秒）。 */
  videoSeconds: number;
}

/** 把课程总时间轴上的 38 节起始时间等比映射到 3 分钟源视频时间轴，得到 38 个章节标记。 */
export function buildChapterMarkers(videoDurationSeconds = PREVIEW_VIDEO_DURATION): ChapterMarker[] {
  return allLessons.map((lesson, index) => ({
    index,
    lessonId: lesson.id,
    title: lesson.title,
    moduleId: lesson.moduleId,
    preview: lesson.preview,
    courseSeconds: lesson.chapterStartSeconds,
    videoSeconds: (lesson.chapterStartSeconds / courseInfo.totalDurationSeconds) * videoDurationSeconds,
  }));
}

/** 当前视频时间对应的章节下标（最后一个起始时间不晚于当前时间的章节）。 */
export function activeChapterIndex(videoSeconds: number, markers: ChapterMarker[] = buildChapterMarkers()): number {
  let active = 0;
  for (let i = 0; i < markers.length; i += 1) {
    if (markers[i].videoSeconds <= videoSeconds + 1e-9) active = i;
    else break;
  }
  return active;
}
