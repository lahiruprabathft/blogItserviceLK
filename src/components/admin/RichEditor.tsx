import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef, useState } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Code, Heading2, Heading3, Highlighter, ImagePlus, Italic, Link2, List, ListOrdered,
  Loader2, Minus, Quote, Redo, Strikethrough, Underline as UIcon, Undo,
} from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/admin-api";
import { handleAuthError } from "./AdminAuth";

/** Image node that keeps srcset/sizes/width/height so posts stay fast and avoid layout shift. */
const ResponsiveImg = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      srcset: { default: null },
      sizes: { default: "(min-width: 768px) 720px, 100vw" },
      width: { default: null },
      height: { default: null },
      loading: { default: "lazy" },
    };
  },
});

export function RichEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: false, underline: false }),
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
      ResponsiveImg,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight,
      TextStyle,
      Color,
      Placeholder.configure({ placeholder: "Start writing your article…" }),
    ],
    content: value,
    editorProps: { attributes: { class: "prose-article tiptap px-5 py-6" } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Btn({ on, active, label, children, disabled }: { on: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onClick={on}
      className={`rounded-md p-1.5 hover:bg-secondary disabled:opacity-40 ${active ? "bg-secondary text-signal" : "text-muted-foreground"}`}>
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const file = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const c = () => editor.chain().focus();

  const upload = async (f: File) => {
    const alt = window.prompt("Describe this image for search engines and screen readers (alt text):", "") ?? "";
    setUploading(true);
    try {
      const m = await admin.upload(f, alt.slice(0, 250));
      const mid = m.variants.find((v) => v.width >= 1200) ?? m.variants[m.variants.length - 1];
      c().setImage({ src: mid?.url ?? m.url, alt: m.alt || alt } as never).updateAttributes("image", { srcset: m.srcset, width: m.width, height: m.height }).run();
    } catch (e) {
      handleAuthError(e);
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const setLink = () => {
    const prev = editor.getAttributes("link")["href"] as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove):", prev ?? "https://");
    if (url === null) return;
    if (!url.trim()) { c().unsetLink().run(); return; }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(url.trim())) { toast.error("Links must start with https://, mailto: or /"); return; }
    c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const i = "size-4";
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-card/95 p-2 backdrop-blur">
      <Btn label="Undo" on={() => c().undo().run()} disabled={!editor.can().undo()}><Undo className={i} /></Btn>
      <Btn label="Redo" on={() => c().redo().run()} disabled={!editor.can().redo()}><Redo className={i} /></Btn>
      <span className="mx-1 h-5 w-px bg-border" />
      <Btn label="Heading 2" active={editor.isActive("heading", { level: 2 })} on={() => c().toggleHeading({ level: 2 }).run()}><Heading2 className={i} /></Btn>
      <Btn label="Heading 3" active={editor.isActive("heading", { level: 3 })} on={() => c().toggleHeading({ level: 3 }).run()}><Heading3 className={i} /></Btn>
      <Btn label="Bold" active={editor.isActive("bold")} on={() => c().toggleBold().run()}><Bold className={i} /></Btn>
      <Btn label="Italic" active={editor.isActive("italic")} on={() => c().toggleItalic().run()}><Italic className={i} /></Btn>
      <Btn label="Underline" active={editor.isActive("underline")} on={() => c().toggleUnderline().run()}><UIcon className={i} /></Btn>
      <Btn label="Strikethrough" active={editor.isActive("strike")} on={() => c().toggleStrike().run()}><Strikethrough className={i} /></Btn>
      <Btn label="Highlight" active={editor.isActive("highlight")} on={() => c().toggleHighlight().run()}><Highlighter className={i} /></Btn>
      <label title="Text colour" className="flex items-center rounded-md p-1.5 hover:bg-secondary">
        <span className="sr-only">Text colour</span>
        <input type="color" className="size-4 cursor-pointer border-0 bg-transparent p-0" onChange={(e) => c().setColor(e.target.value).run()} />
      </label>
      <span className="mx-1 h-5 w-px bg-border" />
      <Btn label="Align left" active={editor.isActive({ textAlign: "left" })} on={() => c().setTextAlign("left").run()}><AlignLeft className={i} /></Btn>
      <Btn label="Align centre" active={editor.isActive({ textAlign: "center" })} on={() => c().setTextAlign("center").run()}><AlignCenter className={i} /></Btn>
      <Btn label="Align right" active={editor.isActive({ textAlign: "right" })} on={() => c().setTextAlign("right").run()}><AlignRight className={i} /></Btn>
      <span className="mx-1 h-5 w-px bg-border" />
      <Btn label="Bullet list" active={editor.isActive("bulletList")} on={() => c().toggleBulletList().run()}><List className={i} /></Btn>
      <Btn label="Numbered list" active={editor.isActive("orderedList")} on={() => c().toggleOrderedList().run()}><ListOrdered className={i} /></Btn>
      <Btn label="Quote" active={editor.isActive("blockquote")} on={() => c().toggleBlockquote().run()}><Quote className={i} /></Btn>
      <Btn label="Code block" active={editor.isActive("codeBlock")} on={() => c().toggleCodeBlock().run()}><Code className={i} /></Btn>
      <Btn label="Divider" on={() => c().setHorizontalRule().run()}><Minus className={i} /></Btn>
      <Btn label="Link" active={editor.isActive("link")} on={setLink}><Link2 className={i} /></Btn>
      <Btn label="Insert image" on={() => file.current?.click()} disabled={uploading}>{uploading ? <Loader2 className={`${i} animate-spin`} /> : <ImagePlus className={i} />}</Btn>
      <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
    </div>
  );
}
