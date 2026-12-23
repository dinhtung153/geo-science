'use client'

import type { LexicalEditor, LexicalNode } from '@payloadcms/richtext-lexical/lexical'

import { Button, toast, useConfig, useTranslation } from '@payloadcms/ui'
import {
  $createParagraphNode,
  $getRoot,
  $isDecoratorNode,
  $isElementNode,
  $parseSerializedNode,
} from '@payloadcms/richtext-lexical/lexical'
import { $generateNodesFromDOM } from '@payloadcms/richtext-lexical/lexical/html'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import React, { useRef, useState } from 'react'

type Mode = 'append' | 'replace'

const MEDIA_MARKER = /^\[\[docx-media:([^\]]+)\]\]$/

/** Word heading styles → the heading sizes this editor allows (h2–h4) */
const STYLE_MAP = [
  "p[style-name='Title'] => h2:fresh",
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h3:fresh",
  "p[style-name='Heading 3'] => h4:fresh",
  "p[style-name='Heading 4'] => h4:fresh",
  "p[style-name='Heading 5'] => h4:fresh",
  "p[style-name='Heading 6'] => h4:fresh",
  'p.Title => h2:fresh',
  'p.Heading1 => h2:fresh',
  'p.Heading2 => h3:fresh',
  'p.Heading3 => h4:fresh',
  'p.Heading4 => h4:fresh',
  'p.Heading5 => h4:fresh',
  'p.Heading6 => h4:fresh',
  'u => u',
]

/** Formats a browser can show; others (EMF/WMF from old Office clip art) are skipped */
const WEB_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']

const text = {
  vi: {
    button: 'Nhập từ Word',
    busy: 'Đang nhập…',
    hint: 'File .docx: giữ tiêu đề, chữ đậm/nghiêng, danh sách, bảng, link và ảnh.',
    question: (name: string) => `Nhập “${name}”: thay nội dung hiện có hay chèn vào cuối?`,
    replace: 'Thay toàn bộ',
    append: 'Chèn vào cuối',
    cancel: 'Hủy',
    onlyDocx: 'Chỉ hỗ trợ file .docx. Với file .doc hoặc PDF, hãy mở bằng Word rồi lưu lại thành .docx.',
    failed: 'Không đọc được file Word.',
    done: (n: number) => (n ? `Đã nhập nội dung và ${n} ảnh.` : 'Đã nhập nội dung.'),
    skipped: (n: number) => `${n} ảnh không nhập được (định dạng không hỗ trợ hoặc tải lên lỗi).`,
  },
  en: {
    button: 'Import from Word',
    busy: 'Importing…',
    hint: '.docx file: keeps headings, bold/italic, lists, tables, links and images.',
    question: (name: string) => `Import “${name}”: replace the current content or add it at the end?`,
    replace: 'Replace all',
    append: 'Add at the end',
    cancel: 'Cancel',
    onlyDocx: 'Only .docx files are supported. Open a .doc or PDF file in Word and save it as .docx.',
    failed: 'Could not read the Word file.',
    done: (n: number) => (n ? `Content and ${n} images imported.` : 'Content imported.'),
    skipped: (n: number) => `${n} images could not be imported (unsupported format or upload error).`,
  },
}

const objectId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

