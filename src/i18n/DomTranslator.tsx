import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { translateToRallyEnglish } from './rallyEnglishEngine';

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();

const TRANSLATABLE_ATTRS = ['title', 'placeholder', 'aria-label'] as const;

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') {
    return true;
  }
  if (el.closest?.('[data-no-translate="true"]')) {
    return true;
  }
  return false;
}

function processTextNode(node: Text, toEnglish: boolean) {
  const parent = node.parentElement;
  if (shouldSkipElement(parent)) return;

  if (toEnglish) {
    const current = node.nodeValue ?? '';
    if (!current.trim()) return;
    // Save original Finnish text the first time we see it (or if React updated it to a new Finnish string)
    const saved = originalTextMap.get(node);
    const expectedEn = saved !== undefined ? translateToRallyEnglish(saved) : null;
    if (saved === undefined || current !== expectedEn) {
      originalTextMap.set(node, current);
    }
    const baseFi = originalTextMap.get(node) ?? current;
    const translated = translateToRallyEnglish(baseFi);
    if (translated !== current) {
      node.nodeValue = translated;
    }
  } else {
    const saved = originalTextMap.get(node);
    if (saved !== undefined && node.nodeValue !== saved) {
      node.nodeValue = saved;
    }
  }
}

function processElementAttrs(el: Element, toEnglish: boolean) {
  if (shouldSkipElement(el)) return;
  let savedAttrs = originalAttrMap.get(el);

  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val) continue;

    if (toEnglish) {
      if (!savedAttrs) {
        savedAttrs = {};
        originalAttrMap.set(el, savedAttrs);
      }
      const prevOrig = savedAttrs[attr];
      const expectedEn = prevOrig !== undefined ? translateToRallyEnglish(prevOrig) : null;
      if (prevOrig === undefined || val !== expectedEn) {
        savedAttrs[attr] = val;
      }
      const translated = translateToRallyEnglish(savedAttrs[attr]);
      if (translated !== val) {
        el.setAttribute(attr, translated);
      }
    } else if (savedAttrs && savedAttrs[attr] !== undefined) {
      if (val !== savedAttrs[attr]) {
        el.setAttribute(attr, savedAttrs[attr]);
      }
    }
  }
}

function walkAndApply(root: Node, toEnglish: boolean) {
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text, toEnglish);
    return;
  }
  if (root.nodeType === Node.ELEMENT_NODE) {
    const el = root as Element;
    if (shouldSkipElement(el)) return;
    processElementAttrs(el, toEnglish);
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let current: Node | null = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      processTextNode(current as Text, toEnglish);
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      processElementAttrs(current as Element, toEnglish);
    }
    current = walker.nextNode();
  }
}

/**
 * Live whole-app Rally English translator.
 * When language === 'en', translates every visible text node, SVG text, tooltip, and placeholder
 * across the entire game (including all modals, shops, garage, map, and dialogs).
 * When switched back to 'fi', restores the exact original Finnish text immediately.
 */
export function DomTranslator() {
  const language = useGameStore((s) => s.language);

  useEffect(() => {
    const root = document.getElementById('root') ?? document.body;
    const toEnglish = language === 'en';
    document.documentElement.lang = toEnglish ? 'en' : 'fi';

    // Immediate full pass
    walkAndApply(root, toEnglish);

    if (!toEnglish) return;

    // Observe all React DOM updates while in English mode
    let isApplying = false;
    const observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      isApplying = true;
      try {
        for (const m of mutations) {
          if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
            processTextNode(m.target as Text, true);
          } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
            processElementAttrs(m.target as Element, true);
          } else if (m.type === 'childList') {
            m.addedNodes.forEach((node) => walkAndApply(node, true));
          }
        }
      } finally {
        isApplying = false;
      }
    });

    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'],
    });

    return () => observer.disconnect();
  }, [language]);

  return null;
}
