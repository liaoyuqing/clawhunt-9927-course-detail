import { formatShanghaiDate } from "./format";

function randomCode(random: () => number): string {
  const max = 36 ** 4;
  const value = Math.floor(random() * max) % max;
  return value.toString(36).toUpperCase().padStart(4, "0");
}

/** 报名编号格式：LF-YYYYMMDD-NNNN（日期按北京时间）。 */
export function makeEnrollmentId(now: Date = new Date(), random: () => number = Math.random): string {
  return `LF-${formatShanghaiDate(now)}-${randomCode(random)}`;
}

/** 咨询受理编号格式：ZX-YYYYMMDD-NNNN（日期按北京时间）。 */
export function makeConsultId(now: Date = new Date(), random: () => number = Math.random): string {
  return `ZX-${formatShanghaiDate(now)}-${randomCode(random)}`;
}
