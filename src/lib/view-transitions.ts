/** Transition types passed to `<Link transitionTypes>`; `<ViewTransition>` maps them to CSS classes. */
export const NAV_FORWARD = "nav-forward";
export const NAV_BACK = "nav-back";

/** Shared-element names: the same name on the list and the detail page makes the element travel. */
export function caseTitleName(id: string): string {
  return `case-title-${id}`;
}

export function caseTrackName(id: string): string {
  return `case-track-${id}`;
}
