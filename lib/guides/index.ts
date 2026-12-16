import { methods } from "./methods";
import { checklists } from "./checklists";

export const guides = [...methods, ...checklists];
export const guidesPath = "/fr/guides";

export function guidePath(slug: string) {
  return `${guidesPath}/${slug}`;
}