export const ImportWordPlugin: React.FC = () => {
  const [editor] = useLexicalComposerContext()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  const t = i18n.language === 'vi' ? text.vi : text.en

  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)

  if (!editor.isEditable()) return null

  const apiURL = `${config.serverURL || ''}${config.routes.api}`

  const uploadImage = async (data: ArrayBuffer, contentType: string, alt: string) => {
    const ext = contentType.split('/')[1]?.replace('svg+xml', 'svg') || 'png'
    const form = new FormData()
    form.append('file', new File([data], `${alt}.${ext}`, { type: contentType }))
    form.append('_payload', JSON.stringify({ alt }))
    const res = await fetch(`${apiURL}/media`, { method: 'POST', body: form, credentials: 'include' })
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
    const json = await res.json()
    return json.doc.id as number | string
  }

  const runImport = async (file: File, mode: Mode) => {
    setPending(null)
    setBusy(true)
    try {
      const mammoth = (await import('mammoth')).default
      const baseName = file.name.replace(/\.docx$/i, '')
      let imageIndex = 0
      let uploaded = 0
      let skipped = 0

      const result = await mammoth.convertToHtml(
        { arrayBuffer: await file.arrayBuffer() },
        {
          styleMap: STYLE_MAP,
          convertImage: mammoth.images.imgElement(async (image) => {
            imageIndex += 1
            if (!WEB_IMAGE_TYPES.includes(image.contentType)) {
              skipped += 1
              return { src: '' }
            }
            try {
              const buffer = await image.readAsArrayBuffer()
              const id = await uploadImage(buffer, image.contentType, `${baseName}-${imageIndex}`)
              uploaded += 1
              return { src: `docx-media:${id}` }
            } catch {
              skipped += 1
              return { src: '' }
            }
          }),
        },
      )

      // NFC: Word files typed with combining accents render Vietnamese as "Sô ́" otherwise
      const dom = new DOMParser().parseFromString(result.value.normalize('NFC'), 'text/html')
      prepareDOM(dom)
      insertIntoEditor(editor, dom, mode)

      toast.success(t.done(uploaded))
      if (skipped) toast.warning(t.skipped(skipped))
    } catch (err) {
      console.error(err)
      toast.error(t.failed)
    } finally {
      setBusy(false)
    }
  }

  const onFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!/\.docx$/i.test(file.name)) {
      toast.error(t.onlyDocx)
      return
    }
    const isEmpty = editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')
    if (isEmpty) void runImport(file, 'replace')
    else setPending(file)
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <input
        ref={inputRef}
        type="file"
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        hidden
        onChange={onFileChosen}
      />
      {pending ? (
        <>
          <span>{t.question(pending.name)}</span>
          <Button buttonStyle="primary" size="small" margin={false} onClick={() => runImport(pending, 'replace')}>
            {t.replace}
          </Button>
          <Button buttonStyle="secondary" size="small" margin={false} onClick={() => runImport(pending, 'append')}>
            {t.append}
          </Button>
          <Button buttonStyle="subtle" size="small" margin={false} onClick={() => setPending(null)}>
            {t.cancel}
          </Button>
        </>
      ) : (
        <>
          <Button
            buttonStyle="secondary"
            size="small"
            margin={false}
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? t.busy : t.button}
          </Button>
          <span style={{ color: 'var(--theme-elevation-500)', fontSize: 12 }}>{t.hint}</span>
        </>
      )}
    </div>
  )
}

/**
 * Lexical has no inline image node here, so each uploaded image is moved out to its own
 * marker paragraph after its top-level block; markers become Media blocks later.
 */
function prepareDOM(dom: Document) {
  const body = dom.body

  // Defensive: keep only the heading sizes the editor allows
  body.querySelectorAll('h1').forEach((el) => renameElement(el, 'h2'))
  body.querySelectorAll('h5, h6').forEach((el) => renameElement(el, 'h4'))

  body.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || ''
    let top: Element = img
    while (top.parentElement && top.parentElement !== body) top = top.parentElement
    if (src.startsWith('docx-media:')) {
      const marker = dom.createElement('p')
      marker.textContent = `[[${src}]]`
      const anchor = top === img ? null : top
      if (anchor) anchor.after(marker)
      else img.replaceWith(marker)
    }
    if (img.isConnected) img.remove()
    if (top !== img && top.isConnected && !top.textContent?.trim() && !top.querySelector('img')) {
      top.remove()
    }
  })
}

function renameElement(el: Element, tag: string) {
  const next = el.ownerDocument.createElement(tag)
  next.append(...Array.from(el.childNodes))
  el.replaceWith(next)
}

function insertIntoEditor(editor: LexicalEditor, dom: Document, mode: Mode) {
  editor.update(() => {
    const generated = $generateNodesFromDOM(editor, dom)
    const blocks: LexicalNode[] = []
    let looseParagraph: ReturnType<typeof $createParagraphNode> | null = null

    for (const node of generated) {
      const isBlock = ($isElementNode(node) || $isDecoratorNode(node)) && !node.isInline()
      if (!isBlock) {
        // Root only accepts block nodes: wrap stray text/inline nodes
        if (!looseParagraph) {
          looseParagraph = $createParagraphNode()
          blocks.push(looseParagraph)
        }
        looseParagraph.append(node)
        continue
      }
      looseParagraph = null

      const match = node.getTextContent().trim().match(MEDIA_MARKER)
      if ($isElementNode(node) && match) {
        const mediaID = match[1]
        blocks.push(
          $parseSerializedNode({
            type: 'block',
            version: 2,
            format: '',
            fields: {
              id: objectId(),
              blockName: '',
              blockType: 'mediaBlock',
              media: /^\d+$/.test(mediaID) ? Number(mediaID) : mediaID,
            },
          } as Parameters<typeof $parseSerializedNode>[0]),
        )
        continue
      }
      blocks.push(node)
    }

    const root = $getRoot()
    if (mode === 'replace') root.clear()
    root.append(...blocks)
    if (root.getChildrenSize() === 0) root.append($createParagraphNode())
  })
}
