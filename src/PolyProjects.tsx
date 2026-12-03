import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrambleText } from "./Effects";

/*
 * MEDIA + LINKS — paste your real values here.
 * Images/videos can live in /public (use "/my-file.png") or be full URLs.
 * Videos accept YouTube, Vimeo, Google Drive share links, or direct .mp4/.webm files.
 * Empty strings show a styled placeholder so the layout never breaks.
 */
const SGBUDDY_MEDIA = {
  icon: "/projects/sgbuddy-merlion.png",
  storyboard: "/projects/sgbuddy-storyboard.png",
  riskBoard: "/projects/sgbuddy-risk-board.png",
  businessModel: "/projects/sgbuddy-business-model-canvas.png",
};

const BITESIZE_LINKS = {
  prototypeVideo: "https://youtu.be/hKSiSqr3nHM?si=p8L5jhPTYK4uM7rt",
  telegramBot: "https://t.me/bitesize_telebot",
  website: "https://xavlkh.github.io/bitesize/",
  demoVideo: "https://youtu.be/hKSiSqr3nHM?si=p8L5jhPTYK4uM7rt",
};

const bitesizeArtifacts: Artifact[] = [
  {
    src: "/projects/bitesize-n8n-workflow.png",
    label: "ARTIFACT 01",
    caption: "n8n Workflow",
    detail: "The full automation: Telegram trigger, Supabase profiles, media routing, AI agent, tools and reply.",
  },
  {
    src: "/projects/bitesize-ad-storyboard.png",
    label: "ARTIFACT 02",
    caption: "Storyboard for Video Ad",
    detail: "Eight shots from supermarket B-roll to snapping a label and getting the bot's verdict.",
  },
];

const pipeline = [
  { step: "Trigger", detail: "Telegram message, image or voice note" },
  { step: "Sync", detail: "Get the user profile on Supabase" },
  { step: "Route", detail: "Logic switch for image, audio and text" },
  { step: "Orchestrator", detail: "DeepSeek V4 Flash decides what to do, guided by the system prompt" },
  { step: "Tools", detail: "The AI picks the tools it needs, like Open Food Facts" },
  { step: "Reply", detail: "Answer sent back via the Telegram API" },
];

export type Artifact = { src: string; label: string; caption: string; detail: string };

const sgbuddyArtifacts: Artifact[] = [
  {
    src: SGBUDDY_MEDIA.storyboard,
    label: "ARTIFACT 01",
    caption: "User Storyboard",
    detail: "A new citizen lost in Singlish and hawker lingo discovers SGBuddy and walks away knowing the culture.",
  },
  {
    src: SGBUDDY_MEDIA.riskBoard,
    label: "ARTIFACT 02",
    caption: "Riskiest Assumption Test",
    detail: "Testing whether interactive Singlish lessons improve cultural integration. Result: validated.",
  },
  {
    src: SGBUDDY_MEDIA.businessModel,
    label: "ARTIFACT 03",
    caption: "Business Model Canvas",
    detail: "Partners, channels, costs and a VIP-version revenue stream mapped on one page.",
  },
];

const sgbuddyFeatures = ["Singlish translator", "Mini games", "Hawker passport", "Progress checking"];

const biteSizeSections = [
  {
    title: "Problem Statement",
    tag: "WHY",
    body:
      "Supermarket aisles are overwhelming. Marketing claims like \"zero sugar,\" \"all-natural,\" or \"healthy\" often mask highly processed or poor-quality ingredients. Shoppers need a fast, frictionless way to decode complex nutritional labels on the spot so they don't unknowingly buy foods that contradict their personal health goals.",
  },
  {
    title: "Proposed Solution",
    tag: "WHAT",
    body:
      "BiteSize is a Telegram bot that helps health-conscious shoppers decode food labels while grocery shopping. Snap a photo of an ingredient list or barcode, and the bot instantly translates misleading marketing claims into plain, transparent facts—delivered with a sassy, localized persona that makes nutrition education fun.",
  },
  {
    title: "Why a Telegram Bot?",
    tag: "HOW",
    body:
      "Most people do not want to download a dedicated app for a quick task. Telegram offers native multimodal support (voice messages, images, and plain text) out of the box, allowing users to interact with the AI effortlessly and increasing overall adoption.",
  },
  {
    title: "What Makes It Different",
    tag: "EDGE",
    body:
      "Unlike general AI models (such as standard ChatGPT or Gemini), BiteSize integrates directly with the Open Food Facts API to stay grounded in verified, real-world food data. It also uses pre-engineered system prompts tailored for nutrition, so users can immediately ask food-related questions without needing any prompting skills.",
  },
];

