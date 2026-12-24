/** What the build takes from its environment. Without them the site works the same, see .env.example. */
interface ImportMetaEnv {
  readonly VITE_PLAUSIBLE_SCRIPT?: string;
  /** The commit, so an error says which version it is from. */
  readonly VITE_RELEASE?: string;
}
