import { UiCopy } from "@/components/UiCopy";
import { useEffect, useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { X, Eye, Pin, Megaphone, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import {
  ALLOWED_REACTIONS,
  fetchAnnouncements,
  fetchAnnouncementById,
  getUserReactions,
  reactToAnnouncement,
  type ReactionEmoji,
} from "@/lib/channel-api";
import type { AnnouncementListItem } from "@/types/announcements";
import "./update-channel.css";

function formatDate(value: string, language: string) {
  const date = new Date(value);
  const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
  if (!Number.isFinite(seconds)) return "";
  const relative = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  if (seconds < 60) return relative.format(0, "second");
  if (seconds < 3600) return relative.format(-Math.floor(seconds / 60), "minute");
  if (seconds < 86400) return relative.format(-Math.floor(seconds / 3600), "hour");
  if (seconds < 604800) return relative.format(-Math.floor(seconds / 86400), "day");
  return date.toLocaleDateString(language, { month: "short", day: "numeric" });
}

// ═══════════════════════════════════════════════════════════════
// Syntax Highlighter — VS Code Dark+ palette, zero deps
// ═══════════════════════════════════════════════════════════════

const COLORS: Record<string, string> = {
  comment:   "#6A9955", // green
  string:    "#CE9178", // orange
  keyword:   "#C792EA", // purple
  type:      "#4EC9B0", // cyan
  number:    "#B5CEA8", // light green
  func:      "#DCDCAA", // yellow
  variable:  "#9CDCFE", // light blue
  operator:  "#89DDFF", // bright cyan
  builtin:   "#82AAFF", // blue
  decorator: "#82AAFF", // blue/violet
};

function ESC(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Rule = [string, RegExp]; // [tokenType, stickyRegex]

function mk(rules: Array<[string, string | RegExp]>): Rule[] {
  return rules.map(([t, re]) => [t, new RegExp(typeof re === "string" ? re : re.source, "y")] as Rule);
}

const RULES: Record<string, Rule[]> = {
  python: mk([
    ["comment",   /#[^\n]*/],
    ["string",    /"""[\s\S]*?"""|'''[\s\S]*?'''|[bBfFrRuU]{0,2}"(?:[^"\\]|\\.)*"|[bBfFrRuU]{0,2}'(?:[^'\\]|\\.)*'/],
    ["decorator", /@\w+/],
    ["keyword",   /\b(?:def|class|import|from|return|if|elif|else|for|while|try|except|finally|with|as|in|not|and|or|is|None|True|False|pass|break|continue|lambda|yield|async|await|raise|del|global|nonlocal|assert)\b/],
    ["type",      /\b(?:int|str|list|dict|tuple|set|bool|float|bytes|complex|frozenset|type|object|Any|Optional|Union|List|Dict|Tuple|Set)\b/],
    ["builtin",   /\b(?:print|len|range|isinstance|issubclass|hasattr|getattr|setattr|open|super|zip|map|filter|enumerate|sorted|reversed|sum|min|max|abs|round|repr|input|vars|dir|id|hash|hex|bin|oct|next|iter)\b/],
    ["func",      /\b[a-zA-Z_]\w*(?=\s*\()/],
    ["number",    /\b(?:0x[0-9a-fA-F]+|0o[0-7]+|0b[01]+|\d+\.?\d*(?:[eE][+-]?\d+)?[jJ]?)\b/],
    ["operator",  /[+\-*/%=<>!&|^~@]+|[,:.]/],
  ]),

  go: mk([
    ["comment",   /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ["string",    /`[\s\S]*?`|"(?:[^"\\]|\\.)*"/],
    ["keyword",   /\b(?:func|var|const|type|struct|interface|map|chan|go|defer|return|if|else|for|range|switch|case|default|break|continue|import|package|select|fallthrough|goto)\b/],
    ["type",      /\b(?:string|int|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|uintptr|float32|float64|complex64|complex128|bool|byte|rune|error|any)\b/],
    ["builtin",   /\b(?:make|new|len|cap|append|copy|delete|close|panic|recover|print|println)\b/],
    ["func",      /\b[a-zA-Z_]\w*(?=\s*\()/],
    ["number",    /\b(?:0x[0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?i?)\b/],
    ["operator",  /[:=<>!+\-*\/&|^%]+|[,;.]/],
  ]),

  bash: mk([
    ["comment",   /#[^\n]*/],
    ["string",    /"(?:[^"\\]|\\.)*"|'[^']*'/],
    ["variable",  /\$\{[^}]*\}|\$[a-zA-Z_][a-zA-Z0-9_]*|\$\d+|\$[@#?!*$]/],
    ["keyword",   /\b(?:if|then|else|elif|fi|for|do|done|while|until|case|esac|function|return|exit|in|select|break|continue|local|readonly|shift|trap)\b/],
    ["builtin",   /\b(?:echo|printf|read|export|source|cd|ls|grep|awk|sed|curl|wget|git|mkdir|rm|rmdir|cp|mv|cat|head|tail|find|chmod|chown|sudo|apt|npm|pip|go|python|python3|node|bash|sh|touch|xargs)\b/],
    ["func",      /\b[a-zA-Z_]\w*(?=\s*\()/],
    ["operator",  /--?[a-zA-Z][a-zA-Z0-9_-]*/],
    ["number",    /\b\d+\b/],
  ]),

  javascript: mk([
    ["comment",   /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ["string",    /`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/],
    ["decorator", /@\w+/],
    ["keyword",   /\b(?:const|let|var|function|return|if|else|for|while|do|class|import|export|from|default|async|await|try|catch|finally|new|this|typeof|instanceof|void|null|undefined|true|false|throw|extends|implements|super|switch|case|break|continue|of|in|delete|yield|static|get|set)\b/],
    ["type",      /\b(?:string|number|boolean|any|void|never|unknown|object|Array|Promise|Record|Map|Set|Symbol|BigInt|Error|Object|Function|Date|RegExp|HTMLElement|Event|React)\b/],
    ["builtin",   /\b(?:console|Math|JSON|parseInt|parseFloat|isNaN|isFinite|setTimeout|clearTimeout|setInterval|clearInterval|fetch|document|window|process|require|module|exports|localStorage|sessionStorage)\b/],
    ["func",      /\b[a-zA-Z_$]\w*(?=\s*\()/],
    ["number",    /\b(?:0x[0-9a-fA-F]+|0o[0-7]+|0b[01]+|\d+\.?\d*(?:[eE][+-]?\d+)?n?)\b/],
    ["operator",  /[=<>!+\-*\/&|^%?:]+|[.,;]/],
  ]),

  rust: mk([
    ["comment",   /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ["string",    /r#*"[\s\S]*?"#*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/],
    ["decorator", /#\[[\s\S]*?\]/],
    ["keyword",   /\b(?:fn|let|mut|const|static|struct|enum|impl|trait|for|if|else|while|loop|match|return|use|mod|pub|crate|super|self|Self|where|type|async|await|move|ref|Box|Option|Result|Some|None|Ok|Err|true|false)\b/],
    ["type",      /\b(?:i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64|bool|char|str|String|Vec|HashMap|HashSet)\b/],
    ["builtin",   /\b(?:println|print|eprintln|eprint|format|panic|assert|assert_eq|assert_ne|todo|unimplemented|unreachable|dbg)\b/],
    ["func",      /\b[a-zA-Z_]\w*(?=\s*\()/],
    ["number",    /\b(?:0x[0-9a-fA-F_]+|0o[0-7_]+|0b[01_]+|\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?(?:i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64)?)\b/],
    ["operator",  /[=<>!+\-*\/&|^%?:]+|[.,;]/],
  ]),
};

RULES["typescript"] = RULES["javascript"];
RULES["ts"]         = RULES["javascript"];
RULES["js"]         = RULES["javascript"];
RULES["jsx"]        = RULES["javascript"];
RULES["tsx"]        = RULES["javascript"];
RULES["sh"]         = RULES["bash"];
RULES["shell"]      = RULES["bash"];
RULES["zsh"]        = RULES["bash"];
RULES["py"]         = RULES["python"];
RULES["rs"]         = RULES["rust"];

function applyRules(code: string, rules: Rule[]): string {
  let out = "";
  let i = 0;
  while (i < code.length) {
    let matched = false;
    for (const [type, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m) {
        const color = COLORS[type] ?? "#E2E8F0";
        out += `<span style="color:${color}">${ESC(m[0])}</span>`;
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += ESC(code[i]);
      i++;
    }
  }
  return out;
}

function highlightCode(code: string, lang: string): string {
  const rules = RULES[lang];
  if (!rules) return ESC(code);
  return applyRules(code, rules);
}

// Language badge metadata
const LANG_META: Record<string, { label: string; bg: string; color: string }> = {
  python:     { label: "Python",     bg: "#3776AB", color: "#FFD43B" },
  py:         { label: "Python",     bg: "#3776AB", color: "#FFD43B" },
  go:         { label: "Go",         bg: "#00ADD8", color: "#fff"    },
  javascript: { label: "JavaScript", bg: "#F7DF1E", color: "#323330" },
  js:         { label: "JavaScript", bg: "#F7DF1E", color: "#323330" },
  jsx:        { label: "JSX",        bg: "#F7DF1E", color: "#323330" },
  typescript: { label: "TypeScript", bg: "#3178C6", color: "#fff"    },
  ts:         { label: "TypeScript", bg: "#3178C6", color: "#fff"    },
  tsx:        { label: "TSX",        bg: "#3178C6", color: "#fff"    },
  bash:       { label: "Bash",       bg: "#4EAA25", color: "#fff"    },
  sh:         { label: "Shell",      bg: "#4EAA25", color: "#fff"    },
  shell:      { label: "Shell",      bg: "#4EAA25", color: "#fff"    },
  zsh:        { label: "Zsh",        bg: "#4EAA25", color: "#fff"    },
  rust:       { label: "Rust",       bg: "#CE412B", color: "#fff"    },
  rs:         { label: "Rust",       bg: "#CE412B", color: "#fff"    },
  json:       { label: "JSON",       bg: "#555",    color: "#FFD700" },
  yaml:       { label: "YAML",       bg: "#CB171E", color: "#fff"    },
  sql:        { label: "SQL",        bg: "#F29111", color: "#fff"    },
  html:       { label: "HTML",       bg: "#E34F26", color: "#fff"    },
  css:        { label: "CSS",        bg: "#1572B6", color: "#fff"    },
};

function buildCodeBlock(lang: string, code: string): string {
  const l = lang.toLowerCase();
  const meta = LANG_META[l];
  const highlighted = highlightCode(code, l);
  const badge = meta
    ? `<span class="md-lang-badge" style="background:${meta.bg};color:${meta.color}">${meta.label}</span>`
    : lang
    ? `<span class="md-lang-badge" style="background:rgba(255,255,255,0.1);color:rgba(255,255,255,0.5)">${lang}</span>`
    : "";
  return `<div class="md-pre-wrap">${badge}<pre class="md-pre"><code>${highlighted}</code></pre></div>`;
}

// ═══════════════════════════════════════════════════════════════
// Markdown renderer
// ═══════════════════════════════════════════════════════════════
function renderMarkdown(md: string): string {
  return md.split(/(```\w*\n?[\s\S]*?```)/g).map((part) => {
    const code = part.match(/^```(\w*)\n?([\s\S]*?)```$/);
    return code ? buildCodeBlock(code[1], code[2].trim()) : renderMarkdownText(part.trim());
  }).join("");
}

function renderMarkdownText(text: string): string {
  return ESC(text)
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="md-hr" />')
    // Headings
    .replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>')
    // Bold + Italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Blockquote
    .replace(/^&gt; (.+)$/gm, '<blockquote class="md-blockquote">$1</blockquote>')
    // Unordered list
    .replace(/^- (.+)$/gm, '<li class="md-li">$1</li>')
    .replace(/(<li[\s\S]*?<\/li>(\n|$))+/g, (m) => `<ul class="md-ul">${m}</ul>`)
    // Ordered list
    .replace(/^\d+\. (.+)$/gm, '<li class="md-li">$1</li>')
    // Table
    .replace(/(\|.+\|\n\|[-| :]+\|\n(\|.+\|\n?)+)/g, (table) => {
      const rows = table.trim().split("\n").filter((r) => !r.match(/^\|[-| :]+\|$/));
      const [header, ...body] = rows;
      const th = (header ?? "").split("|").filter(Boolean).map((c) => `<th class="md-th">${c.trim()}</th>`).join("");
      const trs = body.map((r) => {
        const tds = r.split("|").filter(Boolean).map((c) => `<td class="md-td">${c.trim()}</td>`).join("");
        return `<tr>${tds}</tr>`;
      }).join("");
      return `<table class="md-table"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table>`;
    })
    // Paragraphs
    .replace(/\n\n(?!<)/g, '</p><p class="md-p">')
    .replace(/\n(?!<)/g, "<br />")
    .replace(/^([^<])/, '<p class="md-p">$1')
    .replace(/([^>])$/, "$1</p>");
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <div
      className="md-root"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
    />
  );
}

function PostCard({ post, onReact }: {
  post: AnnouncementListItem;
  onReact: (id: number, emoji: ReactionEmoji) => Promise<boolean>;
}) {
  const { t, i18n } = useTranslation("copy");
  const [expanded, setExpanded] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [viewCount, setViewCount] = useState(post.view_count ?? 0);
  const [reacting, setReacting] = useState(false);
  const [reactionFailed, setReactionFailed] = useState(false);

  async function toggleContent() {
    setExpanded(!expanded);
    if (expanded || content !== null) return;
    setLoadingContent(true);
    const full = await fetchAnnouncementById(post.id);
    if (full) {
      setContent(full.content ?? "");
      setViewCount(full.view_count ?? 0);
    }
    setLoadingContent(false);
  }

  async function react(emoji: ReactionEmoji) {
    setReacting(true);
    setReactionFailed(false);
    setReactionFailed(!await onReact(post.id, emoji));
    setReacting(false);
  }

  const translate = (text: string) => t(text, { defaultValue: text, keySeparator: false, nsSeparator: false });
  const userReactions = getUserReactions(post.id);
  const date = formatDate(post.created_at, i18n.language);

  return (
    <article className="update-post">
      <div className="update-post-meta">
        {post.pinned && <span className="update-post-pin"><Pin size={13} aria-hidden="true" /><UiCopy>{"Pinned"}</UiCopy></span>}
        <time dateTime={post.created_at}>{date}</time>
        <span className="update-post-views" title={translate("Views")}>
          <Eye size={15} aria-hidden="true" />{viewCount.toLocaleString(i18n.language)}
        </span>
      </div>
      <h3>{post.title}</h3>
      {post.description && <p className="update-post-description">{post.description}</p>}
      {post.tags?.length > 0 && (
        <ul className="update-post-tags">
          {post.tags.map((tag) => <li key={tag}>#{tag}</li>)}
        </ul>
      )}
      <button type="button" className="update-post-expand" aria-expanded={expanded} disabled={loadingContent} onClick={toggleContent}>
        <UiCopy>{expanded ? "Show less" : "Read full post"}</UiCopy>
        {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
      </button>
      {expanded && (
        <div className="update-post-content">
          {loadingContent ? <p role="status"><UiCopy>{"Loading…"}</UiCopy></p> : content
            ? <MarkdownContent content={content} />
            : <p><UiCopy>{"No content available."}</UiCopy></p>}
        </div>
      )}
      <div className="update-post-reactions">
        {ALLOWED_REACTIONS.map((emoji) => (
          <button key={emoji} type="button" aria-pressed={userReactions.includes(emoji)} disabled={reacting} onClick={() => react(emoji)}>
            {emoji}{(post.reactions?.[emoji] ?? 0) > 0 && <span>{post.reactions[emoji].toLocaleString(i18n.language)}</span>}
          </button>
        ))}
      </div>
      {reactionFailed && <p className="update-post-description" role="status"><UiCopy>{"Couldn’t save your reaction. Try again."}</UiCopy></p>}
    </article>
  );
}

export function UpdateChannel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<AnnouncementListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const refreshing = useRef(false);

  const load = useCallback(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    setLoading(true);
    setFailed(false);
    try {
      setPosts(await fetchAnnouncements());
    } catch {
      setFailed(true);
    } finally {
      refreshing.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const dialog = panel.current;
    if (!open || !dialog) return;
    dialog.showModal();
    void load();
    const timer = window.setInterval(load, 30_000);
    return () => {
      dialog.close();
      window.clearInterval(timer);
    };
  }, [open, load]);

  async function handleReact(id: number, emoji: ReactionEmoji) {
    const action = getUserReactions(id).includes(emoji) ? "remove" : "add";
    const reactions = await reactToAnnouncement(id, emoji, action);
    if (!reactions) return false;
    setPosts((current) => current.map((post) => post.id === id ? { ...post, reactions } : post));
    return true;
  }

  function dismiss() {
    panel.current?.close();
    onClose();
  }

  const translate = (text: string) => t(text, { ns: "copy", defaultValue: text, keySeparator: false, nsSeparator: false });

  return (
    <dialog
      id="announcement-channel"
      ref={panel}
      className="update-channel"
      aria-labelledby="announcement-title"
      aria-describedby="announcement-description"
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className="update-channel-panel">
        <header className="update-channel-header">
          <div className="update-channel-brand"><Megaphone size={22} aria-hidden="true" /></div>
          <div className="update-channel-title">
            <h2 id="announcement-title"><UiCopy>{"Announcements"}</UiCopy></h2>
            <span>BabiesIQ</span>
          </div>
          <button type="button" className="update-channel-action" onClick={() => void load()} disabled={loading} aria-label={translate("Refresh")} title={translate("Refresh")}>
            <RefreshCw size={17} className={loading ? "update-channel-spin" : undefined} aria-hidden="true" />
          </button>
          <button type="button" className="update-channel-action" onClick={dismiss} aria-label={translate("Close")} title={translate("Close")} autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <p id="announcement-description" className="update-channel-description">{t("channel.description")}</p>
        <div className="update-channel-feed" aria-busy={loading}>
          {failed && <p className="update-channel-empty" role="status"><UiCopy>{"Couldn’t load announcements. Try refreshing."}</UiCopy></p>}
          {!failed && posts.length === 0 && (
            <div className="update-channel-empty" role="status">
              <Megaphone size={26} aria-hidden="true" />
              <strong>{loading ? t("channel.loading") : t("channel.empty_title")}</strong>
              {!loading && <span>{t("channel.empty_desc")}</span>}
            </div>
          )}
          {posts.map((post) => <PostCard key={post.id} post={post} onReact={handleReact} />)}
        </div>
      </div>
    </dialog>
  );
}