const techStack = [
  { name: "Telegram", glyph: "TG", tone: "cyan" },
  { name: "n8n", glyph: "n8", tone: "magenta" },
  { name: "Supabase", glyph: "SB", tone: "acid" },
  { name: "Google AI Studio API", glyph: "AI", tone: "violet" },
  { name: "Open Food Facts API", glyph: "OF", tone: "acid" },
  { name: "OpenRouter API", glyph: "OR", tone: "cyan" },
];

function getEmbed(url: string) {
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (youtube) return { kind: "iframe" as const, src: `https://www.youtube.com/embed/${youtube[1]}?rel=0` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "iframe" as const, src: `https://player.vimeo.com/video/${vimeo[1]}` };
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return { kind: "iframe" as const, src: `https://drive.google.com/file/d/${drive[1]}/preview` };
  return { kind: "video" as const, src: url };
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6" />
    </svg>
  );
}

function MediaPlaceholder({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="poly-placeholder">
      <span className="ph-corner tl" />
      <span className="ph-corner br" />
      <strong>{label}</strong>
      <small>{hint}</small>
    </div>
  );
}

/* ---------- LIGHTBOX ---------- */

function LightboxStage({ item }: { item: Artifact }) {
  const [zoomed, setZoomed] = useState(false);

  if (!item.src) {
    return (
      <div className="lightbox-stage">
        <MediaPlaceholder label={item.caption} hint="Add this image path in src/PolyProjects.tsx" />
      </div>
    );
  }

  return (
    <div className={`lightbox-stage ${zoomed ? "is-zoomed" : ""}`}>
      <img
        src={item.src}
        alt={item.caption}
        onClick={() => setZoomed(!zoomed)}
        title={zoomed ? "Click to fit" : "Click to zoom in"}
      />
    </div>
  );
}

