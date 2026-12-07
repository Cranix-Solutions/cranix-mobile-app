export interface CrxTab {
  /** Translation key / display label. */
  label: string;
  /** Ionic icon name; desktop maps it to Material automatically. */
  icon: string;
  /** Relative route of the child page. */
  route: string;
  /** Set to false to hide the tab for the current user. */
  enabled?: boolean;
}
