"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Undo2,
} from "lucide-react";
import { plainText } from "@/lib/content";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

type FormatState = {
  bold: boolean;
  italic: boolean;
  unordered: boolean;
  ordered: boolean;
  quote: boolean;
  block: string;
};

const EMPTY_STATE: FormatState = {
  bold: false,
  italic: false,
  unordered: false,
  ordered: false,
  quote: false,
  block: "p",
};

export function RichTextEditor({ value, onChange, placeholder = "Start writing your story…" }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [formats, setFormats] = useState<FormatState>(EMPTY_STATE);

  // React must not rewrite the contentEditable DOM on every keystroke: that resets
  // the caret. Only write the HTML when the value changes from outside the editor.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (lastHtmlRef.current === null || value !== lastHtmlRef.current) {
      editor.innerHTML = value;
      lastHtmlRef.current = value;
    }
  }, [value]);

  const emit = useCallback(() => {
    const html = editorRef.current?.innerHTML ?? "";
    lastHtmlRef.current = html;
    onChange(html);
  }, [onChange]);

  const saveRange = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current?.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }, []);

  const restoreRange = useCallback(() => {
    const selection = window.getSelection();
    const range = savedRangeRef.current;
    if (selection && range && editorRef.current?.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }, []);

  const refreshFormats = useCallback(() => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !selection.anchorNode || !editor.contains(selection.anchorNode)) return;

    const node = selection.anchorNode.nodeType === Node.ELEMENT_NODE ? (selection.anchorNode as Element) : selection.anchorNode.parentElement;
    const blockEl = node?.closest("h2, h3, p, blockquote, li");
    const tag = blockEl?.tagName.toLowerCase() ?? "p";
    let block = "p";
    if (tag === "h2" || tag === "h3") block = tag;
    else if (tag === "blockquote") block = "blockquote";
    else if (tag === "li") block = (blockEl?.parentElement?.tagName.toLowerCase() === "ol" ? "ol" : "ul");
    else block = "p";

    const query = (command: string) => {
      try {
        return document.queryCommandState(command);
      } catch {
        return false;
      }
    };

    setFormats({
      bold: query("bold"),
      italic: query("italic"),
      unordered: query("insertUnorderedList"),
      ordered: query("insertOrderedList"),
      quote: block === "blockquote",
      block,
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshFormats);
    return () => document.removeEventListener("selectionchange", refreshFormats);
  }, [refreshFormats]);

  const run = useCallback(
    (command: string, argument?: string) => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.focus();
      restoreRange();
      try {
        document.execCommand(command, false, argument);
      } catch {
        // Ignore unsupported browser commands.
      }
      saveRange();
      refreshFormats();
      emit();
    },
    [emit, refreshFormats, restoreRange, saveRange],
  );

  const onBlockChange = (nextBlock: string) => {
    if (nextBlock === "ul") run("insertUnorderedList");
    else if (nextBlock === "ol") run("insertOrderedList");
    else if (nextBlock === "blockquote") run("formatBlock", "blockquote");
    else if (nextBlock === "h2") run("formatBlock", "h2");
    else if (nextBlock === "h3") run("formatBlock", "h3");
    else run("formatBlock", "p");
  };

  const addLink = () => {
    saveRange();
    const raw = window.prompt("Link URL (https://… or mailto:…)", "https://");
    if (!raw) return;
    let url = raw.trim();
    if (!url) return;
    if (!/^(https?:\/\/|mailto:)/i.test(url)) {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) url = `mailto:${url}`;
      else if (url.includes(".") && !url.includes(" ")) url = `https://${url}`;
      else {
        window.alert("Enter a valid web address or email address.");
        return;
      }
    }
    run("createLink", url);
  };

  const onToolbarMouseDown = (event: React.MouseEvent) => {
    // Keep the editor selection while clicking toolbar buttons.
    saveRange();
    if ((event.target as HTMLElement).closest("button")) {
      event.preventDefault();
    }
  };

  const words = plainText(value).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));

  return (
    <div className="rte">
      <div className="rte-toolbar" role="toolbar" aria-label="Text formatting" onMouseDown={onToolbarMouseDown}>
        <select
          className="rte-block"
          aria-label="Text style"
          value={formats.block}
          onChange={(event) => onBlockChange(event.target.value)}
        >
          <option value="p">Paragraph</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="ul">Bulleted list</option>
          <option value="ol">Numbered list</option>
          <option value="blockquote">Quote</option>
        </select>
        <span className="rte-sep" />
        <button
          type="button"
          className={formats.bold ? "active" : undefined}
          aria-label="Bold"
          aria-pressed={formats.bold}
          title="Bold (Ctrl+B)"
          onClick={() => run("bold")}
        >
          <Bold size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={formats.italic ? "active" : undefined}
          aria-label="Italic"
          aria-pressed={formats.italic}
          title="Italic (Ctrl+I)"
          onClick={() => run("italic")}
        >
          <Italic size={15} aria-hidden="true" />
        </button>
        <span className="rte-sep" />
        <button type="button" aria-label="Bulleted list" aria-pressed={formats.unordered} title="Bulleted list" onClick={() => run("insertUnorderedList")}>
          <List size={16} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Numbered list" aria-pressed={formats.ordered} title="Numbered list" onClick={() => run("insertOrderedList")}>
          <ListOrdered size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Quote"
          aria-pressed={formats.quote}
          title="Pull quote"
          onClick={() => run("formatBlock", formats.quote ? "p" : "blockquote")}
        >
          <Quote size={15} aria-hidden="true" />
        </button>
        <span className="rte-sep" />
        <button type="button" aria-label="Add link" title="Add link" onClick={addLink}>
          <Link2 size={15} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Clear formatting" title="Clear formatting" onClick={() => run("removeFormat")}>
          <RemoveFormatting size={15} aria-hidden="true" />
        </button>
        <span className="rte-sep" />
        <button type="button" aria-label="Undo" title="Undo (Ctrl+Z)" onClick={() => run("undo")}>
          <Undo2 size={15} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" onClick={() => run("redo")}>
          <Redo2 size={15} aria-hidden="true" />
        </button>
      </div>
      <div
        ref={editorRef}
        className="rte-content article-body"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="Post body"
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emit}
        onKeyUp={() => {
          saveRange();
          refreshFormats();
        }}
        onMouseUp={() => {
          saveRange();
          refreshFormats();
        }}
        onBlur={saveRange}
        onPaste={(event) => {
          event.preventDefault();
          const text = event.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
          emit();
        }}
      />
      <div className="rte-foot">
        <span>
          {words} {words === 1 ? "word" : "words"} · about {minutes} min read
        </span>
        <span>Paste is plain text. Links and formatting are cleaned on save.</span>
      </div>
    </div>
  );
}
