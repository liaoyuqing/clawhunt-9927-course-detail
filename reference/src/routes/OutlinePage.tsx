import { useState } from "react";
import { modules, previewLessonIds, totalDurationSeconds, totalLessons, totalModuleCount } from "../lib/course";
import { formatClock, formatHoursMinutes } from "../lib/format";

export default function OutlinePage() {
  const [openIds, setOpenIds] = useState<string[]>([modules[0].id]);
  const toggle = (id: string) => {
    setOpenIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  return (
    <div className="page" data-testid="page-outline">
      <header className="page-head">
        <p className="eyebrow">课程大纲</p>
        <h1>6 个模块，38 节，按现场工作顺序展开</h1>
        <p className="summary" data-testid="outline-summary">
          共 {totalLessons} 节 · {totalModuleCount} 个模块 · {formatHoursMinutes(totalDurationSeconds)}（{totalDurationSeconds} 秒）
        </p>
        <p className="section__lead">
          第 {previewLessonIds.join("、")} 节可试看；试看播放器只开放前 90 秒。每个模块可展开或收起。
        </p>
      </header>

      {modules.map((module) => {
        const open = openIds.includes(module.id);
        return (
          <section key={module.id} id={module.id} className="card outline-module" data-testid={`module-${module.id}`}>
            <h2 className="outline-module__heading">
              <button
                type="button"
                className="module-toggle"
                aria-expanded={open}
                aria-controls={`panel-${module.id}`}
                onClick={() => toggle(module.id)}
              >
                <span>{module.id} · {module.title}</span>
                <span className="module-toggle__meta">
                  {module.lessonCount} 节 · {formatHoursMinutes(module.durationSeconds)}
                  <span className="module-toggle__icon" aria-hidden="true">{open ? "−" : "+"}</span>
                </span>
              </button>
            </h2>
            <div id={`panel-${module.id}`} className="outline-module__panel" hidden={!open}>
              <p className="outline-module__outcomes">学习收获：{module.outcomes.join("；")}</p>
              <ol className="lesson-list">
                {module.lessons.map((lesson) => (
                  <li key={lesson.id} className="lesson" data-testid={`lesson-${lesson.id}`}>
                    <span className="lesson__id">{lesson.id}</span>
                    <span className="lesson__title">{lesson.title}</span>
                    <span className="lesson__duration">{formatClock(lesson.durationSeconds)}</span>
                    {lesson.preview ? <span className="tag tag--preview">可试看</span> : <span className="lesson__no-preview" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
