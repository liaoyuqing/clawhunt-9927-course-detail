export function formatYuan(cents: number): string {
  return `¥${(cents / 100).toLocaleString("zh-CN", { maximumFractionDigits: 2 })}`;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatHoursMinutes(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} 小时` : `${hours} 小时 ${rest} 分`;
}

/** "2027-01-12" -> "2027 年 1 月 12 日"（纯日期字符串，不经过本机时区）。 */
export function formatDateCn(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${Number(parts[0])} 年 ${Number(parts[1])} 月 ${Number(parts[2])} 日`;
}

/** "2027-01-05T23:59:59+08:00" -> "2027-01-05 23:59:59（北京时间）"。 */
export function formatDeadline(iso: string): string {
  const matched = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})\+08:00$/.exec(iso);
  return matched ? `${matched[1]} ${matched[2]}（北京时间）` : iso;
}

/** 按 Asia/Shanghai 输出 YYYYMMDD，用于报名编号与咨询受理编号。 */
export function formatShanghaiDate(date: Date): string {
  const text = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return text.replace(/-/g, "");
}