export function Lightbox({
  items,
  index,
  onClose,
  onMove,
}: {
  items: Artifact[];
  index: number;
  onClose: () => void;
  onMove: (next: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onMove((index + 1) % items.length);
      if (event.key === "ArrowLeft") onMove((index - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onMove]);

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}>
      <div className="lightbox-panel" onClick={(event) => event.stopPropagation()}>
        <div className="lightbox-top">
          <div>
            <span>{item.label} / {String(index + 1).padStart(2, "0")} OF {String(items.length).padStart(2, "0")}</span>
            <h3 id={titleId}>{item.caption}</h3>
          </div>
          <button ref={closeRef} type="button" className="lightbox-close" onClick={onClose} aria-label="Close viewer">
            ×
          </button>
        </div>
        <LightboxStage key={index} item={item} />
        <div className="lightbox-bottom">
          <button type="button" onClick={() => onMove((index - 1 + items.length) % items.length)} aria-label="Previous artifact">
            ← PREV
          </button>
          <p>{item.src ? "Click the image to zoom. Use ← → keys to browse, Esc to close." : item.detail}</p>
          <button type="button" onClick={() => onMove((index + 1) % items.length)} aria-label="Next artifact">
            NEXT →
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- SGBUDDY ---------- */

function ArtifactGallery({ items, title = "Additional Project Artifacts" }: { items: Artifact[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="artifacts">
      <div className="artifacts-head">
        <h3>{title}</h3>
        <span>CLICK ANY ARTIFACT TO ZOOM</span>
      </div>
      <div className={`artifact-grid count-${items.length}`}>
        {items.map((artifact, index) => (
          <button
            key={artifact.caption}
            type="button"
            className="artifact"
            onClick={() => setOpen(index)}
            aria-label={`Open ${artifact.caption} in full screen`}
          >
            <span className="artifact-frame">
              {artifact.src ? (
                <img src={artifact.src} alt="" loading="lazy" />
              ) : (
                <MediaPlaceholder label={artifact.caption} hint="Image path pending" />
              )}
              <span className="artifact-zoom"><ZoomIcon /></span>
            </span>
            <span className="artifact-label">{artifact.label}</span>
            <strong>{artifact.caption}</strong>
            <small>{artifact.detail}</small>
          </button>
        ))}
      </div>
      {open !== null && (
        <Lightbox items={items} index={open} onClose={() => setOpen(null)} onMove={setOpen} />
      )}
    </div>
  );
}

function SGBuddy() {
  return (
    <article className="poly-card sgbuddy">
      <div className="poly-meta">
        <span>POLY / 01</span>
        <span>UX DESIGN / MOBILE APP</span>
        <span className="poly-live">FEATURED</span>
      </div>

      <div className="sgbuddy-main">
        <figure className="sgbuddy-hero sgbuddy-icon-stage" data-tilt>
          <div className="icon-orbit" aria-hidden="true">
            <span className="orbit-ring ring-a" />
            <span className="orbit-ring ring-b" />
            {["lah", "loh", "kopi O", "nasi lemak"].map((word, index) => (
              <span key={word} className={`orbit-word word-${index + 1}`}>{word}</span>
            ))}
          </div>
          <img
            className="sgbuddy-mascot"
            src={SGBUDDY_MEDIA.icon}
            alt="SGBuddy app icon: a friendly purple Merlion mascot"
          />
          <figcaption>APP ICON / MERLION MASCOT</figcaption>
          <span className="hero-sticker" aria-hidden="true">SG<br />BUDDY</span>
        </figure>

        <div className="sgbuddy-copy">
          <p className="poly-kicker">CULTURE / BELONGING / CONFIDENCE</p>
          <h2><ScrambleText text="SGBuddy App" /></h2>
          <blockquote>
            &ldquo;Our SGBUDDY app helps new PRs and new citizens who want to get to know and adapt more to
            Singapore&apos;s culture by reducing the time needed to figure out the culture by themselves and
            increasing their cultural confidence as they adapt—unlike traditional physical cultural classes.&rdquo;
          </blockquote>
          <div className="poly-tags">
            <span>Storyboarding</span>
            <span>Assumption Testing</span>
            <span>Business Model Canvas</span>
            <span>Prototyping</span>
          </div>
          <div className="sgbuddy-features">
            <span className="features-label">KEY FEATURES</span>
            <ul>
              {sgbuddyFeatures.map((feature, index) => (
                <li key={feature}><b>{String(index + 1).padStart(2, "0")}</b>{feature}</li>
              ))}
            </ul>
          </div>
          <dl className="poly-facts">
            <div><dt>FOR</dt><dd>New PRs &amp; new citizens</dd></div>
            <div><dt>HYPOTHESIS</dt><dd className="validated">Validated ✓</dd></div>
            <div><dt>VS</dt><dd>Physical cultural classes</dd></div>
          </dl>
        </div>
      </div>

      <ArtifactGallery items={sgbuddyArtifacts} />
    </article>
  );
}

/* ---------- BITESIZE ---------- */

function PrototypeVideo() {
  if (!BITESIZE_LINKS.prototypeVideo) {
    return (
      <div className="video-stage is-preview">
        <div className="chat-phone" aria-hidden="true">
          <div className="chat-head"><i />BiteSize Bot<small>online</small></div>
          <div className="chat-body">
            <p className="msg user photo">Sent a photo: ingredient label</p>
            <p className="msg bot">Wah, &ldquo;zero sugar&rdquo; but got maltodextrin ah? That one also spikes your blood sugar leh.</p>
            <p className="msg user">So can buy or not?</p>
            <p className="msg bot">Can, but don&apos;t anyhow. 2/5 for your low-sugar goal. The oat one beside it better.</p>
          </div>
        </div>
        <div className="video-preview-copy">
          <span className="rec"><i />PROTOTYPE PREVIEW</span>
          <strong>See how BiteSize decodes a label in seconds.</strong>
          <small>Add the prototype video link in src/PolyProjects.tsx to embed the real walkthrough here.</small>
        </div>
      </div>
    );
  }

  const embed = getEmbed(BITESIZE_LINKS.prototypeVideo);
  return (
    <div className="video-stage">
      {embed.kind === "iframe" ? (
        <iframe
          src={embed.src}
          title="BiteSize chatbot prototype walkthrough"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video src={embed.src} controls playsInline preload="metadata" aria-label="BiteSize chatbot prototype walkthrough" />
      )}
    </div>
  );
}

function CtaLink({ href, children, variant }: { href: string; children: string; variant: "primary" | "ghost" }) {
  if (!href) {
    return (
      <span className={`poly-cta ${variant} is-pending`} aria-disabled="true" title="Link coming soon">
        {children} <small>LINK SOON</small>
      </span>
    );
  }
  return (
    <a className={`poly-cta ${variant}`} href={href} target="_blank" rel="noopener noreferrer" data-magnet>
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}

function BiteSize() {
  const [openSections, setOpenSections] = useState<number[]>([0]);
  const baseId = useId();

  const toggle = (index: number) =>
    setOpenSections((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );

  return (
    <article className="poly-card bitesize">
      <div className="poly-meta">
        <span>POLY / 02</span>
        <span>AI / CONVERSATIONAL PRODUCT</span>
        <span className="poly-live">FEATURED</span>
      </div>

      <PrototypeVideo />

      <div className="bitesize-head">
        <div>
          <p className="poly-kicker">TELEGRAM BOT / NUTRITION / AI</p>
          <h2>
            <ScrambleText text="BiteSize" />
            <em>AI Grocery &amp; Nutrition Decoder Bot</em>
          </h2>
        </div>
        <div className="cta-bar">
          <CtaLink href={BITESIZE_LINKS.telegramBot} variant="primary">Try BiteSize on Telegram</CtaLink>
          <CtaLink href={BITESIZE_LINKS.website} variant="ghost">Visit the BiteSize Website</CtaLink>
          <CtaLink href={BITESIZE_LINKS.demoVideo} variant="ghost">Watch Full App Demo Video</CtaLink>
        </div>
        <p className="bot-handle">
          Find the bot on Telegram: <a href={BITESIZE_LINKS.telegramBot} target="_blank" rel="noopener noreferrer">@bitesize_telebot</a>
        </p>
      </div>

      <div className="bitesize-body">
        <div className="accordion">
          {biteSizeSections.map((section, index) => {
            const isOpen = openSections.includes(index);
            const panelId = `${baseId}-panel-${index}`;
            return (
              <div className={`accordion-item ${isOpen ? "is-open" : ""}`} key={section.title}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(index)}>
                    <span className="acc-tag">{section.tag}</span>
                    <span className="acc-title">{section.title}</span>
                    <span className="acc-icon" aria-hidden="true">+</span>
                  </button>
                </h3>
                <div className="accordion-panel" id={panelId} role="region" aria-hidden={!isOpen}>
                  <div><p>{section.body}</p></div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="bitesize-side">
          <div className="side-block">
            <span className="side-label">HOW IT WORKS</span>
            <ol className="flow">
              <li><b>01</b>Snap a label or barcode</li>
              <li><b>02</b>Bot checks real food data</li>
              <li><b>03</b>Get plain, sassy facts</li>
            </ol>
          </div>
          <div className="side-block">
            <span className="side-label">TECH STACK &amp; TOOLS</span>
            <ul className="tech-badges">
              {techStack.map((tech) => (
                <li key={tech.name} className={`tone-${tech.tone}`}>
                  <i aria-hidden="true">{tech.glyph}</i>
                  {tech.name}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <div className="pipeline">
        <div className="artifacts-head">
          <h3>Under the Hood</h3>
          <span>N8N AUTOMATION / 6 STAGES</span>
        </div>
        <ol>
          {pipeline.map((item, index) => (
            <li key={item.step}>
              <b>{String(index + 1).padStart(2, "0")}</b>
              <strong>{item.step}</strong>
              <span>{item.detail}</span>
            </li>
          ))}
        </ol>
      </div>

      <ArtifactGallery items={bitesizeArtifacts} />
    </article>
  );
}

export default function PolyProjects() {
  return (
    <section className="poly-projects" aria-label="Poly projects">
      <SGBuddy />
      <BiteSize />
    </section>
  );
}
