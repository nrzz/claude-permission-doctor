// The variables Claude Code steps over, and what it says about a variable that is set in the command.
// Kept apart from wrappers.mjs so that shell.mjs can use it too (wrappers.mjs imports shell.mjs).

// Variables whose leading assignment an allow rule steps over. Each one was checked one by one
// against Claude Code 2.1.295 (test/oracle.test.mjs); the docs say only "certain known-safe variables".
export const SAFE_ENV = new Set([
  "GOEXPERIMENT", "GOOS", "GOARCH", "CGO_ENABLED", "GO111MODULE", "RUST_BACKTRACE", "RUST_LOG", "NODE_ENV",
  "PYTHONUNBUFFERED", "PYTHONDONTWRITEBYTECODE", "PYTEST_DISABLE_PLUGIN_AUTOLOAD", "PYTEST_DEBUG", "ANTHROPIC_API_KEY",
  "LANG", "LANGUAGE", "LC_ALL", "LC_CTYPE", "LC_TIME", "CHARSET", "TERM", "COLORTERM", "NO_COLOR", "FORCE_COLOR", "TZ",
  "LS_COLORS", "LSCOLORS", "GREP_COLOR", "GREP_COLORS", "GCC_COLORS", "TIME_STYLE", "BLOCK_SIZE", "BLOCKSIZE", "COLUMNS",
  "LINES", "CLICOLOR", "CLICOLOR_FORCE", "CI", "DEBIAN_FRONTEND", "GIT_TERMINAL_PROMPT",
]);

// From Claude Code 2.1.319 these three are stepped over only with a locale-shaped value: C, POSIX, UTF-8 or
// UTF8, or a name with a UTF-8 ending (en_US.UTF-8, C.UTF-8, de_DE.utf8), in any case. (Claude Code's own pattern also
// allows an @modifier after the ending, but an @ anywhere in the value of a variable in front asks, at every version.)
// 2.1.318 and older stepped over any value (LANG=1 mytool a ran under Bash(mytool *)).
const LOCALE_VARIABLES = new Set(["LANG", "LC_ALL", "LC_CTYPE"]);
const LOCALE_VALUE = /^(C|POSIX|UTF-?8|[\w-]+\.UTF-?8)$/i;

// Set on a line of its own (x=1), LANG, LANGUAGE and every LC_ variable ask, at every version tried (Claude Code says
// the assignment "alters command lookup/execution for subsequent" commands); CHARSET and TERM do not.
const LOCALE_LIKE = /^(LANG|LANGUAGE|LC_\w+)$/;

/** Is `NAME=value` in front of a command one an allow rule steps over? (value without its quotes) */
export function safeAssignment(name, value) {
  if (!SAFE_ENV.has(name)) return false;
  if (LOCALE_VARIABLES.has(name)) return LOCALE_VALUE.test(value);
  return true;
}

/**
 * Is a variable set on its own (`x=1`, `x=1; ls`, the variable of `for x in ...`) one Claude Code lets through?
 * From 2.1.324 only a variable of the safe list is, and not a locale one; 2.1.323 and older let any variable
 * through (apart from several in one command, or one inside an if, for or while).
 */
export function plainVariable(name) {
  return SAFE_ENV.has(name) && !LOCALE_LIKE.test(name);
}

/** The words `NAME=value` of a command's leading assignments: split once at the first "=". */
export function splitAssignment(word) {
  const at = word.indexOf("=");
  return at < 0 ? [word, ""] : [word.slice(0, at), word.slice(at + 1)];
}
