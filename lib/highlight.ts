import type { CSSProperties } from 'react'
import { createHighlighterCoreSync, type ThemedToken } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import bash from 'shiki/langs/bash.mjs'
import java from 'shiki/langs/java.mjs'
import json from 'shiki/langs/json.mjs'
import kotlin from 'shiki/langs/kotlin.mjs'
import markdown from 'shiki/langs/markdown.mjs'
import powershell from 'shiki/langs/powershell.mjs'
import yaml from 'shiki/langs/yaml.mjs'
import githubDark from 'shiki/themes/github-dark.mjs'
import githubLight from 'shiki/themes/github-light.mjs'

/**
 * Synchronous Shiki highlighter for blog code blocks, so the colours are already in the
 * server-rendered HTML. Only the languages the posts use are bundled; anything else renders as plain text.
 * Each token carries both theme colours as CSS variables (--shiki-light / --shiki-dark),
 * and `.shiki-code` in globals.css picks one based on the site's `.dark` class.
 */
const highlighter = createHighlighterCoreSync({
  themes: [githubLight, githubDark],
  langs: [bash, java, json, kotlin, markdown, powershell, yaml],
  engine: createJavaScriptRegexEngine(),
})

const ALIASES: Record<string, string> = { sh: 'bash', shell: 'bash', zsh: 'bash', ps1: 'powershell', yml: 'yaml', md: 'markdown', kts: 'kotlin' }

export interface HighlightToken {
  content: string
  style?: CSSProperties
}

/** Tokens per line, or null when the language isn't bundled (render the code as plain text). */
export function highlightCode(code: string, language: string): HighlightToken[][] | null {
  const lang = ALIASES[language] ?? language
  if (!highlighter.getLoadedLanguages().includes(lang)) return null

  const { tokens } = highlighter.codeToTokens(code, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  })
  return tokens.map((line) => line.map(toToken))
}

function toToken(token: ThemedToken): HighlightToken {
  return { content: token.content, style: token.htmlStyle as CSSProperties | undefined }
}
