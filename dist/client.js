window.__ModuleLoader__.load({
  id: "@kittensleepwalk/dsh-paper-forest",
  factory: (require) => {
    const __modules = {
"src/client/app.js": function (module, exports, __require) {
const __CSS__ = "/* dsh-paper-forest · forest-green, warm paper, native DSH workbench */\n.pf-root {\n  --pf-bg: var(--dsw-alias-bg-base, #f7f5ee);\n  --pf-surface: var(--dsw-alias-bg-elevated, #fffdf8);\n  --pf-surface-2: color-mix(in srgb, var(--pf-surface) 88%, #e8e2d1);\n  --pf-ink: var(--dsw-alias-label-primary, #1c241d);\n  --pf-muted: var(--dsw-alias-label-secondary, #687064);\n  --pf-faint: var(--dsw-alias-label-tertiary, #92998e);\n  --pf-border: var(--dsw-alias-border-l1, rgba(35, 48, 36, 0.1));\n  --pf-border-strong: var(--dsw-alias-border-l2, rgba(35, 48, 36, 0.18));\n  --pf-accent: #2f6b4f;\n  --pf-accent-strong: #24543e;\n  --pf-input-bg: #e9e2ce;\n  --pf-input-border: #d7d0bc;\n  --pf-accent-soft: #e4eee5;\n  --pf-accent-wash: rgba(47, 107, 79, 0.08);\n  --pf-gold: #b08a44;\n  --pf-gold-soft: #f3ead6;\n  --pf-paper: #f8f3e7;\n  --pf-red: #b4553f;\n  --pf-red-soft: #f8e7e1;\n  --pf-shadow: 0 1px 2px rgba(31, 45, 33, 0.04), 0 12px 32px rgba(31, 45, 33, 0.05);\n  --pf-shadow-lift: 0 2px 6px rgba(31, 45, 33, 0.06), 0 20px 48px rgba(31, 45, 33, 0.1);\n  --pf-radius: 16px;\n  --pf-radius-sm: 10px;\n  --pf-serif: \"Iowan Old Style\", \"Palatino Linotype\", \"Songti SC\", \"Noto Serif SC\", Georgia, serif;\n  --pf-sans: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  --pf-mono: \"SFMono-Regular\", \"Cascadia Code\", \"JetBrains Mono\", Consolas, monospace;\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  height: 100%;\n  max-height: none;\n  min-height: 0;\n  overflow: hidden;\n  color: var(--pf-ink);\n  background:\n    radial-gradient(1200px 480px at 85% -10%, rgba(176, 138, 68, 0.12), transparent 60%),\n    radial-gradient(900px 420px at -5% 110%, rgba(47, 107, 79, 0.09), transparent 60%),\n    var(--pf-bg);\n  font-family: var(--pf-sans);\n  font-size: 14px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n}\n.pf-root *,\n.pf-root *::before,\n.pf-root *::after {\n  box-sizing: border-box;\n}\n.pf-root button {\n  font: inherit;\n  color: inherit;\n}\n.pf-shell {\n  display: grid;\n  grid-template-columns: 248px minmax(0, 1fr);\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n}\n.pf-main {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n}\n.pf-content {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  background: var(--pf-bg);\n  scrollbar-gutter: stable;\n}\n.pf-content.is-reader {\n  overflow: hidden;\n}\n.pf-content.is-forest {\n  overflow: hidden;\n  scrollbar-gutter: auto;\n}\n.pf-page {\n  width: min(1220px, calc(100% - 64px));\n  margin: 0 auto;\n  padding: 34px 0 64px;\n}\n.pf-muted {\n  color: var(--pf-muted);\n}\n.pf-eyebrow {\n  display: inline-block;\n  color: var(--pf-accent);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-weight: 600;\n  letter-spacing: 0.16em;\n  text-transform: uppercase;\n}\n.pf-tag {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 8px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  color: var(--pf-muted);\n  background: var(--pf-surface-2);\n  font-size: 10.5px;\n  letter-spacing: 0.04em;\n}\n.pf-hint {\n  color: var(--pf-faint);\n  font-size: 12.5px;\n}\n\n/* ---------- rail ---------- */\n.pf-rail {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  margin: 12px;\n  padding: 20px 14px 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: 16px;\n  background: #fffdf8;\n  box-shadow:\n    0 18px 36px rgba(31, 45, 33, 0.1),\n    0 2px 6px rgba(31, 45, 33, 0.06);\n  min-height: 0;\n}\n.pf-rail-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 0 6px 8px;\n}\n.pf-brand-mark {\n  display: grid;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  border-radius: 13px;\n  color: #f6f2e5;\n  background: linear-gradient(150deg, #3d7a5b, #24543e);\n  box-shadow: 0 6px 16px rgba(36, 84, 62, 0.28);\n}\n.pf-rail-brand div {\n  display: flex;\n  flex-direction: column;\n  line-height: 1.25;\n}\n.pf-rail-brand strong {\n  font-family: var(--pf-serif);\n  font-size: 17px;\n  letter-spacing: 0.03em;\n}\n.pf-rail-brand div span {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  letter-spacing: 0.18em;\n}\n.pf-rail-search {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 9px 10px;\n  border: 1px solid var(--pf-border-strong);\n  border-radius: 11px;\n  color: var(--pf-muted);\n  background: var(--pf-surface-2);\n  box-shadow: inset 0 1px 2px rgba(31, 45, 33, 0.05);\n  cursor: pointer;\n  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;\n}\n.pf-rail-search:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 45%, var(--pf-border-strong));\n  background: #fffdf8;\n  box-shadow: 0 1px 3px rgba(31, 45, 33, 0.07);\n}\n.pf-rail-search span {\n  flex: 1;\n  overflow: hidden;\n  text-align: left;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 12.5px;\n}\n.pf-rail-search kbd,\n.pf-search-foot kbd {\n  padding: 1px 5px;\n  border: 1px solid var(--pf-border);\n  border-bottom-width: 2px;\n  border-radius: 5px;\n  color: var(--pf-faint);\n  background: var(--pf-surface-2);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n}\n.pf-rail-nav {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-height: 0;\n  overflow-y: auto;\n}\n.pf-rail-item {\n  position: relative;\n  display: grid;\n  grid-template-columns: 20px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 10px;\n  width: 100%;\n  padding: 9px 10px;\n  border: 0;\n  border-radius: 10px;\n  color: var(--pf-muted);\n  background: transparent;\n  cursor: pointer;\n  text-align: left;\n  transition: color 0.15s ease, background 0.15s ease;\n}\n.pf-rail-item:hover {\n  color: var(--pf-ink);\n  background: var(--pf-accent-wash);\n}\n.pf-rail-item.is-active {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-rail-item.is-active::before {\n  content: \"\";\n  position: absolute;\n  top: 9px;\n  bottom: 9px;\n  left: -16px;\n  width: 3px;\n  border-radius: 0 3px 3px 0;\n  background: var(--pf-accent);\n}\n.pf-rail-label {\n  font-size: 13px;\n  font-weight: 500;\n}\n.pf-rail-hint {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  white-space: nowrap;\n}\n.pf-rail-current {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  margin-top: 6px;\n  padding: 12px;\n  flex: none;\n  border: 1px solid var(--pf-border);\n  border-radius: 12px;\n  background: color-mix(in srgb, var(--pf-paper) 55%, var(--pf-surface));\n}\n.pf-rail-current strong {\n  display: -webkit-box;\n  overflow: hidden;\n  font-family: var(--pf-serif);\n  font-size: 13px;\n  line-height: 1.35;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n}\n.pf-rail-current-meta {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-rail-current.is-empty {\n  flex-direction: row;\n  align-items: center;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n}\n.pf-rail-foot {\n  margin-top: auto;\n  flex: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding-top: 10px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-rail-root {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-rail-root span:last-child {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-status-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--pf-faint);\n}\n.pf-status-dot.is-ok {\n  background: #4e9468;\n  box-shadow: 0 0 0 3px rgba(78, 148, 104, 0.16);\n}\n.pf-status-dot.is-warn {\n  background: var(--pf-gold);\n  box-shadow: 0 0 0 3px rgba(176, 138, 68, 0.16);\n}\n\n/* ---------- topbar ---------- */\n.pf-topbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  flex: none;\n  height: 52px;\n  padding: 0 26px;\n  border-bottom: 1px solid var(--pf-border);\n  background: color-mix(in srgb, var(--pf-bg) 72%, transparent);\n  backdrop-filter: blur(10px);\n}\n.pf-crumbs {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n}\n.pf-crumb-link {\n  max-width: 240px;\n  overflow: hidden;\n  padding: 0;\n  border: 0;\n  color: var(--pf-muted);\n  background: none;\n  cursor: pointer;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-crumb-link:hover {\n  color: var(--pf-accent);\n}\n.pf-crumb-sep {\n  flex: none;\n  opacity: 0.6;\n}\n.pf-crumb-current {\n  color: var(--pf-ink);\n  font-weight: 500;\n}\n.pf-topbar-actions {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n}\n\n/* ---------- buttons / fields ---------- */\n.pf-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  border: 1px solid transparent;\n  border-radius: 9px;\n  cursor: pointer;\n  font-weight: 500;\n  white-space: nowrap;\n  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;\n}\n.pf-btn:active:not(:disabled) {\n  transform: translateY(1px);\n}\n.pf-btn:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n.pf-btn-md {\n  min-height: 34px;\n  padding: 0 13px;\n  font-size: 13px;\n}\n.pf-btn-sm {\n  min-height: 28px;\n  padding: 0 9px;\n  border-radius: 7px;\n  font-size: 12.5px;\n}\n.pf-btn-lg {\n  min-height: 42px;\n  padding: 0 18px;\n  border-radius: 11px;\n  font-size: 14px;\n}\n.pf-btn-primary {\n  color: #f7f3e8;\n  background: linear-gradient(160deg, #3a7557, #24543e);\n  box-shadow: 0 6px 16px rgba(36, 84, 62, 0.2);\n}\n.pf-btn-primary:hover:not(:disabled) {\n  background: linear-gradient(160deg, #41805f, #2b6047);\n}\n.pf-btn-secondary {\n  border-color: var(--pf-border);\n  background: var(--pf-surface);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.04);\n}\n.pf-btn-secondary:hover:not(:disabled) {\n  border-color: var(--pf-border-strong);\n  background: var(--pf-surface-2);\n}\n.pf-btn-ghost {\n  color: var(--pf-muted);\n  background: transparent;\n}\n.pf-btn-ghost:hover:not(:disabled) {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n.pf-icon-btn {\n  display: inline-grid;\n  place-items: center;\n  flex: none;\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  color: var(--pf-muted);\n  background: transparent;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease;\n}\n.pf-icon-btn:hover:not(:disabled) {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n.pf-icon-btn:disabled {\n  opacity: 0.4;\n  cursor: not-allowed;\n}\n.pf-icon-btn-sm {\n  width: 24px;\n  height: 24px;\n  border-radius: 6px;\n}\n.pf-search-field {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 0 10px;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n  color: var(--pf-faint);\n  background: var(--pf-surface);\n  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n}\n.pf-search-field:focus-within {\n  border-color: color-mix(in srgb, var(--pf-accent) 55%, var(--pf-border));\n  box-shadow: 0 0 0 3px var(--pf-accent-wash);\n}\n.pf-search-field-md {\n  min-height: 38px;\n}\n.pf-search-field-sm {\n  min-height: 30px;\n  max-width: 230px;\n}\n.pf-search-field input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  color: var(--pf-ink);\n  background: transparent;\n  font-size: 13px;\n}\n.pf-search-field-sm input {\n  font-size: 12.5px;\n}\n.pf-search-field input::placeholder {\n  color: var(--pf-faint);\n}\n.pf-segmented {\n  display: inline-flex;\n  gap: 2px;\n  padding: 3px;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n  background: var(--pf-surface-2);\n}\n.pf-segmented button {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 5px 11px;\n  border: 0;\n  border-radius: 7px;\n  white-space: nowrap;\n  color: var(--pf-muted);\n  background: transparent;\n  cursor: pointer;\n  font-size: 12.5px;\n}\n.pf-segmented button.is-active {\n  color: var(--pf-accent-strong);\n  background: var(--pf-surface);\n  box-shadow: 0 1px 3px rgba(31, 45, 33, 0.1);\n  font-weight: 600;\n}\n.pf-segmented-sm button {\n  padding: 3px 8px;\n  font-size: 11.5px;\n}\n.pf-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 9px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  font-size: 11.5px;\n}\n.pf-pill-green {\n  border-color: rgba(47, 107, 79, 0.18);\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-pill-gold {\n  border-color: rgba(176, 138, 68, 0.22);\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n}\n.pf-pill-is-clickable {\n  cursor: pointer;\n}\n.pf-kind {\n  display: inline-flex;\n  padding: 1px 6px;\n  border-radius: 5px;\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  letter-spacing: 0.05em;\n}\n.pf-kind-survey {\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n}\n.pf-kind-concept {\n  color: #6e5a86;\n  background: #eee8f4;\n}\n.pf-kind-tree {\n  color: #5c6470;\n  background: #e9edf0;\n}\n\n/* ---------- spinner / empty / stat ---------- */\n.pf-spinner {\n  display: inline-block;\n  flex: none;\n}\n.pf-spinner-ring {\n  display: block;\n  width: 100%;\n  height: 100%;\n  border: 2px solid color-mix(in srgb, var(--pf-accent) 22%, transparent);\n  border-top-color: var(--pf-accent);\n  border-radius: 50%;\n  animation: pf-spin 0.8s linear infinite;\n}\n@keyframes pf-spin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n.pf-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  padding: 64px 24px;\n  text-align: center;\n}\n.pf-empty-icon {\n  display: grid;\n  place-items: center;\n  width: 56px;\n  height: 56px;\n  border: 1px solid var(--pf-border);\n  border-radius: 50%;\n  color: var(--pf-accent);\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow);\n}\n.pf-empty-glyph {\n  font-family: var(--pf-serif);\n  font-size: 26px;\n  font-style: italic;\n}\n.pf-empty h3 {\n  margin: 8px 0 0;\n  font-family: var(--pf-serif);\n  font-size: 19px;\n  font-weight: 500;\n}\n.pf-empty p {\n  max-width: 460px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 13px;\n}\n.pf-empty-action {\n  margin-top: 8px;\n}\n.pf-empty.is-compact {\n  padding: 28px 16px;\n}\n.pf-error {\n  padding: 40px;\n  border: 1px solid rgba(180, 85, 63, 0.25);\n  border-radius: var(--pf-radius);\n  color: var(--pf-red);\n  background: var(--pf-red-soft);\n}\n.pf-loading-page {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 12px;\n  min-height: 320px;\n  color: var(--pf-muted);\n  font-size: 13px;\n}\n.pf-stats {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 12px;\n  margin: 22px 0 26px;\n}\n.pf-stat {\n  position: relative;\n  overflow: hidden;\n  padding: 14px 16px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: color-mix(in srgb, var(--pf-surface) 88%, transparent);\n}\n.pf-stat::after {\n  content: \"\";\n  position: absolute;\n  right: -20px;\n  bottom: -28px;\n  width: 74px;\n  height: 74px;\n  border-radius: 50%;\n  background: var(--pf-accent-wash);\n}\n.pf-stat-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  color: var(--pf-faint);\n}\n.pf-stat-label {\n  font-size: 11.5px;\n  letter-spacing: 0.03em;\n}\n.pf-stat-value {\n  display: flex;\n  align-items: baseline;\n  gap: 5px;\n  margin-top: 6px;\n}\n.pf-stat-value strong {\n  font-family: var(--pf-serif);\n  font-size: 30px;\n  font-weight: 500;\n  line-height: 1;\n  letter-spacing: -0.02em;\n}\n.pf-stat-value span {\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-stat-hint {\n  margin: 6px 0 0;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-stat-gold::after {\n  background: rgba(176, 138, 68, 0.12);\n}\n.pf-stat-gold .pf-stat-value strong {\n  color: #8b6426;\n}\n.pf-stat-slate::after {\n  background: rgba(92, 100, 112, 0.1);\n}\n.pf-section-title {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 20px;\n  margin-bottom: 14px;\n}\n.pf-section-title h2 {\n  margin: 3px 0 0;\n  font-family: var(--pf-serif);\n  font-size: 23px;\n  font-weight: 500;\n  letter-spacing: -0.015em;\n}\n.pf-section-title p {\n  margin: 5px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-section-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n/* ---------- overview ---------- */\n.pf-hero {\n  position: relative;\n  display: grid;\n  grid-template-columns: minmax(0, 1.15fr) minmax(260px, 0.85fr);\n  gap: 24px;\n  overflow: hidden;\n  margin-bottom: 8px;\n  padding: 36px 38px;\n  border: 1px solid var(--pf-border);\n  border-radius: 22px;\n  background:\n    linear-gradient(120deg, rgba(255, 253, 246, 0.94), rgba(244, 240, 226, 0.7)),\n    var(--pf-surface);\n  box-shadow: var(--pf-shadow);\n}\n.pf-hero::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background-image: radial-gradient(rgba(47, 107, 79, 0.1) 0.6px, transparent 0.6px);\n  background-size: 18px 18px;\n  opacity: 0.5;\n  pointer-events: none;\n  -webkit-mask-image: linear-gradient(100deg, transparent 30%, #000 100%);\n  mask-image: linear-gradient(100deg, transparent 30%, #000 100%);\n}\n.pf-hero-copy {\n  position: relative;\n  z-index: 1;\n}\n.pf-hero-copy h1 {\n  margin: 10px 0 12px;\n  font-family: var(--pf-serif);\n  font-size: clamp(30px, 3vw, 42px);\n  font-weight: 500;\n  line-height: 1.12;\n  letter-spacing: -0.025em;\n}\n.pf-hero-copy h1 em {\n  color: var(--pf-accent);\n  font-style: normal;\n}\n.pf-hero-copy > p {\n  max-width: 560px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 14px;\n  line-height: 1.7;\n}\n.pf-hero-actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 9px;\n  margin-top: 20px;\n}\n.pf-hero-visual {\n  position: relative;\n  min-height: 210px;\n}\n.pf-hero-orbit {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  width: 230px;\n  height: 230px;\n  margin: -115px 0 0 -115px;\n  border: 1px dashed rgba(47, 107, 79, 0.28);\n  border-radius: 50%;\n}\n.pf-hero-orbit::before,\n.pf-hero-orbit::after {\n  content: \"\";\n  position: absolute;\n  border-radius: 50%;\n  border: 1px solid rgba(47, 107, 79, 0.14);\n}\n.pf-hero-orbit::before {\n  inset: 28px;\n}\n.pf-hero-orbit::after {\n  inset: 64px;\n  border-style: dashed;\n}\n.pf-hero-paper {\n  position: absolute;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n  background: #fffdf7;\n  box-shadow: 0 8px 20px rgba(31, 45, 33, 0.1);\n}\n.pf-hero-paper.p1 {\n  top: 18%;\n  left: 12%;\n  width: 52px;\n  height: 66px;\n  transform: rotate(-12deg);\n}\n.pf-hero-paper.p2 {\n  top: 46%;\n  right: 10%;\n  width: 58px;\n  height: 72px;\n  transform: rotate(9deg);\n  background: #f4edda;\n}\n.pf-hero-paper.p3 {\n  bottom: 6%;\n  left: 34%;\n  width: 46px;\n  height: 58px;\n  transform: rotate(-4deg);\n}\n.pf-hero-art {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  width: 120px;\n  height: 120px;\n  margin: -60px 0 0 -60px;\n  color: var(--pf-accent-strong);\n  filter: drop-shadow(0 12px 22px rgba(36, 84, 62, 0.2));\n}\n.pf-hero-stat {\n  position: absolute;\n  right: 0;\n  bottom: 4px;\n  padding: 10px 13px;\n  border: 1px solid var(--pf-border);\n  border-radius: 12px;\n  background: rgba(255, 253, 246, 0.92);\n  box-shadow: var(--pf-shadow);\n  backdrop-filter: blur(6px);\n}\n.pf-hero-stat span {\n  display: block;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  letter-spacing: 0.1em;\n}\n.pf-hero-stat strong {\n  font-family: var(--pf-serif);\n  font-size: 20px;\n  font-weight: 500;\n}\n.pf-overview-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.65fr);\n  gap: 18px;\n  margin-top: 18px;\n}\n.pf-panel {\n  padding: 18px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 90%, transparent);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.03);\n}\n.pf-panel-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  margin-bottom: 12px;\n}\n.pf-panel-head h3 {\n  margin: 0;\n  font-family: var(--pf-serif);\n  font-size: 16px;\n  font-weight: 500;\n}\n.pf-panel-head p {\n  margin: 2px 0 0;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-mini-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n}\n.pf-paper-list {\n  display: flex;\n  flex-direction: column;\n}\n.pf-paper-row {\n  display: grid;\n  grid-template-columns: 28px minmax(0, 1fr) auto;\n  gap: 12px;\n  align-items: start;\n  padding: 14px 8px;\n  border-top: 1px solid var(--pf-border);\n  cursor: pointer;\n  text-align: left;\n}\n.pf-paper-row:first-child {\n  border-top: 0;\n}\n.pf-paper-row:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-paper-index {\n  padding-top: 2px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-paper-body {\n  min-width: 0;\n}\n.pf-paper-body strong {\n  display: block;\n  overflow: hidden;\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-paper-body p {\n  display: -webkit-box;\n  overflow: hidden;\n  margin: 3px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 1;\n}\n.pf-paper-meta {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 7px;\n  margin-top: 6px;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-paper-counts {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n  gap: 2px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-paper-counts strong {\n  color: var(--pf-accent-strong);\n  font-size: 13px;\n  font-weight: 600;\n}\n.pf-quick-actions {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n  margin-bottom: 14px;\n}\n.pf-quick {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 11px 12px;\n  border: 1px solid var(--pf-border);\n  border-radius: 11px;\n  background: var(--pf-surface);\n  cursor: pointer;\n  text-align: left;\n  transition: border-color 0.15s ease, transform 0.15s ease;\n}\n.pf-quick:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 40%, var(--pf-border));\n  transform: translateY(-1px);\n}\n.pf-quick-icon {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 30px;\n  height: 30px;\n  border-radius: 9px;\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-quick strong {\n  display: block;\n  font-size: 12.5px;\n  font-weight: 600;\n}\n.pf-quick span {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-health-list {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  margin: 0;\n}\n.pf-health-list > div {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n.pf-health-list dt {\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-health-list dd {\n  margin: 0;\n  font-family: var(--pf-mono);\n  font-size: 11.5px;\n}\n.pf-health-note {\n  display: flex;\n  gap: 8px;\n  margin-top: 14px;\n  padding: 10px 11px;\n  border-radius: 10px;\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n  font-size: 11.5px;\n}\n.pf-health-note.is-ok {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-concept-cloud {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.pf-concept-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 4px 9px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  color: var(--pf-muted);\n  background: var(--pf-surface);\n  cursor: pointer;\n  font-size: 11.5px;\n  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;\n}\n.pf-concept-chip:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 45%, var(--pf-border));\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n.pf-concept-chip em {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  font-style: normal;\n}\n.pf-concept-chip.is-small {\n  padding: 2px 7px;\n  font-size: 10.5px;\n}\n.pf-tag-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.pf-counts {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-counts strong {\n  color: var(--pf-ink);\n}\n\n/* ---------- forest ---------- */\n.pf-forest-page {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  min-height: 0;\n}\n.pf-page.pf-forest-page {\n  display: flex;\n  flex-direction: column;\n  height: calc(100vh - 52px);\n  padding-bottom: 20px;\n}\n.pf-forest-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 20px;\n  flex: none;\n}\n.pf-forest-head h1 {\n  margin: 4px 0 0;\n  font-family: var(--pf-serif);\n  font-size: 27px;\n  font-weight: 500;\n  line-height: 1.2;\n}\n.pf-forest-head p {\n  margin: 5px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-forest-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: none;\n}\n.pf-forest-layout {\n  display: grid;\n  grid-template-columns: 300px minmax(0, 1fr);\n  gap: 14px;\n  flex: 1;\n  min-height: 0;\n}\n.pf-outline-panel {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 0;\n  overflow: hidden;\n  padding: 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 88%, transparent);\n}\n.pf-outline-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.pf-outline-head strong {\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  font-weight: 500;\n}\n.pf-tree-select {\n  width: 100%;\n  padding: 7px 9px;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n  outline: 0;\n  color: var(--pf-ink);\n  background: var(--pf-surface);\n  font-size: 12.5px;\n}\n.pf-outline-tree {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  margin: 0 -4px;\n  padding: 2px 4px;\n}\n.pf-outline-tree-title {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin: 4px 0;\n  padding: 5px 6px;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-outline-empty {\n  padding: 30px 12px;\n  color: var(--pf-muted);\n  text-align: center;\n  font-size: 12.5px;\n}\n.pf-tree-list {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.pf-tree-list > .children {\n  padding-left: 14px;\n  border-left: 1px solid var(--pf-border);\n  margin-left: 9px;\n}\n.pf-outline-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n  width: 100%;\n  padding: 5px 6px;\n  border: 0;\n  border-radius: 7px;\n  color: var(--pf-muted);\n  background: transparent;\n  cursor: pointer;\n  text-align: left;\n}\n.pf-outline-row:hover {\n  color: var(--pf-ink);\n  background: var(--pf-accent-wash);\n}\n.pf-outline-row.is-active {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-outline-row.is-missing {\n  color: var(--pf-red);\n}\n.pf-outline-caret {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 16px;\n  height: 18px;\n  color: var(--pf-faint);\n  background: none;\n  border: 0;\n  cursor: pointer;\n}\n.pf-outline-caret.is-empty {\n  opacity: 0.35;\n}\n.pf-outline-text {\n  min-width: 0;\n  font-size: 12.5px;\n  line-height: 1.45;\n}\n.pf-tree-summary {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.pf-tree-summary p {\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-node-detail {\n  min-height: 0;\n  overflow: auto;\n  padding: 24px 28px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 92%, transparent);\n}\n.pf-detail-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n.pf-detail-meta {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 7px;\n}\n.pf-node-kind {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 8px;\n  border-radius: 6px;\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n}\n.pf-node-kind.is-paper,\n.pf-node-kind.is-research {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-node-kind.is-survey {\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n}\n.pf-node-kind.is-concept {\n  color: #6e5a86;\n  background: #eee8f4;\n}\n.pf-node-kind.is-skeleton {\n  color: #5c6470;\n  background: #e9edf0;\n}\n.pf-detail-address {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-detail-tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin: 10px 0 0;\n}\n.pf-node-detail h1 {\n  margin: 14px 0 8px;\n  font-family: var(--pf-serif);\n  font-size: 28px;\n  font-weight: 500;\n  line-height: 1.25;\n  letter-spacing: -0.02em;\n}\n.pf-detail-body {\n  max-width: 820px;\n}\n.pf-detail-body > p {\n  margin: 0 0 12px;\n  color: var(--pf-muted);\n  font-size: 13px;\n  line-height: 1.75;\n}\n.pf-detail-body ul,\n.pf-detail-body ol {\n  margin: 0 0 14px;\n  padding-left: 20px;\n  color: var(--pf-muted);\n  font-size: 13px;\n  line-height: 1.75;\n}\n.pf-breadcrumb {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px;\n  margin-bottom: 10px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-breadcrumb-item {\n  max-width: 220px;\n  overflow: hidden;\n  padding: 0;\n  border: 0;\n  color: var(--pf-muted);\n  background: none;\n  cursor: pointer;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-breadcrumb-item:hover {\n  color: var(--pf-accent);\n}\n.pf-related {\n  margin-top: 26px;\n  padding-top: 18px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-related h3 {\n  margin: 0 0 10px;\n  font-family: var(--pf-serif);\n  font-size: 16px;\n  font-weight: 500;\n}\n.pf-related-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));\n  gap: 8px;\n}\n.pf-related-item {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 10px 12px;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n  background: var(--pf-surface);\n  cursor: pointer;\n  text-align: left;\n}\n.pf-related-item:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 40%, var(--pf-border));\n  background: var(--pf-accent-wash);\n}\n.pf-related-item strong {\n  overflow: hidden;\n  font-size: 12.5px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-related-item span {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n\n/* ---------- graph ---------- */\n.pf-graph-page {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  height: 100%;\n  padding-bottom: 24px;\n}\n.pf-graph-head {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 20px;\n  flex: none;\n}\n.pf-graph-head h1 {\n  margin: 4px 0 0;\n  font-family: var(--pf-serif);\n  font-size: 27px;\n  font-weight: 500;\n}\n.pf-graph-head p {\n  max-width: 640px;\n  margin: 5px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-graph-head-actions {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.pf-graph-layout {\n  position: relative;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background:\n    radial-gradient(600px 300px at 30% 10%, rgba(47, 107, 79, 0.06), transparent 70%),\n    radial-gradient(500px 300px at 90% 90%, rgba(176, 138, 68, 0.08), transparent 70%),\n    color-mix(in srgb, var(--pf-surface) 85%, transparent);\n}\n.pf-graph-layout.has-panel {\n  grid-template-columns: minmax(0, 1fr) 330px;\n}\n.pf-graph-stage {\n  position: relative;\n  min-width: 0;\n  min-height: 0;\n}\n.pf-graph-canvas {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  cursor: grab;\n  touch-action: none;\n}\n.pf-graph-canvas:active {\n  cursor: grabbing;\n}\n.pf-graph-edge {\n  stroke: rgba(47, 107, 79, 0.16);\n  stroke-width: 1;\n  transition: stroke 0.15s ease, opacity 0.15s ease;\n}\n.pf-graph-edge.is-concept {\n  stroke: rgba(176, 138, 68, 0.34);\n  stroke-dasharray: 3 4;\n}\n.pf-graph-edge.is-tree {\n  stroke: rgba(92, 100, 112, 0.22);\n}\n.pf-graph-edge.is-active {\n  stroke: var(--pf-accent);\n  stroke-width: 1.8;\n}\n.pf-graph-edge.is-dim {\n  opacity: 0.25;\n}\n.pf-graph-node {\n  cursor: pointer;\n  transition: opacity 0.15s ease;\n}\n.pf-graph-node.is-dim {\n  opacity: 0.22;\n}\n\n/* 节点本体：实色纸面配色 + 纸白描边，保证在浅色画布上彼此分开 */\n.pf-graph-node > circle,\n.pf-graph-node > rect {\n  stroke: #fffdf8;\n  stroke-width: 1.4;\n}\n.pf-graph-node.is-paper > rect {\n  fill: #24543e;\n}\n.pf-graph-node.is-concept > circle {\n  fill: #b08a44;\n  opacity: 0.94;\n}\n.pf-graph-node.is-skeleton > circle {\n  fill: #8a9389;\n}\n.pf-graph-node.is-hover > circle,\n.pf-graph-node.is-hover > rect {\n  stroke: #1c241d;\n  stroke-width: 2.2;\n}\n.pf-graph-node.is-selected > circle,\n.pf-graph-node.is-selected > rect {\n  stroke: var(--pf-accent-strong);\n  stroke-width: 2.5;\n}\n.pf-graph-node circle,\n.pf-graph-node rect {\n  transition: fill 0.15s ease;\n}\n.pf-graph-labels {\n  pointer-events: none;\n}\n.pf-graph-label.is-hover {\n  fill: #24543e;\n  font-weight: 600;\n}\n.pf-graph-label {\n  fill: var(--pf-ink);\n  font-family: var(--pf-sans);\n  font-size: 10.5px;\n  paint-order: stroke;\n  stroke: #fffdf8;\n  stroke-width: 3.4px;\n  stroke-linejoin: round;\n}\n.pf-graph-node.is-concept .pf-graph-label {\n  fill: #7d5a22;\n}\n.pf-graph-node.is-skeleton .pf-graph-label {\n  fill: var(--pf-muted);\n  font-size: 10px;\n}\n.pf-map-controls {\n  position: absolute;\n  right: 12px;\n  bottom: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 3px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  background: color-mix(in srgb, var(--pf-surface) 92%, transparent);\n  box-shadow: var(--pf-shadow);\n}\n.pf-graph-legend {\n  position: absolute;\n  top: 12px;\n  left: 14px;\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n  padding: 6px 10px;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n  color: var(--pf-muted);\n  background: color-mix(in srgb, var(--pf-surface) 90%, transparent);\n  font-size: 10.5px;\n  backdrop-filter: blur(6px);\n}\n.pf-graph-legend span {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.pf-graph-legend i {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: var(--pf-slate, #6c7568);\n}\n.pf-graph-legend i.is-paper {\n  background: var(--pf-accent-strong);\n  border-radius: 2px;\n}\n.pf-graph-legend i.is-concept {\n  background: var(--pf-gold);\n}\n.pf-graph-count {\n  padding-left: 10px;\n  border-left: 1px solid var(--pf-border);\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-graph-tooltip {\n  position: absolute;\n  right: 18px;\n  top: 18px;\n  max-width: 260px;\n  padding: 9px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow-lift);\n  pointer-events: none;\n}\n.pf-graph-tooltip strong {\n  display: block;\n  font-size: 12.5px;\n}\n.pf-graph-tooltip span {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-graph-tooltip p {\n  margin: 3px 0 0;\n  color: var(--pf-muted);\n  font-size: 10.5px;\n}\n.pf-graph-panel {\n  overflow: auto;\n  padding: 18px;\n  border-left: 1px solid var(--pf-border);\n  background: color-mix(in srgb, var(--pf-surface) 92%, transparent);\n}\n.pf-graph-panel header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n.pf-graph-panel h2 {\n  margin: 12px 0 6px;\n  font-family: var(--pf-serif);\n  font-size: 22px;\n  font-weight: 500;\n  line-height: 1.25;\n}\n.pf-graph-panel-summary {\n  margin: 0 0 16px;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  line-height: 1.65;\n}\n.pf-graph-panel-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 7px;\n  margin-top: 18px;\n  padding-top: 14px;\n  border-top: 1px solid var(--pf-border);\n}\n\n/* ---------- reader ---------- */\n.pf-reader-page {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  padding: 0;\n}\n.pf-reader-toolbar {\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  flex: none;\n  padding: 12px 26px;\n  border-bottom: 1px solid var(--pf-border);\n  background: color-mix(in srgb, var(--pf-surface) 60%, transparent);\n}\n.pf-reader-picker {\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  max-width: 420px;\n  flex: 1 1 auto;\n  min-width: 0;\n  color: var(--pf-muted);\n}\n.pf-reader-picker select {\n  width: 100%;\n  max-width: 380px;\n  padding: 6px 26px 6px 2px;\n  border: 0;\n  outline: 0;\n  color: var(--pf-ink);\n  background: transparent;\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  appearance: none;\n  cursor: pointer;\n}\n.pf-select-caret {\n  position: absolute;\n  right: 4px;\n  pointer-events: none;\n  opacity: 0.6;\n}\n.pf-reader-controls {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n}\n.pf-font-controls {\n  display: flex;\n  align-items: center;\n  gap: 1px;\n  padding: 2px;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n}\n.pf-fs {\n  font-family: var(--pf-serif);\n  font-size: 11.5px;\n  line-height: 1;\n}\n.pf-fs.is-large {\n  font-size: 13px;\n}\n.pf-reader-progress {\n  position: absolute;\n  right: 0;\n  bottom: -1px;\n  left: 0;\n  height: 2px;\n  background: linear-gradient(90deg, var(--pf-accent) var(--progress, 0%), transparent var(--progress, 0%));\n}\n.pf-reader-layout {\n  display: grid;\n  grid-template-columns: 230px minmax(0, 1fr);\n  flex: 1;\n  min-height: 0;\n}\n.pf-reader-toc {\n  overflow: auto;\n  padding: 22px 16px 40px 26px;\n  border-right: 1px solid var(--pf-border);\n}\n.pf-reader-toc nav {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  margin-top: 10px;\n}\n.pf-toc-item {\n  width: 100%;\n  padding: 4px 7px;\n  border: 0;\n  border-left: 2px solid transparent;\n  color: var(--pf-muted);\n  background: none;\n  cursor: pointer;\n  text-align: left;\n  font-size: 11.5px;\n  line-height: 1.4;\n}\n.pf-toc-item:hover {\n  color: var(--pf-ink);\n}\n.pf-toc-item.is-h2 {\n  padding-left: 14px;\n}\n.pf-toc-item.is-h3 {\n  padding-left: 22px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-toc-item.is-active {\n  border-left-color: var(--pf-accent);\n  color: var(--pf-accent-strong);\n  font-weight: 500;\n}\n.pf-reader-scroll {\n  position: relative;\n  overflow: auto;\n  min-width: 0;\n}\n.pf-reader-article {\n  max-width: 760px;\n  margin: 0 auto;\n  padding: 38px 40px 100px;\n  font-size: calc(14.5px * var(--font-scale, 1));\n}\n.pf-reader-article-head {\n  margin-bottom: 28px;\n  padding-bottom: 22px;\n  border-bottom: 1px solid var(--pf-border);\n}\n.pf-reader-article-head h1 {\n  margin: 8px 0 10px;\n  font-family: var(--pf-serif);\n  font-size: calc(32px * var(--font-scale, 1));\n  font-weight: 500;\n  line-height: 1.2;\n  letter-spacing: -0.02em;\n}\n.pf-reader-article-head p {\n  margin: 0;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-reader-md {\n  font-size: 1em;\n}\n.pf-reader-empty {\n  display: flex;\n  flex: 1;\n  align-items: center;\n  justify-content: center;\n}\n\n/* ---------- markdown ---------- */\n.pf-markdown {\n  color: var(--pf-ink);\n  font-size: 1em;\n  line-height: 1.78;\n  word-break: break-word;\n}\n.pf-md-fallback {\n  margin: 0;\n  padding: 12px 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n  background: var(--pf-surface);\n  color: var(--pf-text);\n  font: 400 12.5px/1.65 var(--pf-mono);\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n.pf-markdown > *:first-child {\n  margin-top: 0;\n}\n.pf-markdown h1,\n.pf-markdown h2,\n.pf-markdown h3,\n.pf-markdown h4,\n.pf-markdown h5,\n.pf-markdown h6 {\n  margin: 1.55em 0 0.6em;\n  font-family: var(--pf-serif);\n  font-weight: 500;\n  line-height: 1.3;\n  letter-spacing: -0.015em;\n  scroll-margin-top: 24px;\n}\n.pf-markdown h1 {\n  font-size: 1.9em;\n}\n.pf-markdown h2 {\n  font-size: 1.42em;\n  padding-bottom: 0.28em;\n  border-bottom: 1px solid var(--pf-border);\n}\n.pf-markdown h3 {\n  font-size: 1.15em;\n}\n.pf-markdown h4 {\n  font-size: 1em;\n  font-family: var(--pf-sans);\n  font-weight: 600;\n}\n.pf-markdown p {\n  margin: 0 0 1em;\n}\n.pf-markdown ul,\n.pf-markdown ol {\n  margin: 0 0 1em;\n  padding-left: 1.4em;\n}\n.pf-markdown li {\n  margin: 0.28em 0;\n}\n.pf-markdown li > p {\n  margin: 0.2em 0;\n}\n.pf-markdown blockquote {\n  margin: 1em 0;\n  padding: 0.7em 1em;\n  border-left: 3px solid var(--pf-gold);\n  border-radius: 0 8px 8px 0;\n  color: var(--pf-muted);\n  background: var(--pf-gold-soft);\n}\n.pf-markdown blockquote p:last-child {\n  margin-bottom: 0;\n}\n.pf-markdown code {\n  padding: 0.12em 0.35em;\n  border: 1px solid var(--pf-border);\n  border-radius: 4px;\n  color: #7a4a2f;\n  background: var(--pf-surface-2);\n  font-family: var(--pf-mono);\n  font-size: 0.86em;\n}\n.pf-markdown pre {\n  overflow: auto;\n  margin: 1em 0;\n  padding: 13px 15px;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n  background: #f4f1e7;\n}\n.pf-markdown pre code {\n  padding: 0;\n  border: 0;\n  color: #2c332c;\n  background: transparent;\n  font-size: 0.84em;\n  line-height: 1.65;\n}\n.pf-markdown a {\n  color: var(--pf-accent-strong);\n  text-decoration-color: rgba(47, 107, 79, 0.35);\n  text-underline-offset: 2px;\n}\n.pf-markdown a:hover {\n  text-decoration-color: var(--pf-accent);\n}\n.pf-markdown img {\n  max-width: 100%;\n  border-radius: 10px;\n  box-shadow: var(--pf-shadow);\n}\n.pf-markdown table {\n  width: 100%;\n  margin: 1em 0;\n  border-collapse: collapse;\n  font-size: 0.92em;\n}\n.pf-markdown th,\n.pf-markdown td {\n  padding: 7px 10px;\n  border: 1px solid var(--pf-border);\n  text-align: left;\n}\n.pf-markdown th {\n  background: var(--pf-surface-2);\n  font-weight: 600;\n}\n.pf-markdown hr {\n  margin: 1.6em 0;\n  border: 0;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-markdown .pf-img-fallback {\n  display: block;\n  padding: 8px 10px;\n  border: 1px dashed var(--pf-border-strong);\n  border-radius: 8px;\n  color: var(--pf-faint);\n  font-size: 0.8em;\n}\n.pf-markdown .pf-img-fallback code {\n  font-size: 1em;\n}\n.pf-markdown input[type=\"checkbox\"] {\n  margin-right: 0.4em;\n}\n\n/* ---------- overlays: modal / drawer / search / toasts ---------- */\n.pf-overlay {\n  --pf-surface: #fffdf8;\n  --pf-surface-2: #f4f1e6;\n  --pf-bg: #f7f5ee;\n  --pf-paper: #f8f3e7;\n  position: fixed;\n  inset: 0;\n  z-index: 1000;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: rgba(22, 30, 23, 0.34);\n  backdrop-filter: blur(3px);\n  animation: pf-fade 0.16s ease;\n}\n.pf-overlay-drawer {\n  justify-content: flex-end;\n  padding: 0;\n}\n@keyframes pf-fade {\n  from {\n    opacity: 0;\n  }\n}\n.pf-modal {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  max-height: calc(100vh - 56px);\n  overflow: hidden;\n  border: 1px solid var(--pf-border);\n  border-radius: 16px;\n  background: var(--pf-surface, #fffdf8);\n  box-shadow: 0 30px 90px rgba(20, 30, 22, 0.24);\n  animation: pf-rise 0.18s ease;\n}\n@keyframes pf-rise {\n  from {\n    opacity: 0;\n    transform: translateY(8px) scale(0.995);\n  }\n}\n.pf-modal.is-bare {\n  border-radius: 18px;\n}\n.pf-modal-head,\n.pf-drawer-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  flex: none;\n  padding: 18px 20px 14px;\n  border-bottom: 1px solid var(--pf-border);\n}\n.pf-modal-head h2,\n.pf-drawer-head h2 {\n  margin: 0;\n  font-family: var(--pf-serif);\n  font-size: 19px;\n  font-weight: 500;\n}\n.pf-modal-head p,\n.pf-drawer-head p {\n  margin: 3px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-modal-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 18px 20px;\n}\n.pf-modal.is-flush .pf-modal-body {\n  padding: 0;\n}\n.pf-modal-foot,\n.pf-drawer-foot {\n  flex: none;\n  padding: 12px 20px;\n  border-top: 1px solid var(--pf-border);\n  text-align: right;\n}\n.pf-drawer {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  max-width: 96vw;\n  border-left: 1px solid var(--pf-border);\n  background: var(--pf-surface, #fffdf8);\n  box-shadow: -20px 0 60px rgba(20, 30, 22, 0.18);\n  animation: pf-slide 0.2s ease;\n}\n@keyframes pf-slide {\n  from {\n    transform: translateX(24px);\n    opacity: 0.6;\n  }\n}\n.pf-drawer-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 18px 20px 30px;\n}\n.pf-search-modal {\n  display: flex;\n  flex-direction: column;\n  max-height: min(680px, calc(100vh - 80px));\n}\n.pf-search-head {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 12px 14px;\n  border-bottom: 1px solid var(--pf-border);\n}\n.pf-search-head .pf-search-field {\n  border: 1px solid var(--pf-border-strong);\n  border-radius: 12px;\n  background: var(--pf-surface-2);\n  box-shadow: inset 0 1px 2px rgba(31, 45, 33, 0.05);\n}\n.pf-search-head .pf-search-field input {\n  font-size: 15.5px;\n}\n.pf-search-body {\n  flex: 1;\n  min-height: 120px;\n  overflow: auto;\n  padding: 12px 10px 16px;\n}\n.pf-search-idle {\n  padding: 10px 8px 16px;\n}\n.pf-search-quick {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin-top: 8px;\n}\n.pf-search-quick button {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 8px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: none;\n  cursor: pointer;\n  text-align: left;\n}\n.pf-search-quick button:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-search-quick span {\n  flex: 1;\n  overflow: hidden;\n  font-size: 12.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-search-quick em {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-search-tip {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin: 14px 0 0;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-search-loading {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 18px 10px;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-search-empty {\n  padding: 34px 20px;\n  text-align: center;\n}\n.pf-search-empty strong {\n  font-family: var(--pf-serif);\n  font-size: 17px;\n  font-weight: 500;\n}\n.pf-search-empty p {\n  margin: 6px 0 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-search-group {\n  padding: 4px 0 8px;\n}\n.pf-search-group-title {\n  display: block;\n  padding: 6px 10px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n}\n.pf-search-result {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  width: 100%;\n  padding: 9px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: none;\n  cursor: pointer;\n  text-align: left;\n}\n.pf-search-result.is-active {\n  background: var(--pf-accent-soft);\n}\n.pf-search-result-icon {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 28px;\n  height: 28px;\n  border-radius: 8px;\n  color: var(--pf-accent-strong);\n  background: var(--pf-surface-2);\n}\n.pf-search-result-icon.is-concept {\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n}\n.pf-search-result-icon.is-tree,\n.pf-search-result-icon.is-node {\n  color: #5c6470;\n  background: #edf0f1;\n}\n.pf-search-result-text {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  min-width: 0;\n  flex: 1;\n}\n.pf-search-result-text strong {\n  overflow: hidden;\n  font-size: 12.5px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-search-result-text span {\n  overflow: hidden;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-search-result-text mark {\n  padding: 0 1px;\n  border-radius: 2px;\n  color: inherit;\n  background: rgba(176, 138, 68, 0.26);\n}\n.pf-search-result-arrow {\n  flex: none;\n  color: var(--pf-faint);\n}\n.pf-search-foot {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  flex: none;\n  padding: 9px 16px;\n  border-top: 1px solid var(--pf-border);\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-search-foot span {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.pf-search-count {\n  margin-left: auto;\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-toasts {\n  position: fixed;\n  right: 20px;\n  bottom: 20px;\n  z-index: 1100;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  max-width: 380px;\n}\n.pf-toast {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  padding: 10px 12px;\n  border: 1px solid var(--pf-border);\n  border-radius: 11px;\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow-lift);\n  animation: pf-rise 0.2s ease;\n}\n.pf-toast-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  margin-top: 6px;\n  border-radius: 50%;\n  background: var(--pf-accent);\n}\n.pf-toast-error .pf-toast-dot {\n  background: var(--pf-red);\n}\n.pf-toast-success .pf-toast-dot {\n  background: #4e9468;\n}\n.pf-toast-text {\n  flex: 1;\n  font-size: 12.5px;\n  line-height: 1.5;\n}\n\n/* ---------- setup / settings / concept ---------- */\n.pf-splash {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  width: 100%;\n  height: 100%;\n  color: var(--pf-muted);\n  background: var(--pf-bg, #f7f5ee);\n}\n.pf-splash-mark {\n  color: #2f6b4f;\n}\n.pf-splash h1 {\n  margin: 8px 0 0;\n  color: var(--pf-ink, #1c241d);\n  font-family: var(--pf-serif, Georgia, serif);\n  font-size: 22px;\n  font-weight: 500;\n}\n.pf-splash p {\n  margin: 0;\n  font-size: 12.5px;\n}\n.pf-setup {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  min-height: 520px;\n  padding: 32px;\n  background:\n    radial-gradient(900px 400px at 15% 0%, rgba(47, 107, 79, 0.1), transparent 60%),\n    radial-gradient(700px 380px at 95% 100%, rgba(176, 138, 68, 0.12), transparent 60%),\n    var(--pf-bg, #f7f5ee);\n}\n.pf-setup-card {\n  width: min(560px, 100%);\n  padding: 34px;\n  border: 1px solid var(--pf-border, rgba(35, 48, 36, 0.1));\n  border-radius: 20px;\n  background: var(--pf-surface, #fffdf8);\n  box-shadow: 0 24px 70px rgba(31, 45, 33, 0.12);\n}\n.pf-setup-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--pf-accent, #2f6b4f);\n  font-family: var(--pf-mono, monospace);\n  font-size: 10.5px;\n  letter-spacing: 0.18em;\n  text-transform: uppercase;\n}\n.pf-setup-card h1 {\n  margin: 16px 0 8px;\n  font-family: var(--pf-serif, Georgia, serif);\n  font-size: 28px;\n  font-weight: 500;\n  letter-spacing: -0.02em;\n}\n.pf-setup-card > p {\n  margin: 0 0 18px;\n  color: var(--pf-muted, #687064);\n  font-size: 13px;\n  line-height: 1.7;\n}\n.pf-setup-field {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.pf-setup-field label {\n  color: var(--pf-muted, #687064);\n  font-size: 11.5px;\n}\n.pf-setup-field input {\n  width: 100%;\n  padding: 10px 12px;\n  border: 1px solid var(--pf-border, rgba(35, 48, 36, 0.1));\n  border-radius: 9px;\n  outline: 0;\n  color: var(--pf-ink, #1c241d);\n  background: var(--pf-surface-2, #f5f1e6);\n  font-family: var(--pf-mono, monospace);\n  font-size: 12.5px;\n}\n.pf-setup-field input:focus {\n  border-color: var(--pf-accent, #2f6b4f);\n  box-shadow: 0 0 0 3px var(--pf-accent-wash, rgba(47, 107, 79, 0.08));\n}\n.pf-setup-candidates,\n.pf-candidate-list {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  margin: 14px 0 4px;\n}\n.pf-candidate {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 8px 10px;\n  border: 1px solid var(--pf-border, rgba(35, 48, 36, 0.1));\n  border-radius: 8px;\n  background: var(--pf-surface, #fffdf8);\n  cursor: pointer;\n  text-align: left;\n}\n.pf-candidate span {\n  flex: 1;\n  overflow: hidden;\n  color: var(--pf-muted, #687064);\n  font-family: var(--pf-mono, monospace);\n  font-size: 10.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-candidate em {\n  flex: none;\n  color: var(--pf-accent, #2f6b4f);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-candidate em.is-warn {\n  color: var(--pf-gold, #b08a44);\n}\n.pf-candidate em.is-missing {\n  color: var(--pf-red, #b4553f);\n}\n.pf-candidate.is-active {\n  border-color: color-mix(in srgb, var(--pf-accent, #2f6b4f) 50%, transparent);\n  background: var(--pf-accent-soft, #e4eee5);\n}\n.pf-candidate.is-missing {\n  opacity: 0.65;\n}\n.pf-setup-actions {\n  display: flex;\n  gap: 8px;\n  margin-top: 18px;\n}\n.pf-setup-hint {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  margin-top: 22px;\n  padding-top: 18px;\n  border-top: 1px solid var(--pf-border, rgba(35, 48, 36, 0.1));\n  color: var(--pf-faint, #92998e);\n}\n.pf-setup-hint div {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n.pf-setup-hint strong {\n  color: var(--pf-muted, #687064);\n  font-size: 11.5px;\n  font-weight: 500;\n}\n.pf-setup-hint code {\n  font-family: var(--pf-mono, monospace);\n  font-size: 10.5px;\n}\n.pf-inline-error {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 8px 10px;\n  border: 1px solid rgba(180, 85, 63, 0.28);\n  border-radius: 8px;\n  color: var(--pf-red, #b4553f);\n  background: var(--pf-red-soft, #f8e7e1);\n  font-size: 11.5px;\n}\n.pf-settings-section {\n  padding: 16px 0;\n  border-bottom: 1px solid var(--pf-border);\n}\n.pf-settings-section:first-child {\n  padding-top: 0;\n}\n.pf-settings-section:last-child {\n  border-bottom: 0;\n}\n.pf-settings-section h3 {\n  margin: 0 0 10px;\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  font-weight: 500;\n}\n.pf-settings-section > p {\n  margin: 0 0 8px;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n}\n.pf-settings-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 7px;\n  margin-top: 10px;\n}\n.pf-settings-status {\n  margin-top: 12px;\n  padding: 10px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  background: var(--pf-surface-2);\n}\n.pf-settings-status p {\n  margin: 4px 0 0;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n}\n.pf-status-line {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11.5px;\n  font-weight: 500;\n}\n.pf-status-line.is-ok {\n  color: var(--pf-accent-strong);\n}\n.pf-status-line.is-warn {\n  color: #8b6426;\n}\n.pf-warning-list {\n  margin: 8px 0 0;\n  padding-left: 16px;\n  color: #8b6426;\n  font-size: 10.5px;\n}\n.pf-validation {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  margin-top: 12px;\n}\n.pf-validation-item {\n  padding: 8px 10px;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n  background: var(--pf-surface-2);\n}\n.pf-validation-item strong {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-weight: 600;\n}\n.pf-validation-item.is-ok strong {\n  color: var(--pf-accent-strong);\n}\n.pf-validation-item.is-warn strong {\n  color: #8b6426;\n}\n.pf-validation-item pre {\n  overflow: auto;\n  max-height: 160px;\n  margin: 6px 0 0;\n  color: var(--pf-muted);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  line-height: 1.5;\n  white-space: pre-wrap;\n}\n.pf-dropzone {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 5px;\n  padding: 24px 18px;\n  border: 1.5px dashed var(--pf-border-strong);\n  border-radius: 11px;\n  color: var(--pf-muted);\n  background: var(--pf-surface-2);\n  cursor: pointer;\n  text-align: center;\n  transition: border-color 0.15s ease, background 0.15s ease;\n}\n.pf-dropzone:hover,\n.pf-dropzone.is-dragging {\n  border-color: var(--pf-accent);\n  background: var(--pf-accent-wash);\n}\n.pf-dropzone strong {\n  font-size: 12.5px;\n  font-weight: 500;\n}\n.pf-dropzone span {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-settings-about p {\n  margin: 0 0 6px;\n}\n.pf-concept-detail h2 {\n  margin: 10px 0 8px;\n  font-family: var(--pf-serif);\n  font-size: 24px;\n  font-weight: 500;\n  line-height: 1.25;\n}\n.pf-concept-detail-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.pf-concept-summary {\n  margin: 0 0 10px;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  line-height: 1.7;\n}\n.pf-concept-file {\n  margin-bottom: 14px;\n}\n.pf-concept-section {\n  margin-top: 22px;\n  padding-top: 16px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-concept-section h3 {\n  margin: 0 0 10px;\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  font-weight: 500;\n}\n.pf-concept-inline {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n.pf-concept-appearance-group {\n  margin-bottom: 12px;\n}\n.pf-concept-appearance-paper {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  width: 100%;\n  padding: 4px 0;\n  border: 0;\n  color: var(--pf-accent-strong);\n  background: none;\n  cursor: pointer;\n  text-align: left;\n  font-family: var(--pf-serif);\n  font-size: 13px;\n}\n.pf-concept-appearance {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 10px;\n  width: 100%;\n  padding: 5px 8px 5px 20px;\n  border: 0;\n  border-radius: 6px;\n  background: none;\n  cursor: pointer;\n  text-align: left;\n}\n.pf-concept-appearance:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-concept-appearance span {\n  overflow: hidden;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-concept-appearance em {\n  flex: none;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-concept-source {\n  margin: 0 0 8px;\n  padding: 8px 11px;\n  border-left: 2px solid var(--pf-gold);\n  background: var(--pf-gold-soft);\n  font-size: 11.5px;\n}\n.pf-concept-source p {\n  margin: 0 0 4px;\n  color: var(--pf-muted);\n  line-height: 1.6;\n}\n.pf-concept-source footer {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n}\n\n/* ---------- responsive ---------- */\n@media (max-width: 1080px) {\n  .pf-shell {\n    grid-template-columns: 220px minmax(0, 1fr);\n  }\n  .pf-page {\n    width: calc(100% - 40px);\n  }\n  .pf-hero {\n    grid-template-columns: 1fr;\n  }\n  .pf-hero-visual {\n    display: none;\n  }\n  .pf-overview-grid {\n    grid-template-columns: 1fr;\n  }\n  .pf-stats {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n@media (max-width: 860px) {\n  .pf-shell {\n    grid-template-columns: 66px minmax(0, 1fr);\n  }\n  .pf-rail {\n    align-items: center;\n    margin: 8px;\n    padding: 14px 8px;\n    border-radius: 14px;\n  }\n  .pf-rail-brand {\n    padding: 0;\n  }\n  .pf-rail-brand div,\n  .pf-rail-search span,\n  .pf-rail-search kbd,\n  .pf-rail-label,\n  .pf-rail-hint,\n  .pf-rail-current,\n  .pf-rail-root {\n    display: none;\n  }\n  .pf-rail nav {\n    width: 100%;\n  }\n  .pf-rail-item {\n    grid-template-columns: 1fr;\n    justify-items: center;\n    padding: 10px;\n  }\n  .pf-rail-item.is-active::before {\n    left: -8px;\n  }\n  .pf-rail-foot {\n    justify-content: center;\n  }\n  .pf-forest-layout {\n    grid-template-columns: 1fr;\n  }\n  .pf-outline-panel {\n    max-height: 280px;\n  }\n  .pf-reader-layout {\n    grid-template-columns: 1fr;\n  }\n  .pf-reader-toc {\n    display: none;\n  }\n  .pf-reader-article {\n    padding: 26px 22px 80px;\n  }\n  .pf-graph-layout.has-panel {\n    grid-template-columns: 1fr;\n  }\n  .pf-graph-panel {\n    position: absolute;\n    right: 0;\n    bottom: 0;\n    left: 0;\n    max-height: 46%;\n    border-top: 1px solid var(--pf-border);\n    border-left: 0;\n  }\n  .pf-graph-head {\n    flex-direction: column;\n    align-items: stretch;\n  }\n  .pf-graph-head-actions {\n    justify-content: space-between;\n  }\n  .pf-search-field-sm {\n    max-width: none;\n  }\n}\n@media (max-width: 640px) {\n  .pf-page {\n    width: calc(100% - 24px);\n    padding-top: 20px;\n  }\n  .pf-topbar {\n    padding: 0 12px;\n  }\n  .pf-hero {\n    padding: 24px 20px;\n  }\n  .pf-stats {\n    gap: 8px;\n  }\n  .pf-reader-toolbar {\n    flex-wrap: wrap;\n    padding: 10px 14px;\n  }\n  .pf-reader-controls {\n    flex-wrap: wrap;\n    gap: 6px;\n  }\n  .pf-setup-card {\n    padding: 24px;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .pf-root *,\n  .pf-root *::before,\n  .pf-root *::after {\n    animation-duration: 0.001ms !important;\n    transition-duration: 0.001ms !important;\n  }\n}\n/* ============================================================\n   Additions: rail-current button, dashboard, library, papers,\n   forest workspace / outline / map / node detail.\n   (These classes are rendered by the client but were missing styles.)\n   ============================================================ */\n\n/* ---------- rail current as a button ---------- */\nbutton.pf-rail-current {\n  appearance: none;\n  width: 100%;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n  cursor: pointer;\n  transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;\n}\nbutton.pf-rail-current:hover {\n  border-color: var(--pf-border-strong);\n  background: color-mix(in srgb, var(--pf-paper) 70%, var(--pf-surface));\n  transform: translateY(-1px);\n}\n.pf-rail-current-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  width: 100%;\n}\n.pf-rail-current-head svg {\n  color: var(--pf-faint);\n}\nbutton.pf-rail-current:hover .pf-rail-current-head svg {\n  color: var(--pf-accent);\n}\n.pf-rail-current-link {\n  margin-top: 1px;\n  color: var(--pf-accent);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.04em;\n}\nbutton.pf-rail-current.is-empty {\n  justify-content: flex-start;\n}\n\n/* ---------- dashboard (overview) ---------- */\n.pf-overview {\n  display: flex;\n  flex-direction: column;\n}\n.pf-dash-head {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 22px;\n  flex-wrap: wrap;\n}\n.pf-dash-head-copy {\n  min-width: 0;\n}\n.pf-dash-head-copy h1 {\n  margin: 6px 0 6px;\n  font-family: var(--pf-serif);\n  font-size: clamp(26px, 2.6vw, 34px);\n  font-weight: 500;\n  line-height: 1.15;\n  letter-spacing: -0.02em;\n}\n.pf-dash-head-copy h1 em {\n  color: var(--pf-accent);\n  font-style: normal;\n}\n.pf-dash-head-copy p {\n  max-width: 640px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 13px;\n  line-height: 1.65;\n}\n.pf-dash-root {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 7px;\n  margin-top: 10px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-dash-root em {\n  padding: 1px 7px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  font-style: normal;\n}\n.pf-dash-root-time {\n  color: var(--pf-faint);\n}\n.pf-dash-head-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.pf-dash-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1.55fr) minmax(290px, 0.85fr);\n  gap: 16px;\n  align-items: start;\n  margin-top: 18px;\n}\n.pf-dash-main,\n.pf-dash-aside {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  min-width: 0;\n}\n.pf-dash-panel {\n  padding: 16px 18px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 92%, transparent);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.03);\n}\n.pf-dash-list {\n  display: flex;\n  flex-direction: column;\n}\n.pf-dash-row {\n  appearance: none;\n  display: grid;\n  grid-template-columns: 26px minmax(0, 1fr) auto auto 16px;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  padding: 11px 6px;\n  border: 0;\n  border-top: 1px solid var(--pf-border);\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font: inherit;\n}\n.pf-dash-row:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-dash-row:focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: -2px;\n}\n.pf-dash-row-index {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-dash-row-main {\n  min-width: 0;\n}\n.pf-dash-row-title {\n  display: block;\n  overflow: hidden;\n  color: var(--pf-ink);\n  font-family: var(--pf-serif);\n  font-size: 15px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-dash-row-sub {\n  display: block;\n  overflow: hidden;\n  margin-top: 2px;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-dash-row-metrics {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-dash-row-metrics span {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n}\n.pf-dash-row-updated {\n  color: var(--pf-faint);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-dash-row-arrow {\n  color: var(--pf-faint);\n}\n.pf-dash-row:hover .pf-dash-row-arrow {\n  color: var(--pf-accent);\n}\n.pf-dash-more {\n  appearance: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  width: 100%;\n  margin-top: 8px;\n  padding: 8px;\n  border: 1px dashed var(--pf-border);\n  border-radius: 9px;\n  color: var(--pf-muted);\n  background: transparent;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.pf-dash-more:hover {\n  border-color: var(--pf-accent);\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n.pf-dash-recent {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.pf-dash-recent-item {\n  appearance: none;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 3px;\n  width: 100%;\n  padding: 8px 7px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n}\n.pf-dash-recent-item:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-dash-recent-title {\n  max-width: 100%;\n  overflow: hidden;\n  font-size: 12.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-dash-recent-meta {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-dash-empty {\n  margin: 0;\n  padding: 14px 8px;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n  text-align: center;\n}\n.pf-dash-current {\n  display: flex;\n  flex-direction: column;\n}\n.pf-dash-current-empty {\n  padding: 16px;\n  border: 1px dashed var(--pf-border);\n  border-radius: 10px;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n  text-align: center;\n}\n.pf-panel-empty {\n  margin: 0;\n  padding: 12px 4px;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n}\n.pf-panel-actions {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.pf-mini-paper {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  padding: 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: 12px;\n  background: color-mix(in srgb, var(--pf-paper) 45%, var(--pf-surface));\n}\n.pf-mini-paper-status {\n  color: var(--pf-accent);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n}\n.pf-mini-paper-title {\n  font-family: var(--pf-serif);\n  font-size: 15px;\n  line-height: 1.4;\n}\n.pf-mini-paper-meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-mini-paper-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-top: 4px;\n}\n\n/* ---------- library page ---------- */\n.pf-page.pf-library-page {\n  width: min(1260px, calc(100% - 80px));\n}\n.pf-lib-head {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 20px;\n  flex-wrap: wrap;\n}\n.pf-lib-head-copy {\n  min-width: 0;\n}\n.pf-lib-head-copy h1 {\n  margin: 5px 0 6px;\n  font-family: var(--pf-serif);\n  font-size: clamp(26px, 2.4vw, 32px);\n  font-weight: 500;\n  line-height: 1.15;\n  letter-spacing: -0.02em;\n}\n.pf-lib-head-copy p {\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-lib-root {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-top: 8px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-lib-root em {\n  padding: 1px 7px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  font-style: normal;\n}\n.pf-lib-head-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-wrap: wrap;\n}\n.pf-lib-toolbar {\n  position: sticky;\n  top: 10px;\n  z-index: 6;\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  flex-wrap: wrap;\n  margin: 20px 0 18px;\n  padding: 11px 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: color-mix(in srgb, var(--pf-surface) 94%, transparent);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.04), 0 10px 24px -18px rgba(31, 45, 33, 0.28);\n  backdrop-filter: blur(10px);\n}\n.pf-lib-search {\n  flex: 1 1 240px;\n  max-width: 340px;\n}\n.pf-lib-search .pf-search-field-sm {\n  max-width: none;\n}\n.pf-lib-filters {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  flex-wrap: wrap;\n  padding: 3px;\n  border: 1px solid var(--pf-input-border, #d7d0bc);\n  border-radius: 999px;\n  background: var(--pf-input-bg, #e9e2ce);\n}\n.pf-lib-toolbar .pf-filter-chip {\n  gap: 5px;\n  padding: 5px 11px;\n  border: 0;\n  background: transparent;\n}\n.pf-lib-toolbar .pf-filter-chip:hover {\n  background: color-mix(in srgb, var(--pf-surface) 70%, transparent);\n}\n.pf-lib-toolbar .pf-filter-chip.is-active {\n  color: #fffdf8;\n  background: var(--pf-accent-strong);\n}\n.pf-lib-toolbar .pf-filter-chip.is-active em {\n  color: rgba(255, 253, 248, 0.66);\n}\n.pf-lib-toolbar .pf-filter-chip em {\n  margin-left: 1px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-sort {\n  position: relative;\n  margin-left: auto;\n}\n.pf-sort-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 33px;\n  padding: 0 11px 0 13px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  color: var(--pf-muted);\n  background: var(--pf-surface);\n  font-family: var(--pf-sans);\n  font-size: 12.5px;\n  cursor: pointer;\n  transition: border-color 0.15s ease, background 0.15s ease;\n}\n.pf-sort-btn:hover,\n.pf-sort.is-open .pf-sort-btn {\n  border-color: var(--pf-border-strong);\n  background: #fffdf8;\n}\n.pf-sort-label {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n}\n.pf-sort-btn strong {\n  color: var(--pf-ink);\n  font-weight: 500;\n}\n.pf-sort-caret {\n  color: var(--pf-faint);\n  transition: transform 0.15s ease;\n}\n.pf-sort.is-open .pf-sort-caret {\n  transform: rotate(180deg);\n}\n.pf-sort-menu {\n  position: absolute;\n  top: calc(100% + 7px);\n  right: 0;\n  z-index: 30;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  width: 168px;\n  padding: 6px;\n  border: 1px solid var(--pf-border);\n  border-radius: 12px;\n  background: #fffdf8;\n  box-shadow: 0 18px 34px -14px rgba(31, 45, 33, 0.32), 0 2px 6px rgba(31, 45, 33, 0.06);\n  animation: pf-rise 0.14s ease both;\n}\n.pf-sort-option {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 7px 10px;\n  border: 0;\n  border-radius: 7px;\n  color: var(--pf-ink-soft);\n  background: transparent;\n  font-family: var(--pf-sans);\n  font-size: 12.5px;\n  text-align: left;\n  cursor: pointer;\n}\n.pf-sort-option:hover {\n  background: var(--pf-surface-2);\n}\n.pf-sort-option.is-active {\n  color: var(--pf-accent-strong);\n  font-weight: 600;\n}\n.pf-filter-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  color: var(--pf-muted);\n  background: var(--pf-surface);\n  font-size: 12.5px;\n  cursor: pointer;\n  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;\n}\n.pf-filter-chip em {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-filter-chip:hover {\n  border-color: var(--pf-border-strong);\n  color: var(--pf-ink);\n}\n.pf-filter-chip.is-active {\n  border-color: color-mix(in srgb, var(--pf-accent) 45%, var(--pf-border));\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n  font-weight: 600;\n}\n.pf-filter-chip.is-active em {\n  color: var(--pf-accent-strong);\n}\n.pf-select {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n}\n.pf-select select {\n  appearance: none;\n  padding: 6px 28px 6px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  outline: 0;\n  color: var(--pf-ink);\n  background: var(--pf-surface);\n  font-family: var(--pf-sans);\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.pf-select select:focus-visible {\n  border-color: var(--pf-accent);\n  box-shadow: 0 0 0 3px var(--pf-accent-wash);\n}\n.pf-select-caret {\n  position: absolute;\n  right: 9px;\n  color: var(--pf-faint);\n  pointer-events: none;\n}\n.pf-lib-count {\n  margin-left: auto;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-lib-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 56px 24px;\n  border: 1px dashed var(--pf-border);\n  border-radius: var(--pf-radius);\n  color: var(--pf-faint);\n  text-align: center;\n}\n.pf-lib-empty strong {\n  color: var(--pf-ink);\n  font-family: var(--pf-serif);\n  font-size: 17px;\n  font-weight: 500;\n}\n.pf-lib-empty p {\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-lib-empty button {\n  margin-top: 4px;\n}\n\n/* library ·card view */\n.pf-lib-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));\n  gap: 14px;\n}\n.pf-lib-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 16px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: var(--pf-surface);\n  cursor: pointer;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n  transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;\n}\n.pf-lib-card:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 38%, var(--pf-border));\n  box-shadow: var(--pf-shadow);\n  transform: translateY(-2px);\n}\n.pf-lib-card:focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: 2px;\n}\n.pf-lib-card.is-survey {\n  background: linear-gradient(160deg, color-mix(in srgb, var(--pf-gold-soft) 42%, var(--pf-surface)), var(--pf-surface) 62%);\n}\n.pf-lib-card-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding-right: 30px;\n}\n.pf-lib-card-status {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  overflow: hidden;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.03em;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-lib-card-status::before {\n  content: \"\";\n  flex: none;\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--pf-accent);\n  opacity: 0.7;\n}\n.pf-lib-card.is-survey .pf-lib-card-status::before {\n  background: var(--pf-gold);\n}\n.pf-lib-card-title {\n  display: -webkit-box;\n  overflow: hidden;\n  margin: 2px 0 0;\n  font-family: var(--pf-serif);\n  font-size: 16px;\n  font-weight: 500;\n  line-height: 1.42;\n  letter-spacing: -0.01em;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n}\n.pf-lib-card-summary {\n  display: -webkit-box;\n  overflow: hidden;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  line-height: 1.6;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n}\n.pf-lib-card-authors {\n  overflow: hidden;\n  margin: 0;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-lib-card-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-top: auto;\n  padding-top: 10px;\n  border-top: 1px dashed var(--pf-border);\n}\n.pf-lib-card-open {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  color: var(--pf-accent);\n  font-size: 11.5px;\n  font-weight: 500;\n}\n.pf-lib-card:hover .pf-lib-card-open {\n  color: var(--pf-accent-strong);\n}\n.pf-lib-card .pf-lib-card-reader {\n  position: absolute;\n  top: 10px;\n  right: 10px;\n  background: var(--pf-surface);\n}\n.pf-lib-card .pf-lib-card-top {\n  padding-right: 30px;\n}\n.pf-lib-metrics {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-metric {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n/* library ·list view */\n.pf-lib-table-wrap {\n  overflow: hidden;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: var(--pf-surface);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.03);\n}\n.pf-lib-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 12.5px;\n}\n.pf-lib-table th {\n  padding: 9px 14px;\n  border-bottom: 1px solid var(--pf-border);\n  color: var(--pf-faint);\n  background: color-mix(in srgb, var(--pf-surface) 70%, transparent);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-weight: 600;\n  letter-spacing: 0.1em;\n  text-align: left;\n  text-transform: uppercase;\n}\n.pf-lib-table td {\n  padding: 11px 14px;\n  border-bottom: 1px solid var(--pf-border);\n  vertical-align: middle;\n}\n.pf-lib-row {\n  cursor: pointer;\n  transition: background 0.12s ease;\n}\n.pf-lib-row:last-child td {\n  border-bottom: 0;\n}\n.pf-lib-row:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-lib-row:focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: -2px;\n}\n.pf-lib-table .pf-lib-cell-kind {\n  width: 74px;\n}\n.pf-lib-table .pf-lib-cell-year {\n  width: 58px;\n  color: var(--pf-muted);\n  font-family: var(--pf-mono);\n  font-size: 11.5px;\n}\n.pf-lib-table .pf-lib-cell-metrics {\n  width: 128px;\n}\n.pf-lib-table .pf-lib-cell-updated {\n  width: 88px;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-lib-table .pf-lib-cell-actions {\n  width: 78px;\n  text-align: right;\n  white-space: nowrap;\n}\n.pf-lib-table .pf-lib-cell-actions .pf-icon-btn {\n  display: inline-grid;\n  vertical-align: middle;\n}\n.pf-lib-row-title {\n  display: block;\n  overflow: hidden;\n  color: var(--pf-ink);\n  font-family: var(--pf-serif);\n  font-size: 15px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-lib-row-sub {\n  display: block;\n  max-width: 560px;\n  overflow: hidden;\n  margin-top: 2px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-lib-row-arrow {\n  margin-left: 4px;\n  color: var(--pf-faint);\n  vertical-align: middle;\n}\n.pf-lib-row:hover .pf-lib-row-arrow {\n  color: var(--pf-accent);\n}\n\n/* library ·board view */\n.pf-board {\n  display: grid;\n  grid-auto-flow: column;\n  grid-auto-columns: minmax(252px, 1fr);\n  gap: 14px;\n  align-items: start;\n  overflow-x: auto;\n  padding-bottom: 10px;\n}\n.pf-board-col {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  min-height: 220px;\n  padding: 12px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: color-mix(in srgb, var(--pf-surface) 68%, transparent);\n}\n.pf-board-col.is-survey {\n  background: color-mix(in srgb, var(--pf-gold-soft) 32%, var(--pf-surface));\n}\n.pf-board-col-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 2px 4px 4px;\n}\n.pf-board-col-title {\n  font-family: var(--pf-serif);\n  font-size: 15px;\n  font-weight: 500;\n}\n.pf-board-col-count {\n  display: inline-grid;\n  place-items: center;\n  min-width: 22px;\n  height: 20px;\n  padding: 0 6px;\n  border-radius: 999px;\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-board-col.is-survey .pf-board-col-count {\n  color: #7d5a22;\n  background: var(--pf-gold-soft);\n}\n.pf-board-col-body {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.pf-board-card {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  padding: 11px 12px;\n  border: 1px solid var(--pf-border);\n  border-radius: 11px;\n  background: var(--pf-surface);\n  cursor: pointer;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n  transition: border-color 0.14s ease, box-shadow 0.14s ease, transform 0.14s ease;\n}\n.pf-board-card:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 40%, var(--pf-border));\n  box-shadow: 0 4px 14px rgba(31, 45, 33, 0.08);\n  transform: translateY(-1px);\n}\n.pf-board-card:focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: 2px;\n}\n.pf-board-card-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n}\n.pf-board-card-status {\n  color: var(--pf-accent);\n}\n.pf-board-card-time {\n  white-space: nowrap;\n}\n.pf-board-card-title {\n  display: -webkit-box;\n  overflow: hidden;\n  margin: 0;\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  font-weight: 500;\n  line-height: 1.42;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n}\n.pf-board-card-meta {\n  overflow: hidden;\n  margin: 0;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-board-card-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-top: 2px;\n}\n.pf-board-card-foot .pf-lib-metrics {\n  font-size: 10.5px;\n}\n.pf-board-empty {\n  margin: 0;\n  padding: 14px;\n  border: 1px dashed var(--pf-border);\n  border-radius: 9px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n  text-align: center;\n}\n\n/* ---------- papers / current records ---------- */\n.pf-papers-page {\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n}\n.pf-papers-head {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 20px;\n  flex-wrap: wrap;\n}\n.pf-papers-head h1 {\n  margin: 5px 0 6px;\n  font-family: var(--pf-serif);\n  font-size: clamp(26px, 2.4vw, 32px);\n  font-weight: 500;\n  line-height: 1.15;\n  letter-spacing: -0.02em;\n}\n.pf-papers-head p {\n  max-width: 600px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  line-height: 1.6;\n}\n.pf-papers-head-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.pf-current-card {\n  position: relative;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 210px;\n  gap: 22px;\n  overflow: hidden;\n  padding: 24px 26px;\n  border: 1px solid var(--pf-border);\n  border-radius: 20px;\n  background: linear-gradient(\n    130deg,\n    color-mix(in srgb, var(--pf-accent-soft) 55%, var(--pf-surface)),\n    var(--pf-surface) 62%\n  );\n  box-shadow: var(--pf-shadow);\n}\n.pf-current-card::after {\n  content: \"\";\n  position: absolute;\n  top: -46px;\n  right: -46px;\n  width: 190px;\n  height: 190px;\n  border: 1px dashed rgba(47, 107, 79, 0.18);\n  border-radius: 50%;\n  pointer-events: none;\n}\n.pf-current-main {\n  position: relative;\n  z-index: 1;\n  min-width: 0;\n}\n.pf-current-kicker {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--pf-muted);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.08em;\n}\n.pf-live-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: #4e9468;\n  box-shadow: 0 0 0 3px rgba(78, 148, 104, 0.16);\n}\n.pf-current-title {\n  margin: 10px 0 8px;\n  font-family: var(--pf-serif);\n  font-size: clamp(21px, 2.2vw, 27px);\n  font-weight: 500;\n  line-height: 1.26;\n  letter-spacing: -0.015em;\n}\n.pf-current-summary {\n  display: -webkit-box;\n  overflow: hidden;\n  max-width: 780px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 13px;\n  line-height: 1.68;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n}\n.pf-current-meta {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n  margin-top: 12px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-current-meta span {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.pf-current-actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-top: 16px;\n}\n.pf-current-side {\n  position: relative;\n  z-index: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 5px;\n  padding-left: 20px;\n  border-left: 1px dashed var(--pf-border);\n  color: var(--pf-muted);\n  font-size: 11.5px;\n}\n.pf-current-side-mark {\n  display: grid;\n  place-items: center;\n  width: 54px;\n  height: 54px;\n  margin-bottom: 6px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  color: var(--pf-accent-strong);\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow);\n}\n.pf-current-side strong {\n  color: var(--pf-ink);\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  font-weight: 500;\n}\n.pf-current-side-updated {\n  margin-top: 4px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-papers-hint {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  padding: 20px;\n  border: 1px dashed var(--pf-border-strong);\n  border-radius: 14px;\n  color: var(--pf-muted);\n}\n.pf-papers-hint strong {\n  color: var(--pf-ink);\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  font-weight: 500;\n}\n.pf-papers-hint p {\n  margin: 3px 0 0;\n  font-size: 12.5px;\n}\n.pf-papers-hint > button {\n  margin-left: auto;\n}\n.pf-recent-section {\n  display: flex;\n  flex-direction: column;\n}\n.pf-recent-list {\n  overflow: hidden;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: var(--pf-surface);\n}\n.pf-recent-row {\n  display: grid;\n  grid-template-columns: 34px minmax(0, 1fr) auto auto;\n  gap: 12px;\n  align-items: center;\n  padding: 10px 14px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-recent-row:first-child {\n  border-top: 0;\n}\n.pf-recent-row:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-recent-index {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-recent-main {\n  appearance: none;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n  padding: 0;\n  border: 0;\n  background: none;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font: inherit;\n}\n.pf-recent-main:focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: 2px;\n  border-radius: 4px;\n}\n.pf-recent-title {\n  overflow: hidden;\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-recent-meta {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-recent-time {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n.pf-recent-actions {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n}\n.pf-recent-arrow {\n  color: var(--pf-faint);\n}\n.pf-recent-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 30px;\n  border: 1px dashed var(--pf-border);\n  border-radius: 14px;\n  color: var(--pf-faint);\n}\n.pf-recent-empty p {\n  margin: 0;\n  font-size: 12.5px;\n}\n.pf-papers-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 12px;\n  padding-top: 2px;\n  font-size: 10.5px;\n}\n.pf-inline-actions {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n/* ---------- forest page ---------- */\n.pf-paper-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 22px;\n  flex-wrap: wrap;\n  flex: none;\n  padding: 20px 22px;\n  border: 1px solid var(--pf-border);\n  border-radius: 18px;\n  background: color-mix(in srgb, var(--pf-surface) 94%, transparent);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.04);\n}\n.pf-paper-back {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  margin: 0 0 10px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--pf-muted);\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.pf-paper-back:hover {\n  color: var(--pf-accent-strong);\n}\n.pf-paper-head-main {\n  flex: 1 1 460px;\n  min-width: 0;\n}\n.pf-paper-kicker {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 9px;\n  color: var(--pf-muted);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.05em;\n}\n.pf-status-text {\n  padding: 1px 7px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  font-size: 10.5px;\n}\n.pf-paper-head h1 {\n  margin: 8px 0;\n  font-family: var(--pf-serif);\n  font-size: clamp(22px, 2.3vw, 28px);\n  font-weight: 500;\n  line-height: 1.26;\n  letter-spacing: -0.015em;\n}\n.pf-paper-summary {\n  display: -webkit-box;\n  overflow: hidden;\n  max-width: 840px;\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  line-height: 1.65;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n}\n.pf-paper-meta-row {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n  margin-top: 10px;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-paper-meta-row span {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.pf-paper-head-side {\n  display: flex;\n  flex: none;\n  flex-direction: column;\n  align-items: flex-end;\n  gap: 10px;\n  max-width: 460px;\n}\n.pf-paper-actions {\n  position: relative;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 8px;\n}\n\n/* paper switcher */\n.pf-paper-switch {\n  position: relative;\n}\n.pf-paper-switch-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 34px;\n  padding: 0 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  color: var(--pf-muted);\n  background: var(--pf-surface);\n  font-size: 12.5px;\n  cursor: pointer;\n  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;\n}\n.pf-paper-switch-btn:hover,\n.pf-paper-switch-btn.is-open {\n  border-color: color-mix(in srgb, var(--pf-accent) 45%, var(--pf-border));\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n.pf-paper-switch-caret {\n  transition: transform 0.15s ease;\n}\n.pf-paper-switch-btn.is-open .pf-paper-switch-caret {\n  transform: rotate(180deg);\n}\n.pf-paper-switch-menu {\n  position: absolute;\n  top: calc(100% + 8px);\n  right: 0;\n  z-index: 60;\n  width: 400px;\n  max-width: min(400px, calc(100vw - 48px));\n  padding: 10px;\n  border: 1px solid var(--pf-border);\n  border-radius: 14px;\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow-lift);\n}\n.pf-paper-switch-search {\n  margin-bottom: 8px;\n}\n.pf-paper-switch-search .pf-search-field-sm {\n  max-width: none;\n}\n.pf-paper-switch-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  max-height: 340px;\n  overflow: auto;\n}\n.pf-paper-switch-item {\n  appearance: none;\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 9px;\n  padding: 8px 9px;\n  border: 0;\n  border-radius: 9px;\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font: inherit;\n}\n.pf-paper-switch-item:hover {\n  background: var(--pf-accent-wash);\n}\n.pf-paper-switch-item.is-active {\n  background: var(--pf-accent-soft);\n}\n.pf-paper-switch-item-text {\n  min-width: 0;\n}\n.pf-paper-switch-item-text strong {\n  display: block;\n  overflow: hidden;\n  font-family: var(--pf-serif);\n  font-size: 13px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-paper-switch-item-text em {\n  display: block;\n  margin-top: 2px;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-paper-switch-check {\n  color: var(--pf-accent-strong);\n}\n.pf-paper-switch-empty {\n  margin: 0;\n  padding: 16px;\n  color: var(--pf-faint);\n  font-size: 12.5px;\n  text-align: center;\n}\n\n/* forest workspace */\n.pf-forest-workspace {\n  display: grid;\n  grid-template-columns: minmax(300px, 370px) minmax(0, 1fr);\n  gap: 14px;\n  flex: 1;\n  height: auto;\n  min-height: 0;\n}\n.pf-tree-panel {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 0;\n  overflow: hidden;\n  padding: 14px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 88%, transparent);\n}\n.pf-tree-panel-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n  flex: none;\n}\n.pf-tree-panel-title {\n  min-width: 0;\n}\n.pf-tree-panel-title h2 {\n  overflow: hidden;\n  margin: 3px 0 1px;\n  font-family: var(--pf-serif);\n  font-size: 17px;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-tree-panel-title .pf-muted {\n  font-size: 10.5px;\n}\n.pf-tree-tabs {\n  display: flex;\n  gap: 6px;\n  flex: none;\n  overflow-x: auto;\n  padding-bottom: 2px;\n}\n.pf-tree-tab {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  padding: 5px 10px;\n  border: 1px solid var(--pf-border);\n  border-radius: 8px;\n  color: var(--pf-muted);\n  background: var(--pf-surface);\n  font-size: 11.5px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.pf-tree-tab span {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-tree-tab:hover {\n  border-color: var(--pf-border-strong);\n}\n.pf-tree-tab.is-active {\n  border-color: color-mix(in srgb, var(--pf-accent) 45%, var(--pf-border));\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-tree-filter {\n  flex: none;\n}\n.pf-tree-filter .pf-search-field-sm {\n  max-width: none;\n}\n.pf-tree-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 4px 2px 6px;\n}\n.pf-tree-body.is-map {\n  overflow: hidden;\n  padding: 0;\n  border: 1px solid var(--pf-border);\n  border-radius: 10px;\n}\n.pf-outline {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.pf-outline-row {\n  align-items: flex-start;\n}\n.pf-outline-row.is-match {\n  box-shadow: inset 2px 0 0 var(--pf-gold);\n}\n.pf-outline-children {\n  margin-left: 9px;\n  padding-left: 12px;\n  border-left: 1px solid var(--pf-border);\n}\n.pf-outline-dot {\n  flex: none;\n  width: 5px;\n  height: 5px;\n  margin-top: 7px;\n  border-radius: 50%;\n  background: var(--pf-border-strong);\n}\n.pf-outline-dot.is-concept {\n  background: var(--pf-gold);\n}\n.pf-outline-title {\n  display: block;\n  overflow: hidden;\n  color: inherit;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.pf-outline-tag {\n  display: inline-block;\n  margin-top: 2px;\n  padding: 0 5px;\n  border: 1px solid var(--pf-border);\n  border-radius: 999px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n}\n.pf-outline-count {\n  flex: none;\n  margin-left: auto;\n  padding-left: 4px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n}\n.pf-tree-summary {\n  height: 100%;\n  overflow: auto;\n  padding: 26px 30px;\n  border: 1px solid var(--pf-border);\n  border-radius: var(--pf-radius);\n  background: color-mix(in srgb, var(--pf-surface) 92%, transparent);\n}\n.pf-tree-summary-head h2 {\n  margin: 4px 0 5px;\n  font-family: var(--pf-serif);\n  font-size: 24px;\n  font-weight: 500;\n  line-height: 1.25;\n}\n.pf-tree-summary-head p {\n  margin: 0;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n.pf-tree-root-summary {\n  margin: 16px 0;\n  padding: 12px 16px;\n  border-left: 3px solid var(--pf-accent);\n  border-radius: 0 10px 10px 0;\n  color: var(--pf-muted);\n  background: var(--pf-accent-wash);\n  font-size: 12.5px;\n  line-height: 1.7;\n}\n.pf-tree-top-level {\n  display: flex;\n  flex-direction: column;\n  margin-top: 8px;\n}\n.pf-tree-top-item {\n  display: grid;\n  grid-template-columns: 32px minmax(0, 1fr);\n  gap: 10px;\n  padding: 9px 4px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-tree-top-item strong {\n  display: block;\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  font-weight: 500;\n}\n.pf-tree-top-item p {\n  margin: 2px 0 0;\n  color: var(--pf-faint);\n  font-size: 11.5px;\n}\n.pf-tree-top-index {\n  padding-top: 3px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-tree-summary-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-top: 18px;\n}\n.pf-node-panel {\n  display: flex;\n  min-height: 0;\n  overflow: hidden;\n}\n.pf-node-panel > * {\n  flex: 1;\n  min-width: 0;\n}\n.pf-node-detail {\n  height: 100%;\n  overflow: auto;\n  padding: 22px 26px;\n}\n.pf-node-detail-top {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n.pf-node-address {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-node-address span + span::before {\n  content: \"›\";\n  margin-right: 4px;\n  color: var(--pf-border-strong);\n}\n.pf-node-badges {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  font-size: 11.5px;\n}\n.pf-node-title {\n  margin: 12px 0 8px;\n  font-family: var(--pf-serif);\n  font-size: 24px;\n  font-weight: 500;\n  line-height: 1.3;\n  letter-spacing: -0.01em;\n}\n.pf-node-summary {\n  margin: 0 0 14px;\n  color: var(--pf-muted);\n  font-size: 13px;\n  line-height: 1.7;\n}\n.pf-detail-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));\n  gap: 10px;\n  margin: 0 0 18px;\n}\n.pf-detail-grid > div {\n  padding: 9px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  background: color-mix(in srgb, var(--pf-surface) 60%, transparent);\n}\n.pf-detail-grid dt {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n}\n.pf-detail-grid dd {\n  margin: 4px 0 0;\n  color: var(--pf-ink);\n  font-size: 12.5px;\n  line-height: 1.55;\n}\n.pf-node-content {\n  color: var(--pf-ink);\n  font-size: 13px;\n  line-height: 1.75;\n}\n.pf-node-children,\n.pf-node-related {\n  margin-top: 20px;\n  padding-top: 16px;\n  border-top: 1px solid var(--pf-border);\n}\n.pf-node-children h3,\n.pf-node-related h3 {\n  margin: 0 0 10px;\n  font-family: var(--pf-serif);\n  font-size: 15.5px;\n  font-weight: 500;\n}\n.pf-node-child-list {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));\n  gap: 8px;\n}\n.pf-node-child {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 9px 11px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  color: inherit;\n  background: var(--pf-surface);\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n}\n.pf-node-child:hover {\n  border-color: color-mix(in srgb, var(--pf-accent) 40%, var(--pf-border));\n  background: var(--pf-accent-wash);\n}\n.pf-node-child-title {\n  font-size: 12.5px;\n  font-weight: 500;\n}\n.pf-node-child-tag {\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n}\n.pf-node-actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-top: 22px;\n  padding-top: 14px;\n  border-top: 1px dashed var(--pf-border);\n}\n.pf-node-file {\n  margin-left: auto;\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  word-break: break-all;\n}\n.pf-detail-loading {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  height: 100%;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n}\n\n/* structure map */\n.pf-tree-map {\n  position: relative;\n  width: 100%;\n  height: 100%;\n  min-height: 340px;\n  overflow: hidden;\n  cursor: grab;\n  background-color: #fbf8ef;\n  background-image: radial-gradient(rgba(47, 107, 79, 0.13) 0.7px, transparent 0.7px);\n  background-size: 20px 20px;\n}\n.pf-tree-map:active {\n  cursor: grabbing;\n}\n.pf-map-edge {\n  fill: none;\n  stroke: rgba(47, 107, 79, 0.28);\n  stroke-width: 1.4;\n}\n.pf-map-node {\n  cursor: pointer;\n}\n.pf-map-node-box {\n  fill: #fffdf8;\n  stroke: rgba(35, 48, 36, 0.16);\n  stroke-width: 1;\n  transition: fill 0.12s ease, stroke 0.12s ease;\n}\n.pf-map-node:hover .pf-map-node-box {\n  stroke: var(--pf-accent);\n}\n.pf-map-node.is-active .pf-map-node-box {\n  fill: var(--pf-accent-soft);\n  stroke: var(--pf-accent);\n}\n.pf-map-node-dot {\n  fill: var(--pf-accent);\n}\n.pf-map-node.is-concept .pf-map-node-dot {\n  fill: var(--pf-gold);\n}\n.pf-map-node-title {\n  fill: var(--pf-ink);\n  font-family: var(--pf-sans);\n  font-size: 11.5px;\n  font-weight: 600;\n  pointer-events: none;\n}\n.pf-map-node-sub {\n  fill: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10px;\n  pointer-events: none;\n}\n.pf-map-controls {\n  position: absolute;\n  right: 10px;\n  bottom: 10px;\n  display: flex;\n  gap: 2px;\n  padding: 3px;\n  border: 1px solid var(--pf-border);\n  border-radius: 9px;\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow);\n}\n.pf-map-hint {\n  position: absolute;\n  left: 10px;\n  bottom: 12px;\n  padding: 3px 8px;\n  border-radius: 999px;\n  color: var(--pf-faint);\n  background: color-mix(in srgb, var(--pf-surface) 80%, transparent);\n  font-size: 10.5px;\n  pointer-events: none;\n}\n\n/* btn label */\n.pf-btn-label {\n  display: inline-block;\n}\n\n/* ---------- responsive ---------- */\n@media (max-width: 1180px) {\n  .pf-dash-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .pf-forest-workspace {\n    grid-template-columns: minmax(280px, 320px) minmax(0, 1fr);\n  }\n  .pf-paper-head-side {\n    align-items: flex-start;\n    max-width: 100%;\n  }\n  .pf-paper-actions,\n  .pf-concept-inline {\n    justify-content: flex-start;\n  }\n}\n@media (max-width: 980px) {\n  .pf-page.pf-forest-page {\n    height: auto;\n    padding-bottom: 56px;\n  }\n  .pf-forest-workspace {\n    grid-template-columns: minmax(0, 1fr);\n    flex: none;\n    height: auto;\n  }\n  .pf-tree-panel {\n    max-height: 520px;\n  }\n  .pf-node-detail,\n  .pf-tree-summary {\n    height: auto;\n    max-height: none;\n  }\n  .pf-node-panel {\n    min-height: 420px;\n  }\n  .pf-page.pf-library-page {\n    width: calc(100% - 40px);\n  }\n  .pf-paper-switch-menu {\n    right: auto;\n    left: 0;\n  }\n  .pf-lib-table .pf-lib-cell-year,\n  .pf-lib-table .pf-lib-cell-updated {\n    display: none;\n  }\n}\n@media (max-width: 760px) {\n  .pf-lib-head,\n  .pf-papers-head,\n  .pf-dash-head {\n    align-items: flex-start;\n  }\n  .pf-lib-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .pf-current-card {\n    grid-template-columns: minmax(0, 1fr);\n    padding: 20px;\n  }\n  .pf-current-side {\n    align-items: center;\n    flex-direction: row;\n    gap: 10px;\n    padding-left: 0;\n    padding-top: 14px;\n    border-top: 1px dashed var(--pf-border);\n    border-left: 0;\n  }\n  .pf-current-side-mark {\n    width: 40px;\n    height: 40px;\n    margin-bottom: 0;\n  }\n  .pf-current-side-updated {\n    margin-top: 0;\n  }\n  .pf-recent-row {\n    grid-template-columns: 28px minmax(0, 1fr) auto;\n  }\n  .pf-recent-time {\n    display: none;\n  }\n  .pf-paper-head {\n    padding: 16px;\n  }\n  .pf-paper-head-side {\n    width: 100%;\n  }\n  .pf-paper-actions {\n    justify-content: flex-start;\n  }\n  .pf-paper-switch-menu {\n    width: min(360px, calc(100vw - 40px));\n  }\n  .pf-lib-toolbar {\n    position: static;\n  }\n  .pf-lib-count {\n    margin-left: 0;\n  }\n  .pf-dash-row {\n    grid-template-columns: 22px minmax(0, 1fr) auto 14px;\n  }\n  .pf-dash-row-metrics {\n    display: none;\n  }\n}\n@media (max-width: 560px) {\n  .pf-page.pf-library-page {\n    width: calc(100% - 24px);\n  }\n  .pf-lib-table .pf-lib-cell-metrics {\n    display: none;\n  }\n  .pf-dash-head-actions .pf-btn,\n  .pf-lib-head-actions .pf-btn {\n    flex: 1;\n  }\n  .pf-lib-card .pf-lib-card-reader {\n    display: none;\n  }\n}\n\n/* leftover structural classes */\n.pf-outline-node {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n.pf-lib-cell-main {\n  min-width: 0;\n}\n.pf-paper-identity {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px;\n  color: var(--pf-muted);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.03em;\n}\n\n/* review pass 2: contrast, tables, focus, theme tokens */\n.pf-status-text.is-warn {\n  border-color: #e3c3ae;\n  background: #fbeee6;\n  color: #a4542c;\n}\n.pf-lib-table-wrap {\n  overflow-x: auto;\n}\n.pf-lib-table {\n  table-layout: fixed;\n}\n.pf-lib-cell-main {\n  max-width: 0;\n}\n.pf-markdown .pf-table-wrap {\n  overflow-x: auto;\n  margin: 1em 0;\n}\n.pf-markdown .pf-table-wrap table {\n  margin: 0;\n}\n.pf-dash-row:first-child {\n  border-top: 0;\n}\n.pf-btn.is-loading {\n  opacity: 0.7;\n  cursor: progress;\n}\n.pf-modal.is-bare .pf-modal-body {\n  overflow: hidden;\n}\n.pf-root :is(button, a, [tabindex]):focus-visible {\n  outline: 2px solid var(--pf-accent);\n  outline-offset: 2px;\n}\n.pf-tree-map {\n  min-height: 220px;\n  background-color: var(--pf-paper);\n  background-image: radial-gradient(color-mix(in srgb, var(--pf-accent) 14%, transparent) 0.7px, transparent 0.7px);\n}\n.pf-map-node-box {\n  fill: var(--pf-surface);\n  stroke: var(--pf-border-strong);\n}\n.pf-map-edge {\n  stroke: color-mix(in srgb, var(--pf-border-strong) 70%, transparent);\n}\n.pf-node-kind.is-research,\n.pf-kind-research {\n  border-color: var(--pf-accent-soft);\n  background: var(--pf-accent-soft);\n  color: var(--pf-accent-strong);\n}\n.pf-stat-moss {\n  background: color-mix(in srgb, var(--pf-accent-soft) 62%, var(--pf-surface));\n}\n.pf-stat-sand {\n  background: color-mix(in srgb, var(--pf-gold-soft) 55%, var(--pf-surface));\n}\n.pf-stat-amber {\n  background: color-mix(in srgb, var(--pf-gold-soft) 40%, var(--pf-surface));\n}\n\n/* review pass 3：搜索论文结果配色、Rail 当前项、弹层遮罩 */\n.pf-search-result-icon.is-paper {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-rail-item[aria-current=\"page\"] {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-soft);\n}\n.pf-overlay {\n  background: color-mix(in srgb, #0d1510 46%, transparent);\n}\n\n/* review pass 4：图形节点键盘焦点 */\n.pf-graph-node:focus-visible {\n  outline: none;\n}\n.pf-graph-node:focus-visible circle,\n.pf-graph-node:focus-visible rect {\n  stroke: var(--pf-accent);\n  stroke-width: 2.5;\n}\n\n/* ========== F1 森林页（原网站树视图移植） ========== */\n.pf-fshell {\n  height: 100%;\n  min-height: 0;\n  display: flex;\n  padding: 14px 22px 16px;\n  box-sizing: border-box;\n  flex-direction: column;\n  background: var(--pf-bg);\n}\n.pf-fbar {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 10px 16px;\n  border-bottom: 1px solid #e3e0d3;\n  background: #fffdf8;\n  backdrop-filter: blur(10px);\n  flex-shrink: 0;\n}\n.pf-fback {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  height: 26px;\n  padding: 0 10px;\n  border-radius: 999px;\n  border: 1px solid var(--pf-border);\n  background: var(--pf-surface);\n  color: var(--pf-muted);\n  font: 500 12px/1 var(--pf-sans);\n  cursor: pointer;\n}\n.pf-fback:hover { color: var(--pf-ink); border-color: var(--pf-border-strong); }\n.pf-ftitle { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.pf-fname {\n  font: 600 14px/1.3 var(--pf-serif);\n  color: var(--pf-ink);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  max-width: 46ch;\n}\n.pf-factions { margin-left: auto; display: flex; align-items: center; gap: 6px; }\n.pf-ftabs {\n  display: flex;\n  align-items: center;\n  gap: 3px;\n  flex-wrap: nowrap;\n  margin: 8px 16px;\n  padding: 4px 6px;\n  border: 1px solid #d7d0bc;\n  border-radius: 999px;\n  background: #e9e2ce;\n  overflow-x: auto;\n  flex-shrink: 0;\n}\n.pf-ftabs .pf-ftab {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  flex: 1 1 0;\n  min-width: max-content;\n  padding: 6px 15px;\n  border-radius: 999px;\n  border: 0;\n  background: transparent;\n  color: var(--pf-muted);\n  font: 500 13px/1.55 var(--pf-sans);\n  letter-spacing: 0.05em;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: color 0.15s ease, background 0.15s ease;\n}\n.pf-ftabs .pf-ftab:hover {\n  color: var(--pf-ink);\n  background: #fffdf8;\n}\n.pf-ftabs .pf-ftab.is-active,\n.pf-ftabs .pf-ftab.is-active:hover {\n  color: #fffdf8;\n  background: #24543e;\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.18);\n}\n.pf-ftabs .pf-ftab-count {\n  margin-left: 1px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 9.5px;\n  font-style: normal;\n  line-height: 1;\n}\n.pf-ftabs .pf-ftab.is-active .pf-ftab-count {\n  color: rgba(255, 253, 248, 0.68);\n}\n.pf-fbody { flex: 1; min-height: 0; display: flex; position: relative; overflow: hidden; }\n.pf-fstage {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  background:\n    radial-gradient(circle at 1px 1px, rgba(35, 48, 36, 0.08) 1px, transparent 0) 0 0 / 22px 22px,\n    var(--pf-bg);\n}\n.pf-fstage:focus-visible { outline: 2px solid #2f6b4f; outline-offset: -2px; }\n.pf-fcanvas { position: absolute; inset: 0; }\n.pf-fcanvas svg { transform-origin: 0 0; cursor: grab; }\n.pf-fcanvas svg.panning { cursor: grabbing; }\n.pf-fcanvas .tree-svg-edge {\n  fill: none;\n  stroke: #cfd4c6;\n  stroke-width: 1.4;\n}\n.pf-fcanvas .tree-svg-edge.concept { stroke: rgba(61, 107, 79, 0.55); }\n.pf-fcanvas .tree-svg-edge.rel { stroke: #b08a44; stroke-dasharray: 5 4; opacity: 0.8; }\n.pf-fcanvas .tree-svg-node { cursor: pointer; }\n.pf-fcanvas .tree-svg-node .node-bg {\n  fill: #fffdf8;\n  stroke: #cfd4c6;\n  stroke-width: 1.2;\n  transition: stroke 120ms ease, filter 120ms ease;\n}\n.pf-fcanvas .tree-svg-node:hover .node-bg { stroke: #2f6b4f; fill: #f6faf3; }\n.pf-fcanvas .tree-svg-node.root:hover .node-bg { fill: #f4ecd9; }\n.pf-fcanvas .tree-svg-node.concept:hover .node-bg { fill: #e6f0e1; }\n.pf-fcanvas .tree-svg-node.active .node-bg {\n  stroke: #2f6b4f;\n  stroke-width: 2;\n  filter: drop-shadow(0 4px 10px rgba(31, 45, 33, 0.18));\n}\n.pf-fcanvas .tree-svg-node.root .node-bg { fill: #f8f3e7; stroke: #b08a44; }\n.pf-fcanvas .tree-svg-node.concept .node-bg { fill: #eef4ea; stroke: #9db89f; }\n.pf-fcanvas .tree-svg-node.concept-index .node-bg { fill: #f3ead6; stroke: #c9a86a; }\n.pf-fcanvas .node-html {\n  padding: 7px 10px;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  font-family: var(--pf-sans);\n  pointer-events: none;\n}\n.pf-fcanvas .node-label-text {\n  color: #1c241d;\n  font-size: 12.5px;\n  font-weight: 600;\n  line-height: 1.25;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  word-break: break-word;\n}\n.pf-fcanvas .node-label-text.root { font-family: var(--pf-serif); font-size: 13px; }\n.pf-fcanvas .node-type-tag { font-size: 10.5px; font-weight: 600; letter-spacing: 0.05em; }\n.pf-fcanvas .concept-index-box {\n  fill: rgba(176, 138, 68, 0.05);\n  stroke: #c9a86a;\n  stroke-dasharray: 4 4;\n  stroke-width: 1;\n}\n.pf-fcanvas .concept-index-link {\n  fill: none;\n  stroke: #c9a86a;\n  stroke-dasharray: 4 4;\n  stroke-width: 1;\n  opacity: 0.75;\n}\n.pf-fzoom {\n  position: absolute;\n  right: 14px;\n  bottom: 14px;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 5px 8px;\n  border-radius: 999px;\n  border: 1px solid var(--pf-border);\n  background: var(--pf-surface);\n  box-shadow: var(--pf-shadow);\n}\n.pf-fzoom-btn {\n  width: 24px;\n  height: 24px;\n  border: none;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--pf-muted);\n  font: 600 14px/1 var(--pf-sans);\n  cursor: pointer;\n}\n.pf-fzoom-btn:hover { background: var(--pf-accent-wash); color: var(--pf-accent); }\n.pf-fzoom-val { min-width: 44px; text-align: center; font: 500 11.5px/1 var(--pf-mono); color: var(--pf-muted); }\n.pf-fhint {\n  position: absolute;\n  left: 18px;\n  bottom: 16px;\n  margin: 0;\n  font: 400 11px/1.4 var(--pf-sans);\n  color: var(--pf-faint);\n  pointer-events: none;\n}\n.pf-floading,\n.pf-fempty {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  z-index: 2;\n  background: rgba(247, 245, 238, 0.72);\n}\n.pf-fstage-fallback {\n  position: absolute;\n  inset: 0;\n  z-index: 3;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: var(--pf-bg, #f7f5ee);\n}\n.pf-fstage-fallback .pf-empty {\n  max-width: 420px;\n}\n.pf-crash {\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  min-height: 320px;\n  height: 100%;\n  padding: 32px;\n  background: var(--pf-bg, #f7f5ee);\n  color: var(--pf-ink, #2b2a26);\n  font-family: var(--pf-sans, \"Segoe UI\", system-ui, sans-serif);\n}\n.pf-crash-card {\n  max-width: 440px;\n  text-align: center;\n}\n.pf-crash-mark {\n  display: inline-grid;\n  place-items: center;\n  width: 42px;\n  height: 42px;\n  margin-bottom: 14px;\n  border-radius: 50%;\n  background: var(--pf-accent-wash, #f3ead8);\n  color: var(--pf-accent, #a25b2a);\n  font: 700 22px/1 var(--pf-sans, \"Segoe UI\", system-ui, sans-serif);\n}\n.pf-crash-card h2 {\n  margin: 0 0 8px;\n  font-size: 18px;\n}\n.pf-crash-card p {\n  margin: 0 0 10px;\n  color: var(--pf-muted, #6f6a5f);\n  font-size: 13px;\n  line-height: 1.6;\n}\n.pf-crash-detail {\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: var(--pf-surface, #fff);\n  border: 1px solid var(--pf-border, #e6e0d3);\n  font-family: var(--pf-mono, ui-monospace, monospace);\n  font-size: 11.5px;\n  word-break: break-word;\n}\n.pf-fdetail {\n  position: absolute;\n  top: 0;\n  right: 0;\n  bottom: 0;\n  display: flex;\n  flex-direction: column;\n  width: min(380px, 92%);\n  border-left: 1px solid #e3e0d3;\n  background: #fffdf8;\n  box-shadow: -18px 0 40px rgba(31, 45, 33, 0.12);\n  transform: translateX(103%);\n  transition: transform 180ms ease;\n  z-index: 6;\n  overflow-y: auto;\n  padding: 18px 18px 28px;\n  pointer-events: none;\n}\n.pf-fdetail.is-open {\n  transform: none;\n  pointer-events: auto;\n}\n.pf-fdetail-close {\n  position: absolute;\n  top: 10px;\n  right: 12px;\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--pf-faint);\n  font: 400 18px/1 var(--pf-sans);\n  cursor: pointer;\n}\n.pf-fdetail-close:hover { background: var(--pf-accent-wash); color: var(--pf-ink); }\n.pf-fdetail-loading { display: flex; align-items: center; gap: 8px; padding: 18px 0; color: var(--pf-muted); font-size: 12.5px; }\n.pf-fdetail-head h2 { margin: 0 26px 8px 0; font: 600 17px/1.35 var(--pf-serif); color: var(--pf-ink); }\n.pf-fdetail-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }\n.pf-fdetail-summary { margin: 0 0 12px; font-size: 12.5px; line-height: 1.65; color: var(--pf-muted); }\n.pf-fdetail-body { font-size: 13px; line-height: 1.7; color: var(--pf-ink); }\n.pf-fdetail-body h2,\n.pf-fdetail-body h3 { font-family: var(--pf-serif); }\n.pf-frelated,\n.pf-fchildren { margin-top: 18px; border-top: 1px solid var(--pf-border); padding-top: 12px; }\n.pf-frelated h3,\n.pf-fchildren h3 { margin: 0 0 8px; font: 600 12px/1.4 var(--pf-sans); color: var(--pf-faint); letter-spacing: 0.04em; }\n.pf-frelated-grid { display: flex; flex-wrap: wrap; gap: 6px; }\n.pf-fchip {\n  border: 1px solid var(--pf-border);\n  background: var(--pf-surface-2);\n  border-radius: 999px;\n  padding: 4px 10px;\n  font: 500 11.5px/1.3 var(--pf-sans);\n  color: var(--pf-accent);\n  cursor: pointer;\n}\n.pf-fchip:hover { border-color: var(--pf-accent); background: var(--pf-accent-wash); }\n.pf-fchildren ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }\n.pf-fchildren button {\n  border: none;\n  background: transparent;\n  color: var(--pf-ink);\n  font: 400 12.5px/1.5 var(--pf-sans);\n  padding: 2px 0;\n  text-align: left;\n  cursor: pointer;\n}\n.pf-fchildren button:hover { color: var(--pf-accent); text-decoration: underline; }\n.pf-ferror { padding: 40px 24px; }\n\n@media (max-width: 860px) {\n  \n  .pf-fbody { position: relative; }\n}\n\n/* ---------- 原版网站入口 ---------- */\n.pf-site-entry {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 22px 26px 40px;\n  display: flex;\n  flex-direction: column;\n  gap: 22px;\n}\n.pf-site-hero {\n  display: flex;\n  gap: 26px;\n  align-items: stretch;\n  border: 1px solid var(--pf-border);\n  border-radius: 16px;\n  background: linear-gradient(140deg, var(--pf-surface), #fbf7ec 62%, #f4efe1);\n  padding: 26px 30px;\n}\n.pf-site-hero-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }\n.pf-site-kicker { font-size: 11.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--pf-muted); }\n.pf-site-title { margin: 0; font-family: var(--pf-serif); font-size: 26px; font-weight: 600; color: var(--pf-ink); }\n.pf-site-desc { margin: 0; max-width: 640px; font-size: 13px; line-height: 1.8; color: var(--pf-muted-strong); }\n.pf-site-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 4px; }\n.pf-site-status { font-size: 12.5px; color: var(--pf-muted); }\n.pf-site-status.is-error { color: var(--pf-danger, #a34636); }\n.pf-site-status code {\n  font-family: var(--pf-mono);\n  font-size: 11.5px;\n  padding: 1px 6px;\n  border-radius: 5px;\n  background: rgba(35, 48, 36, .06);\n}\n.pf-site-hero-side {\n  width: 240px;\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  justify-content: center;\n  border-left: 1px dashed var(--pf-border-strong);\n  padding-left: 24px;\n}\n.pf-site-stat { display: flex; align-items: baseline; gap: 8px; }\n.pf-site-stat strong { font-family: var(--pf-serif); font-size: 34px; color: var(--pf-ink); line-height: 1; }\n.pf-site-stat span { font-size: 12.5px; color: var(--pf-muted); }\n.pf-site-stat-note { font-size: 11.5px; line-height: 1.7; color: var(--pf-muted); }\n.pf-site-list-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\n.pf-site-list-head h2 { margin: 0; font-family: var(--pf-serif); font-size: 16px; font-weight: 600; color: var(--pf-ink); }\n.pf-site-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }\n.pf-site-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  text-align: left;\n  padding: 14px 16px 30px;\n  border: 1px solid var(--pf-border);\n  border-radius: 12px;\n  background: var(--pf-surface);\n  cursor: pointer;\n  transition: transform .14s ease, box-shadow .14s ease, border-color .14s ease;\n}\n.pf-site-card:hover:not(:disabled) {\n  transform: translateY(-1px);\n  border-color: var(--pf-border-strong);\n  box-shadow: 0 8px 20px rgba(35, 48, 36, .08);\n}\n.pf-site-card:disabled { opacity: .55; cursor: default; }\n.pf-site-card.is-survey { background: #fbf8f0; }\n.pf-site-card-top { display: flex; align-items: center; gap: 8px; font-size: 10.5px; color: var(--pf-muted); }\n.pf-lib-card-status { font-size: 10.5px; }\n.pf-lib-kind { font-size: 10.5px; color: var(--pf-muted); }\n.pf-site-card-title {\n  font-family: var(--pf-serif);\n  font-size: 14px;\n  line-height: 1.45;\n  color: var(--pf-ink);\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.pf-site-card-meta { font-size: 11.5px; color: var(--pf-muted); }\n.pf-site-card-open {\n  position: absolute;\n  right: 12px;\n  bottom: 10px;\n  display: inline-flex;\n  color: var(--pf-muted);\n  opacity: 0;\n  transform: translateX(-4px);\n  transition: opacity .14s ease, transform .14s ease;\n}\n.pf-site-card:hover .pf-site-card-open { opacity: 1; transform: none; }\n@media (max-width: 860px) {\n  .pf-site-hero { flex-direction: column; }\n  .pf-site-hero-side { width: auto; border-left: 0; padding-left: 0; border-top: 1px dashed var(--pf-border-strong); padding-top: 16px; }\n}\n\n/* —— 森林页（web 树移植）剩余细节 —— */\n.pf-fkicker { font-size: 10.5px; letter-spacing: 0.08em; color: var(--pf-muted); text-transform: uppercase; }\n.pf-fbadge { display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; color: var(--pf-accent-ink); background: var(--pf-accent-soft); }\n.pf-fchild { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 6px 0; border: 0; border-bottom: 1px dashed var(--pf-border); background: transparent; color: var(--pf-ink); font-size: 12.5px; text-align: left; cursor: pointer; }\n.pf-fchild:hover { color: var(--pf-accent); }\n.pf-fchild span { font-size: 10.5px; color: var(--pf-muted); }\n.pf-zoom-val { min-width: 40px; text-align: center; font-size: 11.5px; color: var(--pf-muted); font-variant-numeric: tabular-nums; }\n.pf-hidden { display: none; }\n\n.pf-fdetail-head h3 { margin: 0 26px 8px 0; font: 600 17px/1.35 var(--pf-serif); color: var(--pf-ink); }\n.pf-frelated-title { margin: 0 0 8px; font: 600 12px/1.4 var(--pf-sans); color: var(--pf-faint); letter-spacing: 0.04em; }\n\n/* ── Library toolbar refinements v2 ───────────────────────────── */\n.pf-search-field,\n.pf-search-head .pf-search-field,\n.pf-rail-search {\n  border-color: var(--pf-input-border, #d7d0bc);\n  background: var(--pf-input-bg, #e9e2ce);\n}\n.pf-search-field:focus-within,\n.pf-search-head .pf-search-field:focus-within {\n  border-color: var(--pf-accent);\n  box-shadow: 0 0 0 3px var(--pf-accent-wash), inset 0 1px 2px rgba(31, 45, 33, 0.05);\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  padding: 5px 12px;\n  border: 0;\n  border-radius: 999px;\n  color: var(--pf-muted);\n  background: transparent;\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip:hover {\n  color: var(--pf-ink);\n  background: #fffdf8;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip.is-active,\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip.is-active:hover {\n  color: #fffdf8;\n  background: #24543e;\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.18);\n  font-weight: 500;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip em {\n  margin-left: 1px;\n  color: var(--pf-faint);\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  font-style: normal;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip.is-active em {\n  color: rgba(255, 253, 248, 0.68);\n}\n.pf-sort-btn {\n  font-size: 12.5px;\n}\n.pf-sort-label {\n  font-size: 11.5px;\n  letter-spacing: 0.06em;\n}\n.pf-sort-btn strong {\n  font-size: 12.5px;\n}\n.pf-sort-option {\n  padding: 7px 9px;\n  font-size: 11.5px;\n}\n.pf-sort-menu {\n  width: 152px;\n}\n.pf-lib-count {\n  font-size: 11.5px;\n  letter-spacing: 0.01em;\n}\n\n/* ── 字体与形状规则 v3（分档见文件顶部注释） ─────────────────── */\n:root {\n  --pf-fs-micro: 10.5px;   /* 等宽标签、计数角标、kbd */\n  --pf-fs-meta: 11.5px;    /* 次级元信息、作者、状态 */\n  --pf-fs-ui: 12.5px;      /* 控件、选项、chip、表格 */\n  --pf-fs-body: 13px;      /* 正文小号、导航、列表 */\n  --pf-fs-body-lg: 14px;   /* 正文 */\n  --pf-fs-title: 15.5px;   /* 卡片/面板标题 */\n  --pf-fs-paper: 17px;     /* 论文标题 */\n}\n.pf-rail-item {\n  border: 1px solid transparent;\n}\n.pf-rail-item.is-active,\n.pf-rail-item[aria-current=\"page\"] {\n  color: var(--pf-accent-strong);\n  background: #eaf0e8;\n  border-color: color-mix(in srgb, var(--pf-accent) 42%, transparent);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.08);\n}\n.pf-rail-item.is-active::before {\n  display: none;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  padding: 6px 15px;\n  font-size: var(--pf-fs-ui);\n}\n.pf-lib-toolbar .pf-lib-filters {\n  padding: 4px 5px;\n  gap: 3px;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip em {\n  font-size: var(--pf-fs-micro);\n}\n.pf-sort {\n  margin-left: auto;\n  margin-right: 2px;\n}\n.pf-lib-toolbar .pf-lib-count {\n  margin-left: 0;\n  padding-left: 2px;\n  font-size: var(--pf-fs-meta);\n  letter-spacing: 0.01em;\n}\n.pf-sort-label {\n  font-size: var(--pf-fs-meta);\n  letter-spacing: 0.04em;\n}\n.pf-sort-btn,\n.pf-sort-btn strong,\n.pf-sort-option {\n  font-size: var(--pf-fs-ui);\n}\n.pf-sort-option {\n  padding: 7px 10px;\n}\n.pf-lib-card-title {\n  font-size: var(--pf-fs-paper);\n}\n.pf-lib-card-summary,\n.pf-lib-row-sub,\n.pf-dash-row-sub {\n  font-size: var(--pf-fs-body);\n}\n.pf-lib-table {\n  font-size: var(--pf-fs-ui);\n}\n.pf-lib-table th {\n  font-size: var(--pf-fs-micro);\n}\n.pf-eyebrow,\n.pf-rail-hint,\n.pf-rail-brand div span,\n.pf-current-kicker,\n.pf-paper-kicker {\n  font-size: var(--pf-fs-micro);\n}\n\n/* ── 工具栏 v4：筛选组拉满、底色与投影 ───────────────────────── */\n.pf-lib-toolbar {\n  gap: 16px;\n  border-color: #e3ddcb;\n  background: #f2efe6;\n  box-shadow:\n    0 2px 4px rgba(31, 45, 33, 0.07),\n    0 22px 44px -16px rgba(31, 45, 33, 0.36);\n}\n.pf-lib-search {\n  margin-right: 4px;\n}\n.pf-lib-toolbar .pf-lib-filters {\n  flex: 1 1 auto;\n  min-width: 0;\n  justify-content: flex-start;\n}\n\n/* ── 工具栏 v5：灰底减淡、筛选均分 ──────────────────────────── */\n.pf-lib-toolbar {\n  background: #f6f3ea;\n  border-color: #e6e0cf;\n}\n.pf-lib-toolbar .pf-lib-filters {\n  justify-content: space-between;\n  padding: 4px 6px;\n  margin-right: 10px;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  flex: 1 1 0;\n  justify-content: center;\n  padding: 6px 12px;\n  font-size: 13px;\n}\n\n/* ── 工具栏 v6：右侧留白、字距与字号 ─────────────────────────── */\n.pf-lib-toolbar .pf-lib-filters {\n  margin-right: 22px;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  font-size: 14px;\n  letter-spacing: 0.03em;\n}\n\n/* ── 工具栏 v7：字距、排序字体统一 ───────────────────────────── */\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  font-size: 14px;\n  letter-spacing: 0.05em;\n}\n.pf-sort-btn,\n.pf-sort-btn strong,\n.pf-sort .pf-sort-menu .pf-sort-option {\n  font-size: 13px;\n}\n.pf-sort-label {\n  font-size: 12px;\n  letter-spacing: 0.04em;\n}\n\n/* ── 工具栏 v8：精确间距与字号 ──────────────────────────────── */\n.pf-lib-toolbar .pf-lib-filters {\n  margin-right: 29px;\n}\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  font-size: 15.5px;\n}\n\n/* ── 工具栏 v9：15px 筛选字号 + 自适应换行 ───────────────────── */\n.pf-lib-toolbar .pf-lib-filters .pf-filter-chip {\n  font-size: 15px;\n}\n.pf-lib-toolbar.is-stacked {\n  gap: 10px 14px;\n}\n.pf-lib-toolbar.is-stacked .pf-lib-search {\n  order: 1;\n  flex: 1 1 240px;\n  max-width: none;\n  margin-right: 0;\n}\n.pf-lib-toolbar.is-stacked .pf-sort {\n  order: 2;\n  margin-left: auto;\n  margin-right: 0;\n}\n.pf-lib-toolbar.is-stacked .pf-lib-count {\n  order: 3;\n  margin-left: 0;\n}\n.pf-lib-toolbar.is-stacked .pf-lib-filters {\n  order: 4;\n  flex: 1 1 100%;\n  margin: 2px 0 0;\n  justify-content: center;\n}\n\n/* ── 工具栏 v10：换行后筛选组按内容居中 ─────────────────────── */\n.pf-lib-toolbar.is-stacked .pf-lib-filters {\n  flex: 0 0 auto;\n  width: max-content;\n  max-width: 100%;\n  margin: 2px auto 0;\n  justify-content: center;\n}\n.pf-lib-toolbar.is-stacked .pf-lib-filters .pf-filter-chip {\n  flex: 0 0 auto;\n  padding: 6px 22px;\n}\n\n/* ── 主按钮文字强制白色（宿主全局 button 颜色会覆盖） ───────── */\n.pf-btn.pf-btn-primary,\n.pf-btn.pf-btn-primary .pf-btn-label,\n.pf-btn.pf-btn-primary svg {\n  color: #fffdf8 !important;\n}\n.pf-btn.pf-btn-primary:hover:not(:disabled) {\n  color: #fffdf8 !important;\n}\n.pf-btn.pf-btn-primary:disabled {\n  color: #fffdf8 !important;\n}\n\n/* ── 概览小卡片按钮：15px、加大内边距、灰色描边 ─────────────── */\n.pf-mini-paper-actions {\n  gap: 10px;\n  margin-top: 12px;\n}\n.pf-mini-paper-actions .pf-btn {\n  min-height: 38px;\n  padding: 0 18px;\n  border-radius: 10px;\n  gap: 8px;\n  font-size: 15px;\n}\n.pf-mini-paper-actions .pf-btn-secondary {\n  border-color: #d5cdb8;\n  background: #fffdf8;\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.05);\n}\n.pf-mini-paper-actions .pf-btn-secondary:hover:not(:disabled) {\n  border-color: #c4baa0;\n  background: #f4f0e4;\n}\n\n/* ── 左栏选中项：黑色描边改灰 ──────────────────────────────── */\n.pf-rail-item.is-active,\n.pf-rail-item[aria-current=\"page\"] {\n  border-color: #d6d1c3;\n  background: #eef3ec;\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.06);\n}\n.pf-rail-item.is-active:hover,\n.pf-rail-item[aria-current=\"page\"]:hover {\n  border-color: #c9c3b2;\n}\n\n/* ── 搜索弹层：提示行移到搜索框下方 ─────────────────────────── */\n.pf-search-head {\n  display: block;\n}\n.pf-search-head-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.pf-search-head .pf-search-tip {\n  margin: 9px 2px 0 6px;\n}\n.pf-search-idle {\n  padding: 16px 8px 16px;\n}\n\n/* ── LaTeX 公式排版（tex.js 输出）───────────────────────────── */\n.pf-math-block {\n  margin: 18px 0;\n  padding: 6px 2px 10px;\n  overflow-x: auto;\n  text-align: center;\n}\n.pf-math-inline {\n  display: inline-block;\n  max-width: 100%;\n  vertical-align: -0.12em;\n}\n.tex {\n  font-family: \"Cambria Math\", \"STIX Two Math\", \"Latin Modern Math\", \"Times New Roman\", serif;\n  font-size: 1.02em;\n  line-height: 1.35;\n  color: var(--pf-ink, #1f2d21);\n  font-variant-ligatures: none;\n}\n.tex-display {\n  display: inline-block;\n  white-space: nowrap;\n}\n.tex-inline {\n  display: inline-block;\n  white-space: nowrap;\n}\n.tex-mi {\n  font-style: italic;\n  padding-right: 0.02em;\n}\n.tex-mn {\n  font-style: normal;\n}\n.tex-func {\n  font-style: normal;\n  margin: 0 0.08em 0 0.12em;\n}\n.tex-text,\n.tex-upright,\n.tex-bb {\n  font-style: normal;\n}\n.tex-upright .tex-mi,\n.tex-bb .tex-mi,\n.tex-text .tex-mi {\n  font-style: normal;\n}\n.tex-bold {\n  font-weight: 700;\n}\n.tex-bold .tex-mi {\n  font-style: italic;\n  font-weight: 700;\n}\n.tex-cal {\n  font-style: italic;\n  font-family: \"STIX Two Math\", \"Cambria Math\", \"Segoe Script\", serif;\n}\n.tex-space {\n  display: inline-block;\n  vertical-align: middle;\n}\n.tex-scripts {\n  display: inline-grid;\n  grid-template-columns: auto auto;\n  grid-template-rows: auto auto;\n  align-items: center;\n  justify-items: start;\n  vertical-align: middle;\n  margin-right: 0.04em;\n}\n.tex-scripts > .tex-base {\n  grid-row: 1 / span 2;\n  grid-column: 1;\n}\n.tex-sup {\n  grid-row: 1;\n  grid-column: 2;\n  align-self: end;\n  font-size: 0.72em;\n  line-height: 1;\n  padding-left: 1px;\n}\n.tex-sub {\n  grid-row: 2;\n  grid-column: 2;\n  align-self: start;\n  font-size: 0.72em;\n  line-height: 1;\n  padding-left: 1px;\n}\n.tex-frac {\n  display: inline-flex;\n  flex-direction: column;\n  align-items: stretch;\n  text-align: center;\n  vertical-align: middle;\n  margin: 0 0.18em;\n  font-size: 0.96em;\n}\n.tex-frac > .tex-num {\n  padding: 0 0.35em 0.08em;\n  border-bottom: 1px solid currentColor;\n  line-height: 1.2;\n}\n.tex-frac > .tex-den {\n  padding: 0.08em 0.35em 0;\n  line-height: 1.2;\n}\n.tex-binoms {\n  display: inline-flex;\n  align-items: center;\n}\n.tex-sqrt {\n  display: inline-flex;\n  align-items: flex-start;\n  vertical-align: middle;\n  white-space: nowrap;\n}\n.tex-radical {\n  font-size: 1.28em;\n  line-height: 1;\n  transform: scaleY(1.2);\n  transform-origin: bottom left;\n}\n.tex-radicand {\n  border-top: 1px solid currentColor;\n  padding: 2px 5px 1px 3px;\n  margin-top: 0.14em;\n}\n.tex-root-index {\n  font-size: 0.62em;\n  line-height: 1;\n  margin-right: -0.5em;\n  align-self: flex-start;\n  padding-top: 0.1em;\n}\n.tex-bigop {\n  display: inline-flex;\n  flex-direction: column;\n  align-items: center;\n  vertical-align: middle;\n  margin: 0 0.16em;\n  line-height: 1;\n}\n.tex-bigop > .tex-op-glyph {\n  font-size: 1.5em;\n  line-height: 1;\n}\n.tex-bigop > .tex-lim-sup,\n.tex-bigop > .tex-lim-sub {\n  font-size: 0.62em;\n  line-height: 1.05;\n}\n.tex-bigop-inline .tex-sub,\n.tex-bigop-inline .tex-sup {\n  font-size: 0.7em;\n  vertical-align: baseline;\n  position: relative;\n}\n.tex-bigop-inline .tex-sub {\n  top: 0.35em;\n}\n.tex-bigop-inline .tex-sup {\n  top: -0.45em;\n}\n.tex-delim {\n  font-size: 1.08em;\n  line-height: 1;\n}\n.tex-delim.is-big {\n  font-size: 1.6em;\n}\n.tex-array {\n  border-collapse: collapse;\n  display: inline-table;\n  vertical-align: middle;\n  margin: 0 0.1em;\n}\n.tex-array td {\n  padding: 1px 5px;\n  vertical-align: middle;\n  line-height: 1.35;\n}\n.tex-cases {\n  display: inline-flex;\n  align-items: center;\n  vertical-align: middle;\n}\n.tex-cases > .tex-lbrace {\n  font-size: 2.3em;\n  line-height: 0.9;\n  font-weight: 200;\n  margin-right: 2px;\n}\n.tex-paren {\n  font-size: 1.5em;\n  line-height: 1;\n  align-self: stretch;\n  display: inline-flex;\n  align-items: center;\n}\n.tex-accent {\n  position: relative;\n  display: inline-block;\n  padding-top: 0.35em;\n}\n.tex-accent > .tex-accent-mark {\n  position: absolute;\n  top: -0.02em;\n  left: 50%;\n  transform: translateX(-50%);\n  font-size: 0.86em;\n  line-height: 1;\n}\n.tex-accent.is-vec > .tex-accent-mark {\n  top: -0.1em;\n  font-size: 0.7em;\n}\n.tex-accent.is-underline > .tex-accent-mark {\n  display: none;\n}\n.tex-accent.is-underline > .tex-accent-body {\n  border-bottom: 1px solid currentColor;\n}\n.tex-fallback {\n  font-family: var(--pf-mono, monospace);\n  font-size: 0.9em;\n}\n\n.pf-math-block .tex-display {\n  font-size: 1.06em;\n}\n.tex-radical {\n  font-size: 1.4em;\n  transform: scaleY(1.32);\n}\n.tex-cases > .tex-array td {\n  padding: 2px 8px;\n}\n\n.tex-underbrace {\n  display: inline-flex;\n  flex-direction: column;\n  align-items: center;\n  vertical-align: middle;\n  line-height: 1;\n}\n.tex-underbrace > .tex-brace-body {\n  line-height: 1.35;\n}\n.tex-underbrace > .tex-brace-mark {\n  font-size: 0.9em;\n  line-height: 0.8;\n  color: currentColor;\n}\n.tex-underbrace > .tex-brace-label {\n  font-size: 0.7em;\n  line-height: 1.1;\n  margin-top: 1px;\n}\n.tex-underbrace.is-over > .tex-brace-label {\n  margin: 0 0 1px;\n}\n.pf-math-block {\n  position: relative;\n}\n.pf-math-block > .tex > .tex-tag {\n  position: absolute;\n  right: 4px;\n  top: 50%;\n  transform: translateY(-50%);\n  font-size: 0.85em;\n  color: var(--pf-muted, #6c7a6d);\n}\n\n/* ── 论文记录页当前卡片按钮：15px、大内边距、灰描边 ─────────── */\n.pf-current-actions {\n  gap: 12px;\n  margin-top: 16px;\n}\n.pf-current-actions .pf-btn {\n  min-height: 40px;\n  padding: 0 20px;\n  border-radius: 11px;\n  gap: 8px;\n  font-size: 15px;\n}\n.pf-current-actions .pf-btn-secondary {\n  border-color: #d5cdb8;\n  background: #fffdf8;\n  color: var(--pf-ink);\n  box-shadow: 0 1px 2px rgba(31, 45, 33, 0.05);\n}\n.pf-current-actions .pf-btn-secondary:hover:not(:disabled) {\n  border-color: #c4baa0;\n  background: #f4f0e4;\n}\n.pf-current-actions .pf-btn-ghost {\n  color: var(--pf-ink-2);\n}\n.pf-current-actions .pf-btn-ghost:hover:not(:disabled) {\n  color: var(--pf-accent-strong);\n  background: var(--pf-accent-wash);\n}\n\n/* ── 节点详情面板（参考原 web 版）────────────────────────────── */\n.pf-fdetail {\n  width: min(440px, 94%);\n  padding: 0;\n  overflow: hidden;\n  background: #fffdf8;\n}\n.pf-fdwrap {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n}\n.pf-fdhead {\n  flex: none;\n  padding: 20px 20px 14px;\n  border-bottom: 1px solid #e7e3d6;\n  background: linear-gradient(180deg, #fffdf8, #fdfbf4);\n}\n.pf-fdkicker {\n  margin: 0 26px 6px 0;\n  font: 500 10px/1.4 var(--pf-sans);\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  color: var(--pf-faint);\n}\n.pf-fdtitle {\n  margin: 0 26px 10px 0;\n  font: 600 20px/1.32 var(--pf-serif);\n  color: var(--pf-ink);\n}\n.pf-fdbadges {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-bottom: 12px;\n}\n.pf-fdbadge {\n  display: inline-flex;\n  align-items: center;\n  height: 22px;\n  padding: 0 9px;\n  border-radius: 999px;\n  border: 1px solid #e2ddcd;\n  background: #fbf8ef;\n  color: var(--pf-muted);\n  font: 500 11px/1 var(--pf-sans);\n}\n.pf-fdbadge.is-concept,\n.pf-fdbadge.is-ok {\n  color: #2f6b46;\n  border-color: #bfdcc9;\n  background: #f0f8f2;\n}\n.pf-fdbadge.is-skeleton {\n  color: #8a6d33;\n  border-color: #e4d7b4;\n  background: #fbf5e6;\n}\n.pf-fdbadge.is-warn {\n  color: #8a6d33;\n  border-color: #e6d3a4;\n  background: #fdf7e7;\n}\n.pf-fdsummary {\n  margin: 0;\n  padding: 10px 12px;\n  border: 1px solid #eae4d3;\n  border-left: 3px solid var(--pf-accent);\n  border-radius: 0 8px 8px 0;\n  background: #f7f4ea;\n  color: var(--pf-ink-2);\n  font: 600 13px/1.7 var(--pf-sans);\n}\n.pf-fdbody {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 16px 20px 26px;\n}\n.pf-fdsec { margin-bottom: 20px; }\n.pf-fdsec-title {\n  margin: 0 0 8px;\n  padding-bottom: 6px;\n  border-bottom: 1px solid #e7e3d6;\n  font: 600 13.5px/1.4 var(--pf-sans);\n  color: var(--pf-ink);\n}\n.pf-fdsec-body { font-size: 13px; line-height: 1.8; color: var(--pf-ink-2); }\n.pf-fdsec-body p { margin: 8px 0; }\n.pf-fdsec-body h1,\n.pf-fdsec-body h2,\n.pf-fdsec-body h3,\n.pf-fdsec-body h4 {\n  margin: 12px 0 6px;\n  font: 600 13px/1.5 var(--pf-sans);\n  color: var(--pf-ink);\n}\n.pf-fdsec-body ul,\n.pf-fdsec-body ol { margin: 8px 0 8px 20px; }\n.pf-fdsec-body li { margin: 4px 0; }\n.pf-fdsec-body .pf-math-block { margin: 10px 0; padding: 2px 0 6px; }\n.pf-fdsec-body blockquote {\n  margin: 8px 0;\n  padding: 8px 12px;\n  border-left: 3px solid #e2dcc9;\n  border-radius: 0 6px 6px 0;\n  background: #faf8f0;\n  color: var(--pf-muted);\n}\n.pf-fdpanel {\n  margin-top: 18px;\n  padding: 14px 14px 12px;\n  border: 1px solid #e7e3d6;\n  border-radius: 10px;\n  background: #fbf9f1;\n}\n.pf-fdpanel-title {\n  margin: 0 0 10px;\n  font: 600 11.5px/1.4 var(--pf-sans);\n  letter-spacing: 0.05em;\n  color: var(--pf-faint);\n}\n.pf-fdchips { display: flex; flex-wrap: wrap; gap: 8px; }\n.pf-fdchip {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 12px;\n  border: 1px solid #ddd6c2;\n  border-radius: 999px;\n  background: #fffdf8;\n  color: var(--pf-ink-2);\n  font: 500 12px/1.3 var(--pf-sans);\n  cursor: pointer;\n}\n.pf-fdchip:hover { border-color: var(--pf-accent); color: var(--pf-accent-strong); }\n.pf-fdchip-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: #8aa894;\n}\n.pf-fdchildren { display: flex; flex-direction: column; gap: 6px; }\n.pf-fdchild {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 8px 10px;\n  border: 1px solid #e5dfcd;\n  border-radius: 8px;\n  background: #fffdf8;\n  text-align: left;\n  cursor: pointer;\n}\n.pf-fdchild:hover { border-color: #c9bfa4; background: #f6f1e3; }\n.pf-fdchild-main { flex: 1; font: 500 12.5px/1.4 var(--pf-sans); color: var(--pf-ink); }\n.pf-fdchild-tag { font-size: 10.5px; color: var(--pf-faint); }\n.pf-fdchild-arrow { color: #b3ab93; font-size: 14px; }\n.pf-fdcite { margin-bottom: 10px; }\n.pf-fdcite:last-child { margin-bottom: 0; }\n.pf-fdcite-title { font: 600 12px/1.4 var(--pf-sans); color: var(--pf-accent-strong); }\n.pf-fdcite-quote {\n  margin: 4px 0 0;\n  padding: 6px 10px;\n  border-left: 2px solid #ddd3b8;\n  background: #fffef8;\n  color: var(--pf-muted);\n  font-size: 12.5px;\n  font-style: italic;\n  line-height: 1.7;\n}\n.pf-fdmeta {\n  margin-top: 18px;\n  padding-top: 10px;\n  border-top: 1px dashed #e7e3d6;\n  color: var(--pf-faint);\n  font-size: 10.5px;\n}\n.pf-fdmeta code {\n  font-family: var(--pf-mono);\n  font-size: 10.5px;\n  word-break: break-all;\n}\n@media (max-width: 720px) {\n  .pf-fdetail { width: 100%; }\n  .pf-current-actions { flex-wrap: wrap; }\n}\n\n/* ---------- plugin settings section ---------- */\n.pf-settings-page {\n  width: 100%;\n  max-width: 960px;\n  box-sizing: border-box;\n}\n.pf-settings-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 20px;\n  padding: 2px 0 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.24));\n}\n.pf-settings-head-copy {\n  min-width: 0;\n}\n.pf-settings-title {\n  margin: 0;\n  font-size: 18px;\n  line-height: 1.35;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  color: var(--dsw-alias-label-primary, inherit);\n}\n.pf-settings-lede {\n  margin: 3px 0 0;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-secondary, inherit);\n}\n.pf-settings-emblem {\n  flex: 0 0 auto;\n  display: block;\n  width: 46px;\n  height: 46px;\n  border-radius: 50%;\n  overflow: hidden;\n  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.18));\n  user-select: none;\n}\n.pf-settings-emblem > img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n.pf-settings-card {\n  margin-top: 18px;\n  padding: 18px 20px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.24));\n  border-radius: 14px;\n  background: var(--dsw-alias-fill-subtle, rgba(127, 127, 127, 0.055));\n  box-sizing: border-box;\n}\n.pf-settings-card-title {\n  margin: 0;\n  font-size: 14px;\n  line-height: 1.4;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary, inherit);\n}\n.pf-settings-card-intro {\n  margin: 6px 0 0;\n  font-size: 12px;\n  line-height: 1.6;\n  color: var(--dsw-alias-label-secondary, inherit);\n}\n.pf-settings-steps {\n  list-style: none;\n  margin: 14px 0 0;\n  padding: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.pf-settings-step {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n}\n.pf-settings-step-num {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  margin-top: 1px;\n  border-radius: 50%;\n  background: var(--dsw-alias-fill-tsp-secondary, rgba(127, 127, 127, 0.12));\n  color: var(--dsw-alias-label-primary, inherit);\n  font-size: 11px;\n  font-weight: 600;\n  line-height: 1;\n}\n.pf-settings-step-copy {\n  min-width: 0;\n}\n.pf-settings-step-title {\n  display: block;\n  font-size: 12px;\n  line-height: 1.5;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary, inherit);\n}\n.pf-settings-step-text {\n  margin: 2px 0 0;\n  font-size: 12px;\n  line-height: 1.6;\n  color: var(--dsw-alias-label-secondary, inherit);\n}\n.pf-settings-note {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  margin: 12px 0 0;\n  padding: 10px 12px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.24));\n  border-radius: 10px;\n  background: var(--dsw-alias-fill-subtle, rgba(127, 127, 127, 0.055));\n  box-sizing: border-box;\n  font-size: 11px;\n  line-height: 1.55;\n  color: var(--dsw-alias-label-secondary, inherit);\n}\n.pf-settings-note-mark {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 14px;\n  height: 14px;\n  margin-top: 1px;\n  border-radius: 50%;\n  background: var(--dsw-alias-fill-tsp-secondary, rgba(127, 127, 127, 0.12));\n  color: var(--dsw-alias-label-secondary, inherit);\n  font-size: 9px;\n  font-weight: 700;\n  line-height: 1;\n}\n.pf-settings-note-text {\n  margin: 0;\n}\n@media (max-width: 720px) {\n  .pf-settings-header { gap: 14px; }\n  .pf-settings-title { font-size: 17px; }\n  .pf-settings-emblem { width: 40px; height: 40px; }\n  .pf-settings-card { padding: 14px 16px; }\n}\n";

const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, ToastStack } = __require("src/client/components.js");
const { ForestMark } = __require("src/client/icons.js");
const { api } = __require("src/client/http.js");
const { OverviewPage } = __require("src/client/overview.js");
const { LibraryPage } = __require("src/client/library.js");
const { PapersPage } = __require("src/client/papers.js");
const { ForestPage } = __require("src/client/forest.js");
const { GraphPage } = __require("src/client/graph-page.js");
const { ReaderPage } = __require("src/client/reader.js");
const { ConceptDrawer, Rail, SearchOverlay, SettingsDrawer, SetupView, Splash, Topbar } = __require("src/client/chrome.js");
const { resolveRailTarget } = __require("src/client/nav.js");
const { ErrorBoundary } = __require("src/client/error-boundary.js");

const h = React.createElement;
const { useCallback, useEffect, useRef, useState } = React;
const PANEL_ID = "paper-forest";
// 本地偏好键保留旧名：改名不该让用户已保存的界面偏好丢失。
const PREFS_KEY = "dsh-paper-forest:prefs";
const RECENT_KEY = "dsh-paper-forest:recent";
const RECENT_LIMIT = 12;
const EMBLEM_URL = "/paper-forest/api/asset/emblem";

function readPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writePrefs(patch) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
  } catch {
    // Preferences are best-effort.
  }
}

function readRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => entry && typeof entry.id === "string" && entry.id);
  } catch {
    return [];
  }
}

function writeRecent(list) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_LIMIT)));
  } catch {
    // Recent history is best-effort.
  }
}

function useToasts() {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const push = useCallback(
    (message, tone = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((current) => [...current.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 5200);
    },
    [dismiss],
  );
  return { toasts, push, dismiss };
}

function ForestNavIcon({ size = 22 }) {
  return h(ForestMark, { size });
}

const LIBRARY_VIEWS = ["cards", "list", "board"];
const LIBRARY_KINDS = ["all", "research", "survey", "other"];
const LIBRARY_SORTS = ["updated", "title", "year", "nodes"];

function sanitizeLibraryFilters(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    query: typeof input.query === "string" ? input.query : "",
    kind: LIBRARY_KINDS.includes(input.kind) ? input.kind : "all",
    sort: LIBRARY_SORTS.includes(input.sort) ? input.sort : "updated",
  };
}

function PaperForestPanelInner() {
  const prefs = useRef(readPrefs());
  const [boot, setBoot] = useState({ loading: true, settings: null, overview: null, writingOverview: null, writingError: "", error: "" });
  const [bootError, setBootError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("overview");
  const [area, setArea] = useState("library");
  const [conceptArea, setConceptArea] = useState("library");
  const [forestId, setForestId] = useState("");
  const [treeId, setTreeId] = useState("");
  const [nodeId, setNodeId] = useState("");
  const [graphForest, setGraphForest] = useState("");
  const [graphScope, setGraphScope] = useState("all");
  const [conceptId, setConceptId] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocus, setSettingsFocus] = useState("");
  const [validation, setValidation] = useState(null);
  const [recent, setRecent] = useState(readRecent);
  const [libraryView, setLibraryView] = useState(() => {
    const saved = readPrefs().libraryView;
    return LIBRARY_VIEWS.includes(saved) ? saved : "cards";
  });
  const [libraryFilters, setLibraryFilters] = useState(() => sanitizeLibraryFilters(readPrefs().libraryFilters));
  const [lang, setLang] = useState(() => (readPrefs().lang === "zh" ? "zh" : "en"));
  const { toasts, push, dismiss } = useToasts();
  const contentRef = useRef(null);

  const load = useCallback(async () => {
    setBoot((current) => ({ ...current, loading: true, error: "" }));
    try {
      const settings = await api("/settings");
      if (!settings.configured) {
        setBoot({ loading: false, settings, overview: null, writingOverview: null, writingError: "", error: "" });
        setBootError("");
        return;
      }
      const [overview, writingOverview] = await Promise.all([
        api("/overview", { allowNotOk: true }),
        api("/overview", { area: "writing", allowNotOk: true }).catch(() => null),
      ]);
      if (overview?.ok === false) {
        setBoot({
          loading: false,
          settings,
          overview: null,
          writingOverview: writingOverview?.ok === false ? null : writingOverview ?? null,
          writingError: writingOverview?.ok === false ? writingOverview.reason || "" : "",
          error: overview.reason || "论文库索引失败",
        });
        setBootError(overview.reason || "");
        return;
      }
      setBoot({
        loading: false,
        settings,
        overview,
        writingOverview: writingOverview?.ok === false ? null : writingOverview ?? null,
        writingError: writingOverview?.ok === false ? writingOverview.reason || "" : "",
        error: "",
      });
      setBootError("");
      const forests = overview?.forests ?? [];
      const savedForest = prefs.current.forestId;
      setForestId((current) => {
        if (forests.some((paper) => paper.id === current)) return current;
        if (forests.some((paper) => paper.id === savedForest)) return savedForest;
        return forests[0]?.id || "";
      });
    } catch (error) {
      setBoot((current) => ({ ...current, loading: false, error: error.message || String(error) }));
      setBootError(error.message || String(error));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    writeRecent(recent);
  }, [recent]);

  useEffect(() => {
    if (!boot.overview) return;
    const ids = new Set((boot.overview.forests ?? []).map((paper) => paper.id));
    setRecent((current) => {
      const next = current.filter((entry) => ids.has(entry.id));
      return next.length === current.length ? current : next;
    });
  }, [boot.overview]);

  useEffect(() => {
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [view, forestId]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const settings = boot.settings;
  const overview = boot.overview;
  const writingOverview = boot.writingOverview;
  const libraryPapers = overview?.forests ?? [];
  const writingPapers = writingOverview?.forests ?? [];
  const activeOverview = area === "writing" ? writingOverview : overview;
  const papers = area === "writing" ? writingPapers : libraryPapers;
  const currentPaper = papers.find((paper) => paper.id === forestId);

  const pickForestFor = (areaName, currentId) => {
    const list = areaName === "writing" ? writingPapers : libraryPapers;
    if (list.some((paper) => paper.id === currentId)) return currentId;
    return list[0]?.id || "";
  };

  const recordRecent = useCallback((id) => {
    if (!id) return;
    setRecent((current) => [{ id, at: Date.now() }, ...current.filter((entry) => entry.id !== id)].slice(0, RECENT_LIMIT));
  }, []);

  const connect = async (path) => {
    setBusy(true);
    try {
      await api("/settings", { json: { libraryRoot: path } });
      await load();
      push("论文库已连接", "success");
    } catch (error) {
      setBootError(error.message || String(error));
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setBusy(true);
    try {
      const [next, nextWriting] = await Promise.all([
        api("/refresh", { method: "POST", timeout: 120000 }),
        api("/refresh", { method: "POST", timeout: 120000, area: "writing" }).catch(() => null),
      ]);
      setBoot((current) => ({
        ...current,
        overview: next,
        writingOverview: nextWriting?.ok === false ? null : nextWriting ?? current.writingOverview,
        writingError: nextWriting?.ok === false ? nextWriting.reason || "" : current.writingError,
        error: "",
      }));
      const forests = area === "writing" ? nextWriting?.forests ?? [] : next?.forests ?? [];
      setForestId((current) => (forests.some((paper) => paper.id === current) ? current : forests[0]?.id || ""));
      push("索引已刷新", "success");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const saveRoot = async (path) => {
    setBusy(true);
    try {
      await api("/settings", { json: { libraryRoot: path } });
      const [nextSettings, nextOverview, nextWriting] = await Promise.all([
        api("/settings"),
        api("/overview"),
        api("/overview", { area: "writing", allowNotOk: true }).catch(() => null),
      ]);
      setBoot({
        loading: false,
        settings: nextSettings,
        overview: nextOverview,
        writingOverview: nextWriting?.ok === false ? null : nextWriting ?? null,
        writingError: nextWriting?.ok === false ? nextWriting.reason || "" : "",
        error: "",
      });
      const forests = nextOverview?.forests ?? [];
      if (!forests.some((paper) => paper.id === forestId)) setForestId(forests[0]?.id || "");
      push("论文库已更新", "success");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const validate = async (fix) => {
    setBusy(true);
    try {
      const result = await api("/validate", { json: { fix, area: area === "writing" ? "writing" : "library" } });
      setValidation(result);
      setSettingsOpen(true);
      push(result.ok ? "校验通过" : "校验发现需要处理的问题", result.ok ? "success" : "error");
    } catch (error) {
      push(error.message || String(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const openForest = (id, tree = "", node = "") => {
    if (!id) return;
    setForestId(id);
    setTreeId(tree || "");
    setNodeId(node || "");
    setView("forest");
    recordRecent(id);
    writePrefs({ forestId: id });
  };

  const openGraph = (id = "") => {
    setGraphForest(id || "");
    setGraphScope(id ? "paper" : "all");
    setView("graph");
  };

  const openReader = (id) => {
    if (!id) return;
    const paper = papers.find((item) => item.id === id);
    const sources = paper?.sources ?? {};
    if (!sources.zh && !sources.en) {
      push("这篇论文还没有可读的原文", "info");
      return;
    }
    const nextLang = sources[lang] ? lang : sources.zh ? "zh" : "en";
    if (nextLang !== lang) setLang(nextLang);
    writePrefs({ lang: nextLang, forestId: id });
    setForestId(id);
    recordRecent(id);
    setView("reader");
  };

  const openLibrary = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("library");
  };
  const openWriting = () => {
    setArea("writing");
    setForestId((current) => pickForestFor("writing", current));
    setView("writing");
  };
  const openPapers = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("papers");
  };
  const openHome = () => {
    setArea("library");
    setForestId((current) => pickForestFor("library", current));
    setView("overview");
  };
  const openConcept = (id, areaName = area) => {
    if (!id) return;
    setConceptId(id);
    setConceptArea(areaName === "writing" ? "writing" : "library");
  };

  const changeLibraryView = (next) => {
    if (!LIBRARY_VIEWS.includes(next)) return;
    setLibraryView(next);
    writePrefs({ libraryView: next });
  };

  const changeLibraryFilters = (next) => {
    const clean = sanitizeLibraryFilters(next);
    setLibraryFilters(clean);
    writePrefs({ libraryFilters: clean });
  };

  const navigate = (id) => {
    const target = resolveRailTarget(id, { papers, forestId, area });
    if (target.notice) push(target.notice, "info");
    if (target.view === "forest" && target.paperId) {
      if (view === "forest" && forestId === target.paperId) return;
      openForest(target.paperId);
    } else if (target.view === "reader" && target.paperId) {
      openReader(target.paperId);
    } else if (target.view === "library") openLibrary();
    else if (target.view === "writing") openWriting();
    else if (target.view === "papers") openPapers();
    else if (target.view === "graph") openGraph("");
    else openHome();
  };

  const navigateSearch = (result) => {
    if (result.type === "paper") openForest(result.forestId || result.id);
    else if (result.type === "tree") openForest(result.forestId, result.treeId);
    else if (result.type === "node") openForest(result.forestId, result.treeId, result.nodeId);
    else if (result.type === "concept") openConcept(result.conceptId || result.id);
  };

  const rootRef = useRef(null);
  const rootObserverRef = useRef(null);
  const fitRoot = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    const parent = el.parentElement;
    const parentStyle = parent ? window.getComputedStyle(parent) : null;
    const parentFixed = Boolean(parent && parentStyle && parentStyle.height !== "auto" && parent.clientHeight > 0);
    if (parentFixed) {
      el.style.height = "";
      return;
    }
    const viewportH = window.visualViewport?.height || window.innerHeight;
    const top = el.getBoundingClientRect().top;
    el.style.height = `${Math.max(320, Math.round(viewportH - Math.max(0, top)))}px`;
  }, []);
  const attachRoot = useCallback((node) => {
    rootObserverRef.current?.disconnect();
    rootObserverRef.current = null;
    rootRef.current = node;
    if (!node) return;
    requestAnimationFrame(fitRoot);
    const parent = node.parentElement;
    if (parent && typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => fitRoot());
      observer.observe(parent);
      rootObserverRef.current = observer;
    }
  }, [fitRoot]);
  useEffect(() => {
    const onResize = () => fitRoot();
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    const timer = setTimeout(onResize, 80);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      rootObserverRef.current?.disconnect();
    };
  }, [fitRoot]);

  if (boot.loading && !settings) return h(Splash);
  if (!settings) {
    return h(
      "div",
      { className: "pf-root", ref: attachRoot },
      h(
        "div",
        { className: "pf-setup" },
        h(
          "div",
          { className: "pf-setup-card" },
          h(ForestMark, { size: 40 }),
          h("h1", null, "论文森林暂时不可用"),
          h("p", null, boot.error || "无法读取插件设置。"),
          h(Button, { variant: "primary", onClick: load }, "重试"),
        ),
      ),
    );
  }
  if (!settings.configured) {
    return h("div", { className: "pf-root", ref: attachRoot }, h(SetupView, { settings, busy, error: bootError, onConnect: connect, onRetry: load }));
  }

  const readerPaper = papers.find((paper) => paper.id === forestId) || papers[0];
  const fallbackView = area === "writing" ? "writing" : "overview";
  const resolvedView = view === "forest" && !forestId ? fallbackView : view === "reader" && !readerPaper ? fallbackView : view;
  const backToArea = () => setView(area === "writing" ? "writing" : "library");
  let page = null;
  if (resolvedView === "forest") {
    page = h(ForestPage, {
      key: forestId,
      forestId,
      papers,
      area,
      onOpenLibrary: backToArea,
      initialTreeId: treeId,
      initialNodeId: nodeId,
      onSwitchPaper: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenGraph: openGraph,
      onConcept: (id) => openConcept(id, area),
      onBack: backToArea,
    });
  } else if (resolvedView === "library" || resolvedView === "writing") {
    const isWriting = resolvedView === "writing";
    page = h(LibraryPage, {
      mode: resolvedView,
      overview: isWriting ? writingOverview : overview,
      papers: isWriting ? writingPapers : libraryPapers,
      loading: boot.loading,
      error: isWriting ? boot.writingError : boot.error,
      busy,
      viewMode: libraryView,
      onViewMode: changeLibraryView,
      filters: libraryFilters,
      onFilters: changeLibraryFilters,
      onOpenForest: (id) => openForest(id),
      onOpenReader: isWriting ? undefined : openReader,
      onOpenSettings: () => setSettingsOpen(true),
      onRefresh: refresh,
      onUpload: isWriting ? undefined : () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
    });
  } else if (resolvedView === "papers") {
    page = h(PapersPage, {
      papers: libraryPapers,
      root: overview?.root || "",
      currentId: forestId,
      recent,
      onOpenForest: (id) => openForest(id),
      onOpenReader: openReader,
      onOpenGraph: (id) => openGraph(id),
      onRemoveRecent: (id) => setRecent((current) => current.filter((entry) => entry.id !== id)),
      onClearRecent: () => setRecent([]),
      onBrowse: openLibrary,
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
    });
  } else if (resolvedView === "graph") {
    page = h(GraphPage, {
      key: `${graphForest}:${graphScope}`,
      forestId: graphForest,
      forests: papers,
      initialScope: graphScope,
      area,
      onOpenForest: (id) => openForest(id),
      onOpenConcept: (id) => openConcept(id, area),
      onOpenNode: openForest,
    });
  } else if (resolvedView === "reader" && readerPaper) {
    page = h(ReaderPage, {
      papers,
      paperId: readerPaper.id,
      lang,
      area,
      onSelectPaper: (id) => {
        const nextPaper = papers.find((paper) => paper.id === id);
        const nextLang = nextPaper?.sources?.[lang] ? lang : nextPaper?.sources?.zh ? "zh" : nextPaper?.sources?.en ? "en" : lang;
        if (nextLang !== lang) setLang(nextLang);
        setForestId(id);
        recordRecent(id);
        writePrefs({ forestId: id, lang: nextLang });
      },
      onLang: (next) => {
        setLang(next);
        writePrefs({ lang: next });
      },
      onOpenForest: (id) => openForest(id),
    });
  } else {
    page = h(OverviewPage, {
      overview,
      papers: libraryPapers,
      loading: boot.loading,
      error: boot.error,
      busy,
      currentId: forestId,
      recent,
      onOpenForest: (id) => openForest(id),
      onOpenReader: (id) => openReader(id),
      onOpenLibrary: openLibrary,
      onOpenPapers: openPapers,
      onOpenGraph: () => openGraph(""),
      onOpenConcept: (id) => openConcept(id, "library"),
      onOpenSettings: () => setSettingsOpen(true),
      onValidate: () => validate(false),
      onUpload: () => {
        setSettingsFocus("upload");
        setSettingsOpen(true);
      },
      onRefresh: refresh,
    });
  }

  const topbarPaper = resolvedView === "forest" || resolvedView === "reader" ? currentPaper || readerPaper : null;
  const pageBoundaryKey = [resolvedView, area, forestId, graphForest, graphScope, conceptId].join(":");
  return h(
    "div",
    { className: "pf-root", ref: attachRoot },
    h(
      "div",
      { className: "pf-shell" },
      h(Rail, {
        view: resolvedView,
        forestId,
        overview,
        writingOverview,
        area,
        onNavigate: navigate,
        onSearch: () => setSearchOpen(true),
        onSettings: () => {
          setSettingsFocus("");
          setSettingsOpen(true);
        },
        onOpenPapers: openPapers,
      }),
      h(
        "main",
        { className: "pf-main" },
        h(Topbar, {
          view: resolvedView,
          paper: topbarPaper,
          busy,
          onHome: openHome,
          onPaper: topbarPaper ? () => openForest(topbarPaper.id) : null,
          onSearch: () => setSearchOpen(true),
          onRefresh: refresh,
          onSettings: () => {
          setSettingsFocus("");
          setSettingsOpen(true);
        },
        }),
        h(
          "div",
          { className: ["pf-content", resolvedView === "reader" ? "is-reader" : "", resolvedView === "forest" ? "is-forest" : ""].filter(Boolean).join(" "), ref: contentRef },
          h(
            ErrorBoundary,
            {
              key: pageBoundaryKey,
              title: "这个页面暂时无法显示",
              description: "页面渲染时遇到异常。可以重试，或从左侧切换到其他页面继续查看。",
            },
            page,
          ),
        ),
      ),
    ),
    h(SearchOverlay, { open: searchOpen, onClose: () => setSearchOpen(false), papers, area, onNavigate: navigateSearch }),
    h(SettingsDrawer, {
      open: settingsOpen,
      focus: settingsFocus,
      onClose: () => {
        setSettingsOpen(false);
        setSettingsFocus("");
      },
      settings,
      validation,
      busy,
      onSaveRoot: saveRoot,
      onRefresh: refresh,
      onValidate: validate,
      pushToast: push,
    }),
    h(ConceptDrawer, {
      conceptId,
      area: conceptArea,
      onClose: () => setConceptId(""),
      onOpenForest: (id) => {
        setConceptId("");
        if (conceptArea !== area) setArea(conceptArea);
        openForest(id);
      },
      onOpenNode: (fid, tid, nid) => {
        setConceptId("");
        if (conceptArea !== area) setArea(conceptArea);
        openForest(fid, tid, nid);
      },
      onConcept: (id) => openConcept(id, conceptArea),
    }),
    h(ToastStack, { toasts, onDismiss: dismiss }),
  );
}

function PaperForestPanel() {
  return h(
    ErrorBoundary,
    {
      title: "论文森林界面遇到错误",
      description: "界面渲染被中断，其他功能不受影响。重新加载即可恢复。",
      resetLabel: "重新加载界面",
      onReset: () => {
        if (typeof window !== "undefined") window.location.reload();
      },
    },
    h(PaperForestPanelInner),
  );
}

const inject = ["slots"];

function PaperForestSettingsEmblem() {
  return h(
    "span",
    { className: "pf-settings-emblem", role: "img", "aria-label": "我的徽记" },
    h("img", { src: EMBLEM_URL, alt: "", draggable: false }),
  );
}

function GuideStep(number, title, text) {
  return h(
    "li",
    { className: "pf-settings-step" },
    h("span", { className: "pf-settings-step-num" }, String(number)),
    h(
      "div",
      { className: "pf-settings-step-copy" },
      h("strong", { className: "pf-settings-step-title" }, title),
      h("p", { className: "pf-settings-step-text" }, text),
    ),
  );
}

function PaperForestSettingsPage() {
  return h(
    "div",
    { className: "pf-settings-page" },
    h(
      "header",
      { className: "pf-settings-header" },
      h(
        "div",
        { className: "pf-settings-head-copy" },
        h("h2", { className: "pf-settings-title" }, "论文森林"),
        h("p", { className: "pf-settings-lede" }, "把一篇论文，长成一片可以漫游的森林。"),
      ),
      PaperForestSettingsEmblem(),
    ),
    h(
      "section",
      { className: "pf-settings-card" },
      h("h3", { className: "pf-settings-card-title" }, "从这里开始"),
      h(
        "p",
        { className: "pf-settings-card-intro" },
        "插件直接接管 paper2forest 的展示层，不需要单独启动服务。",
      ),
      h(
        "ol",
        { className: "pf-settings-steps" },
        GuideStep(
          1,
          "选择论文库根目录",
          "打开论文森林界面里的「设置」，选择论文库根目录；目录应包含 dirs.json，或 references/researches、references/surveys。",
        ),
        GuideStep(
          2,
          "在森林里浏览",
          "从左侧栏进入「论文森林」，在概览、论文面板、论文库、森林、概念网络和精读之间切换。",
        ),
        GuideStep(
          3,
          "搜索与校验",
          "按 Ctrl K 搜索论文、结构树、节点和概念；交付前运行一次校验，把报告里的问题修正。",
        ),
      ),
    ),
    h(
      "div",
      { className: "pf-settings-note" },
      h("span", { className: "pf-settings-note-mark", "aria-hidden": "true" }, "i"),
      h(
        "p",
        { className: "pf-settings-note-text" },
        "论文写作区位于 <libraryRoot>/writing/，与论文库在列表、森林、概念网络、搜索和校验中分区隔离，不会混在一起。",
      ),
    ),
  );
}

function PaperForestBundleSettings(props) {
  const subject = props && props.subject;
  if (
    !subject ||
    subject.kind !== "bundle" ||
    !subject.pkg ||
    subject.pkg.name !== "@kittensleepwalk/dsh-paper-forest"
  ) {
    return null;
  }
  return PaperForestSettingsPage();
}

function apply(ctx) {
  if (typeof document !== "undefined") {
    let style = document.querySelector("style[data-dsh-paper-forest]");
    if (!style) {
      style = document.createElement("style");
      style.dataset.dshPaperForest = "true";
      document.head.appendChild(style);
    }
    if (style.textContent !== __CSS__) style.textContent = __CSS__;
  }
  const slots = ctx.slots;
  if (!slots) return;
  ctx.effect(() => {
    const dispose = slots.inject("main", () => slots.register({ name: "main", key: PANEL_ID }, PaperForestPanel));
    return () => dispose?.();
  });
  ctx.effect(() => {
    const dispose = slots.inject("sidebar.panellist", () =>
      slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 3, label: () => "论文森林" }, ForestNavIcon),
    );
    return () => dispose?.();
  });
  ctx.effect(() => {
    const dispose = slots.inject("plugins.bundle.settings", () =>
      slots.register(
        { name: "plugins.bundle.settings", id: "dsh-paper-forest-settings", order: 144 },
        PaperForestBundleSettings,
      ),
    );
    return () => dispose?.();
  });
}

exports.PaperForestPanel = PaperForestPanel;
exports.PaperForestSettingsPage = PaperForestSettingsPage;
exports.PaperForestBundleSettings = PaperForestBundleSettings;
exports.apply = apply;
exports.inject = inject;

},
"src/client/components.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const __default_ReactDOM = __interop(__require("react-dom"));
const ReactDOM = __default_ReactDOM.default ?? __default_ReactDOM;
const { IconClose, IconSearch, IconSpark } = __require("src/client/icons.js");
const { renderMarkdown } = __require("src/client/markdown.js");

const h = React.createElement;

function cx(...values) {
  return values.filter(Boolean).join(" ");
}

function useResource(loader, deps) {
  const [state, setState] = React.useState({ loading: true, data: null, error: "" });
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    Promise.resolve()
      .then(loader)
      .then((data) => {
        if (alive) setState({ loading: false, data, error: "" });
      })
      .catch((error) => {
        if (alive) setState({ loading: false, data: null, error: error?.message || String(error) });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = React.useCallback(() => setTick((value) => value + 1), []);
  return { ...state, reload };
}

function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN").format(Number(value) || 0);
}

function timeAgo(value) {
  if (!value) return "未记录";
  const time = typeof value === "number" ? value : Date.parse(value);
  if (!Number.isFinite(time)) return "未记录";
  const diff = Date.now() - time;
  if (diff < 60_000) return "刚刚";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  if (diff < 2_592_000_000) return `${Math.floor(diff / 86_400_000)} 天前`;
  return new Date(time).toLocaleDateString("zh-CN", { year: "numeric", month: "short", day: "numeric" });
}

function basename(path) {
  return String(path || "").split(/[\\/]/).filter(Boolean).pop() || "";
}

function Spinner({ size = 16, label = "加载中" }) {
  return h(
    "span",
    { className: "pf-spinner", role: "status", "aria-label": label, style: { width: size, height: size } },
    h("span", { className: "pf-spinner-ring" }),
  );
}

function Button({
  variant = "secondary",
  size = "md",
  icon = null,
  trailing = null,
  loading = false,
  className = "",
  children,
  ...rest
}) {
  return h(
    "button",
    {
      type: "button",
      ...rest,
      className: cx("pf-btn", `pf-btn-${variant}`, `pf-btn-${size}`, loading && "is-loading", className),
      disabled: rest.disabled || loading,
    },
    loading ? h(Spinner, { size: 14 }) : icon,
    children ? h("span", { className: "pf-btn-label" }, children) : null,
    trailing,
  );
}

function IconButton({ label, icon, size = "md", className = "", ...rest }) {
  return h(
    "button",
    {
      type: "button",
      ...rest,
      className: cx("pf-icon-btn", `pf-icon-btn-${size}`, className),
      "aria-label": label,
      title: label,
    },
    icon,
  );
}

function Pill({ tone = "neutral", icon = null, children, className = "", ...rest }) {
  return h(
    "span",
    { ...rest, className: cx("pf-pill", `pf-pill-${tone}`, rest.onClick && "pf-pill-is-clickable", className) },
    icon,
    children,
  );
}

function EmptyState({ icon = h(IconSpark, { size: 26 }), title, description, action = null, compact = false }) {
  return h(
    "div",
    { className: cx("pf-empty", compact && "is-compact") },
    h("div", { className: "pf-empty-icon" }, icon),
    h("h3", null, title),
    description ? h("p", null, description) : null,
    action ? h("div", { className: "pf-empty-action" }, action) : null,
  );
}

function ErrorState({ title = "出了点问题", description, action = null }) {
  return h(EmptyState, {
    title,
    description,
    icon: h("span", { className: "pf-empty-glyph" }, "!"),
    action,
  });
}

function StatCard({ label, value, suffix = "", icon = null, tone = "green", hint = "" }) {
  return h(
    "div",
    { className: cx("pf-stat", `pf-stat-${tone}`) },
    h("div", { className: "pf-stat-top" }, h("span", { className: "pf-stat-label" }, label), icon),
    h(
      "div",
      { className: "pf-stat-value" },
      h("strong", null, value),
      suffix ? h("span", null, suffix) : null,
    ),
    hint ? h("p", { className: "pf-stat-hint" }, hint) : null,
  );
}

function Segmented({ options, value, onChange, size = "md", ariaLabel = "" }) {
  return h(
    "div",
    { className: cx("pf-segmented", `pf-segmented-${size}`), role: "tablist", "aria-label": ariaLabel },
    options.map((option) =>
      h(
        "button",
        {
          key: option.value,
          type: "button",
          role: "tab",
          "aria-selected": value === option.value,
          className: value === option.value ? "is-active" : "",
          onClick: () => onChange(option.value),
          title: option.title || option.label,
        },
        option.icon,
        h("span", null, option.label),
      ),
    ),
  );
}

function SectionTitle({ eyebrow, title, description, actions = null }) {
  return h(
    "div",
    { className: "pf-section-title" },
    h(
      "div",
      null,
      eyebrow ? h("span", { className: "pf-eyebrow" }, eyebrow) : null,
      h("h2", null, title),
      description ? h("p", null, description) : null,
    ),
    actions ? h("div", { className: "pf-section-actions" }, actions) : null,
  );
}

function Markdown({ content, baseDir = "", className = "", area = "" }) {
  const html = React.useMemo(() => renderMarkdown(content || "", baseDir, area), [content, baseDir, area]);
  return h("div", { className: cx("pf-markdown", className), dangerouslySetInnerHTML: { __html: html } });
}

// 弹层必须挂进 .pf-root 才能继承 --pf-* 主题变量（portal 到 body 会让背景/边框变量失效）。
function portalTarget() {
  if (typeof document === "undefined") return null;
  return document.querySelector(".pf-root") || document.body;
}

function Modal({ open, onClose, title, subtitle = "", width = 720, children, footer = null, flush = false, bare = false }) {
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return ReactDOM.createPortal(
    h(
      "div",
      { className: "pf-overlay", role: "presentation", onMouseDown: (event) => event.target === event.currentTarget && onClose?.() },
      h(
        "div",
        { className: cx("pf-modal", flush && "is-flush", bare && "is-bare"), role: "dialog", "aria-modal": "true", "aria-label": title, style: { maxWidth: width } },
        bare
          ? null
          : h(
              "header",
              { className: "pf-modal-head" },
              h(
                "div",
                null,
                h("h2", null, title),
                subtitle ? h("p", null, subtitle) : null,
              ),
              h(IconButton, { label: "关闭", icon: h(IconClose, { size: 18 }), onClick: onClose }),
            ),
        h("div", { className: "pf-modal-body" }, children),
        footer ? h("footer", { className: "pf-modal-foot" }, footer) : null,
      ),
    ),
    portalTarget(),
  );
}

function Drawer({ open, onClose, title, subtitle = "", children, footer = null, width = 440 }) {
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return ReactDOM.createPortal(
    h(
      "div",
      { className: "pf-overlay pf-overlay-drawer", role: "presentation", onMouseDown: (event) => event.target === event.currentTarget && onClose?.() },
      h(
        "aside",
        { className: "pf-drawer", role: "dialog", "aria-modal": "true", "aria-label": title, style: { width } },
        h(
          "header",
          { className: "pf-drawer-head" },
          h("div", null, h("h2", null, title), subtitle ? h("p", null, subtitle) : null),
          h(IconButton, { label: "关闭", icon: h(IconClose, { size: 18 }), onClick: onClose }),
        ),
        h("div", { className: "pf-drawer-body" }, children),
        footer ? h("footer", { className: "pf-drawer-foot" }, footer) : null,
      ),
    ),
    portalTarget(),
  );
}

function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return h(
    "div",
    { className: "pf-toasts", role: "status", "aria-live": "polite" },
    toasts.map((toast) =>
      h(
        "div",
        { key: toast.id, className: cx("pf-toast", `pf-toast-${toast.tone || "info"}`) },
        h("span", { className: "pf-toast-dot" }),
        h("div", { className: "pf-toast-text" }, toast.message),
        h(IconButton, { label: "关闭提示", icon: h(IconClose, { size: 14 }), size: "sm", onClick: () => onDismiss(toast.id) }),
      ),
    ),
  );
}

function SearchField({ value, onChange, placeholder = "搜索论文、节点、概念…", autoFocus = false, onKeyDown = null, size = "md" }) {
  return h(
    "label",
    { className: cx("pf-search-field", `pf-search-field-${size}`) },
    h(IconSearch, { size: 17 }),
    h("input", {
      value,
      onChange: (event) => onChange(event.target.value),
      placeholder,
      autoFocus,
      onKeyDown,
      spellCheck: false,
      "aria-label": placeholder,
    }),
    value
      ? h(IconButton, {
          label: "清除",
          icon: h(IconClose, { size: 14 }),
          size: "sm",
          onClick: () => onChange(""),
        })
      : null,
  );
}

function KindBadge({ kind }) {
  const label = kind === "survey" ? "综述" : kind === "concept" ? "概念" : kind === "tree" ? "结构树" : "研究";
  return h("span", { className: cx("pf-kind", `pf-kind-${kind}`) }, label);
}

exports.cx = cx;
exports.useResource = useResource;
exports.formatNumber = formatNumber;
exports.timeAgo = timeAgo;
exports.basename = basename;
exports.Spinner = Spinner;
exports.Button = Button;
exports.IconButton = IconButton;
exports.Pill = Pill;
exports.EmptyState = EmptyState;
exports.ErrorState = ErrorState;
exports.StatCard = StatCard;
exports.Segmented = Segmented;
exports.SectionTitle = SectionTitle;
exports.Markdown = Markdown;
exports.Modal = Modal;
exports.Drawer = Drawer;
exports.ToastStack = ToastStack;
exports.SearchField = SearchField;
exports.KindBadge = KindBadge;

},
"src/client/icons.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;

function make(paths, options = {}) {
  return function Icon({ size = 18, className = "", strokeWidth = 1.8 }) {
    return React.createElement(
      "svg",
      {
        viewBox: "0 0 24 24",
        width: size,
        height: size,
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
        "aria-hidden": "true",
      },
      paths.map((d, index) => React.createElement("path", { key: index, d })),
    );
  };
}

const IconSearch = make(["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "m21 21-4.35-4.35"]);
const IconRefresh = make([
  "M20 11a8 8 0 0 0-14.9-4M4 4v5h5",
  "M4 13a8 8 0 0 0 14.9 4M20 20v-5h-5",
]);
const IconGraph = make([
  "M5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  "m6.8 5.6 10.4 1.8M6.1 7.4l4.4 9.8M17.6 9.2l-4.4 7.7",
]);
const IconSettings = make([
  "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  "M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.1.4.46.86 1.56 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z",
]);
const IconBook = make([
  "M4 19.5A2.5 2.5 0 0 1 6.5 17H20",
  "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z",
  "M8 7h8M8 11h6",
]);
const IconBack = make(["m15 18-6-6 6-6"]);
const IconClose = make(["M18 6 6 18M6 6l12 12"]);
const IconPlus = make(["M12 5v14M5 12h14"]);
const IconMinus = make(["M5 12h14"]);
const IconFit = make(["M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"]);
const IconChevronDown = make(["m6 9 6 6 6-6"]);
const IconChevronRight = make(["m9 18 6-6-6-6"]);
const IconFolder = make([
  "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z",
]);
const IconCheck = make(["m20 6-11 11-5-5"]);
const IconAlert = make(["M12 9v4M12 17h.01", "M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"]);
const IconUpload = make(["M12 16V4M7 9l5-5 5 5", "M20 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"]);
const IconExternal = make(["M14 3h7v7M21 3l-9 9", "M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"]);
const IconPen = make(["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"]);
const IconSpark = make([
  "m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z",
  "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
]);
const IconTree = make([
  "M12 22v-7",
  "M12 15a5 5 0 0 0 5-5V4H7v6a5 5 0 0 0 5 5Z",
  "M9 4V2M15 4V2",
]);
const IconReader = make([
  "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z",
  "M8 7h8M8 11h8M8 15h5",
]);
const IconCopy = make([
  "M9 9h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2Z",
  "M5 15H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1",
]);
const IconGlobe = make([
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
  "M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
]);
const IconInfo = make(["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 11v5M12 8h.01"]);
const IconDownload = make(["M12 3v12M7 10l5 5 5-5", "M3 21h18"]);
const IconCards = make(["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"]);
const IconList = make(["M4 6h16", "M4 12h16", "M4 18h16"]);
const IconColumns = make(["M4 5h4v14H4z", "M10 5h4v14h-4z", "M16 5h4v14h-4z"]);
const IconClock = make(["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 7.5V12l3 2"]);
const IconTrash = make(["M4 7h16", "M9 7V4.5h6V7", "M6.5 7l.9 13h9.2l.9-13", "M10 11v6M14 11v6"]);
const IconArrowRight = make(["M4 12h15", "m13 6 6 6-6 6"]);

function ForestMark({ size = 26, className = "" }) {
  return React.createElement(
    "svg",
    {
      viewBox: "0 0 32 32",
      width: size,
      height: size,
      fill: "none",
      className,
      "aria-hidden": "true",
    },
    React.createElement("rect", { x: 1, y: 1, width: 30, height: 30, rx: 9, fill: "currentColor", opacity: 0.1 }),
    React.createElement("path", {
      d: "M9 24V10.5c0-.8.7-1.5 1.5-1.5H16v15H9Z",
      fill: "currentColor",
      opacity: 0.92,
    }),
    React.createElement("path", { d: "M16 24V9h5.5c.8 0 1.5.7 1.5 1.5V24h-7Z", fill: "currentColor", opacity: 0.55 }),
    React.createElement("path", { d: "M16 9v15", stroke: "var(--pf-bg, #fff)", strokeWidth: 1.3 }),
    React.createElement("path", {
      d: "M11.4 13.5h2.4M11.4 16.5h2.4M11.4 19.5h2.4",
      stroke: "var(--pf-bg, #fff)",
      strokeWidth: 1.2,
      strokeLinecap: "round",
      opacity: 0.8,
    }),
    React.createElement("circle", { cx: 20.5, cy: 15.5, r: 4.2, stroke: "currentColor", strokeWidth: 1.1, opacity: 0.55 }),
  );
}

exports.ForestMark = ForestMark;
exports.IconSearch = IconSearch;
exports.IconRefresh = IconRefresh;
exports.IconGraph = IconGraph;
exports.IconSettings = IconSettings;
exports.IconBook = IconBook;
exports.IconBack = IconBack;
exports.IconClose = IconClose;
exports.IconPlus = IconPlus;
exports.IconMinus = IconMinus;
exports.IconFit = IconFit;
exports.IconChevronDown = IconChevronDown;
exports.IconChevronRight = IconChevronRight;
exports.IconFolder = IconFolder;
exports.IconCheck = IconCheck;
exports.IconAlert = IconAlert;
exports.IconUpload = IconUpload;
exports.IconExternal = IconExternal;
exports.IconPen = IconPen;
exports.IconSpark = IconSpark;
exports.IconTree = IconTree;
exports.IconReader = IconReader;
exports.IconCopy = IconCopy;
exports.IconGlobe = IconGlobe;
exports.IconInfo = IconInfo;
exports.IconDownload = IconDownload;
exports.IconCards = IconCards;
exports.IconList = IconList;
exports.IconColumns = IconColumns;
exports.IconClock = IconClock;
exports.IconTrash = IconTrash;
exports.IconArrowRight = IconArrowRight;

},
"src/client/markdown.js": function (module, exports, __require) {
const { fileUrl } = __require("src/client/http.js");
const { renderTex } = __require("src/client/tex.js");

const CODE_MARK = "\u0001";
const MATH_MARK = "\u0002";

function isLikelyTex(value) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  if (text.length > 600) return false;
  if (/\s/.test(text)) return /\\/.test(text);
  if (text.length > 80) return false;
  if (/[A-Za-z]/.test(text)) return true;
  return /[\\^_{}]/.test(text) || /[α-ωΑ-Ω∑∫√≤≥≠≈∞∂∇]/.test(text);
}

function renderInlineMath(value) {
  const tex = String(value ?? "").trim();
  return `<span class="pf-math-inline">${renderTex(tex)}</span>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function posixJoin(base, target) {
  const parts = String(base || "")
    .split("/")
    .filter(Boolean);
  for (const part of String(target).split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function isExternal(url) {
  return /^(?:https?:|data:|mailto:|tel:|file:)/i.test(url) || url.startsWith("//");
}

function safeHref(url) {
  const value = String(url ?? "").trim();
  if (!value) return "#";
  if (/^(?:javascript|vbscript):/i.test(value)) return "#";
  return value;
}

function resolveAsset(src, baseDir, area = "") {
  const raw = decodeEntities(String(src ?? "").trim());
  if (!raw) return "";
  if (isExternal(raw)) return raw;
  if (raw.startsWith("/")) return fileUrl(raw.replace(/^\/+/, ""), false, area);
  return fileUrl(posixJoin(baseDir, raw), false, area);
}

function inline(text, baseDir, area = "") {
  const maths = [];
  let raw = String(text ?? "");
  raw = raw.replace(/\\\(([\s\S]+?)\\\)/g, (_match, tex) => {
    maths.push(tex);
    return `${MATH_MARK}${maths.length - 1}${MATH_MARK}`;
  });
  raw = raw.replace(/\$([^$\n]+?)\$/g, (match, tex) => {
    if (!isLikelyTex(tex)) return match;
    maths.push(tex);
    return `${MATH_MARK}${maths.length - 1}${MATH_MARK}`;
  });
  let value = escapeHtml(raw);
  const codes = [];
  value = value.replace(/`([^`]+)`/g, (_match, code) => {
    codes.push(code);
    return `${CODE_MARK}${codes.length - 1}${CODE_MARK}`;
  });
  value = value.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_match, alt, src) =>
      `<img src="${escapeAttr(resolveAsset(src, baseDir, area))}" alt="${alt}" loading="lazy" decoding="async" />`,
  );
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, href) => {
    const resolved = isExternal(href) || href.startsWith("#") ? href : fileUrl(posixJoin(baseDir, href), false, area);
    const target = isExternal(resolved) ? ' target="_blank" rel="noreferrer"' : "";
    return `<a href="${escapeAttr(safeHref(resolved))}"${target}>${label}</a>`;
  });
  value = value.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
  value = value.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
  value = value.replace(/==([^=\n]+)==/g, '<mark class="pf-mark">$1</mark>');
  value = value.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  value = value.replace(/\[( |x|X)\]\s*/g, (_match, mark) => {
    const checked = mark.toLowerCase() === "x";
    return `<span class="pf-task ${checked ? "is-done" : ""}" role="img" aria-label="${checked ? "已完成" : "未完成"}">${checked ? "☑" : "☐"}</span>`;
  });
  value = value.replace(new RegExp(`${CODE_MARK}(\\d+)${CODE_MARK}`, "g"), (_match, index) => {
    const code = codes[Number(index)] ?? "";
    return `<code>${code}</code>`;
  });
  value = value.replace(new RegExp(`${MATH_MARK}(\\d+)${MATH_MARK}`, "g"), (_match, index) => {
    const tex = maths[Number(index)] ?? "";
    return renderInlineMath(tex);
  });
  return value;
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);
}

function splitRow(line) {
  let text = line.trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  return text.split("|").map((cell) => cell.trim());
}

function renderTable(lines, start, baseDir, area = "") {
  const header = splitRow(lines[start]);
  const aligns = splitRow(lines[start + 1]).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return "";
  });
  const rows = [];
  let i = start + 2;
  while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
    rows.push(splitRow(lines[i]));
    i += 1;
  }
  const headHtml = header
    .map((cell, index) => {
      const align = aligns[index] ? ` style="text-align:${aligns[index]}"` : "";
      return `<th${align}>${inline(cell, baseDir, area)}</th>`;
    })
    .join("");
  const bodyHtml = rows
    .map((row) => {
      const cells = header
        .map((_cell, index) => {
          const align = aligns[index] ? ` style="text-align:${aligns[index]}"` : "";
          return `<td${align}>${inline(row[index] ?? "", baseDir, area)}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  return {
    html: `<div class="pf-table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    next: i,
  };
}

function startsBlock(line, nextLine) {
  if (/^```/.test(line)) return true;
  if (/^#{1,6}\s+/.test(line)) return true;
  if (/^>\s?/.test(line)) return true;
  if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) return true;
  if (/^\s*(?:\*\s*){3,}$/.test(line) || /^\s*(?:-\s*){3,}$/.test(line) || /^\s*(?:_\s*){3,}$/.test(line)) return true;
  if (line.includes("|") && nextLine && isTableSeparator(nextLine)) return true;
  return false;
}

function renderMarkdownInner(markdown, baseDir = "", area = "") {
  const lines = String(markdown ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const out = [];
  const headingSeen = new Map();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^```/.test(line)) {
      const language = line.replace(/^```/, "").trim();
      i += 1;
      const buffer = [];
      while (i < lines.length && !/^```/.test(lines[i])) {
        buffer.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      out.push(
        `<pre class="pf-code"><code${language ? ` class="language-${escapeAttr(language)}"` : ""}>${escapeHtml(buffer.join("\n"))}</code></pre>`,
      );
      continue;
    }
    const trimmedLine = line.trim();
    const mathOpen = trimmedLine.startsWith("$$") ? "$$" : trimmedLine.startsWith("\\[") ? "\\]" : null;
    if (mathOpen) {
      let body = "";
      if (trimmedLine.length > 2 && trimmedLine.endsWith(mathOpen)) {
        body = trimmedLine.slice(2, -2);
        i += 1;
      } else {
        const parts = [trimmedLine.slice(2)];
        i += 1;
        while (i < lines.length && lines[i].trim() !== mathOpen) {
          parts.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        body = parts.join("\n");
      }
      out.push(`<div class="pf-math-block" role="math">${renderTex(body, { display: true })}</div>`);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const base = slugify(heading[2]);
      const count = headingSeen.get(base) ?? 0;
      headingSeen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count}`;
      out.push(`<h${level} id="${escapeAttr(id)}">${inline(heading[2], baseDir, area)}</h${level}>`);
      i += 1;
      continue;
    }
    if (/^\s*(?:\*\s*){3,}$/.test(line) || /^\s*(?:-\s*){3,}$/.test(line) || /^\s*(?:_\s*){3,}$/.test(line)) {
      out.push("<hr />");
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buffer = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buffer.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      out.push(`<blockquote>${buffer.map((item) => `<p>${inline(item, baseDir, area)}</p>`).join("")}</blockquote>`);
      continue;
    }
    if (line.includes("|") && isTableSeparator(lines[i + 1] ?? "")) {
      const table = renderTable(lines, i, baseDir, area);
      out.push(table.html);
      i = table.next;
      continue;
    }
    if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-*+]|\d+\.)\s+/, ""));
        i += 1;
      }
      const body = items.map((item) => `<li>${inline(item, baseDir, area)}</li>`).join("");
      out.push(ordered ? `<ol>${body}</ol>` : `<ul>${body}</ul>`);
      continue;
    }
    const paragraph = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    out.push(`<p>${paragraph.map((item) => inline(item, baseDir, area)).join("<br />")}</p>`);
  }
  return out.join("\n");
}

/**
 * Markdown 渲染的最后一道兜底：任何异常都退回转义后的纯文本，
 * 不让一篇格式异常的内容把整个页面渲染打挂。
 */
function renderMarkdown(markdown, baseDir = "", area = "") {
  try {
    return renderMarkdownInner(markdown, baseDir, area);
  } catch (error) {
    const message = error?.message || String(error);
    return `<pre class="pf-md-fallback" title="${escapeAttr(message)}">${escapeHtml(markdown ?? "")}</pre>`;
  }
}

function stripFrontmatter(text) {
  const raw = String(text ?? "").replace(/^\uFEFF/, "");
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) return raw;
  const normalized = raw.replace(/\r\n?/g, "\n");
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return raw;
  return normalized.slice(end + 5).replace(/^\n/, "");
}

function plainInline(text) {
  return String(text ?? "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_~`#>]/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(text) {
  const value = plainInline(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return value || "section";
}

function extractHeadings(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n?/g, "\n").split("\n");
  const headings = [];
  const seen = new Map();
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^(#{1,4})\s+(.*)$/);
    if (!match) continue;
    const text = plainInline(match[2]);
    if (!text) continue;
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    headings.push({
      level: match[1].length,
      text,
      id: count === 0 ? base : `${base}-${count}`,
    });
  }
  return headings;
}

/**
 * Split a document's leading H1 title from its body.
 * Only inspects the title zone: the first 3 non-empty lines, stopping at
 * any H2+ heading or code fence so section headings are never touched.
 */
function splitLeadingTitle(content) {
  const original = String(content ?? "");
  const lines = original.replace(/\r\n?/g, "\n").split("\n");
  let nonEmpty = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) continue;
    if (/^\s{0,3}(?:```|~~~)/.test(line)) break;
    const h1 = line.match(/^\s{0,3}#\s+(.*?)\s*#*\s*$/);
    if (h1) {
      const title = h1[1].trim();
      if (!title) break;
      const rest = [...lines.slice(0, index), ...lines.slice(index + 1)]
        .join("\n")
        .replace(/^\s*\n+/, "");
      return { title, content: rest };
    }
    if (/^\s{0,3}#{2,6}\s+/.test(line)) break;
    nonEmpty += 1;
    if (nonEmpty >= 3) break;
  }
  return { title: "", content: original };
}

function plainText(markdown, max = 160) {
  const text = String(markdown ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

exports.escapeHtml = escapeHtml;
exports.renderMarkdown = renderMarkdown;
exports.stripFrontmatter = stripFrontmatter;
exports.slugify = slugify;
exports.extractHeadings = extractHeadings;
exports.splitLeadingTitle = splitLeadingTitle;
exports.plainText = plainText;

},
"src/client/http.js": function (module, exports, __require) {
const API_BASE = "/paper-forest/api";

function withArea(route, area) {
  if (area !== "writing") return route;
  const [base, query = ""] = route.split("?");
  if (/(?:^|&)area=/.test(query)) return route;
  return `${base}?${query ? `${query}&` : ""}area=writing`;
}

async function api(path, options = {}) {
  // 调用方有的写 "overview"、有的写 "/overview"，统一补斜杠，
  // 否则会拼成 /paper-forest/api/overview 这种 404。
  const route = withArea(path.startsWith("/") ? path : `/${path}`, options.area);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout ?? 30000);
  const headers = { accept: "application/json", ...(options.headers ?? {}) };
  const init = {
    method: options.method ?? "GET",
    headers,
    signal: controller.signal,
  };
  if (options.json !== undefined) {
    init.method = options.method ?? "POST";
    init.body = JSON.stringify(options.json);
    headers["content-type"] = "application/json";
  }
  try {
    const response = await fetch(`${API_BASE}${route}`, init);
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(`接口返回了非 JSON 内容（HTTP ${response.status}）`);
    }
    if (!response.ok) {
      throw new Error(data?.reason || `请求失败（HTTP ${response.status}）`);
    }
    if (data?.ok === false && !options.allowNotOk) {
      throw new Error(data?.reason || "请求失败");
    }
    return data;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("请求超时，请稍后重试");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function fileUrl(path, download = false, area = "") {
  if (!path) return "";
  if (/^(?:https?:|data:)/i.test(path)) return path;
  const params = new URLSearchParams({ path: String(path) });
  if (download) params.set("download", "1");
  if (area === "writing") params.set("area", "writing");
  return `${API_BASE}/file?${params.toString()}`;
}

function uploadUrl(name) {
  return `${API_BASE}/upload?name=${encodeURIComponent(name)}`;
}

exports.api = api;
exports.fileUrl = fileUrl;
exports.uploadUrl = uploadUrl;

},
"src/client/tex.js": function (module, exports, __require) {
// 轻量 LaTeX 渲染器：把论文源文件里的公式解析成可读的 HTML 排版。
// 不依赖外部库（DSH 客户端受 CSP 限制，无法加载 CDN 脚本），覆盖论文里最常见
// 的写法：分式、根式、上下标、大型运算符、\left/\right、矩阵/array/cases/aligned、
// 希腊字母与常用运算符、\mathbb/\mathbf/\mathcal/\mathrm/\text 等。
// 输出只由本模块拼接，所有文本都经过 HTML 转义。

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const GREEK = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
  lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", omicron: "ο", pi: "π", varpi: "ϖ",
  rho: "ρ", varrho: "ϱ", sigma: "σ", varsigma: "ς", tau: "τ", upsilon: "υ",
  phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
  Sigma: "Σ", Upsilon: "Υ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};

const SYMBOLS = {
  cdot: "·", times: "×", div: "÷", pm: "±", mp: "∓", ast: "∗", star: "⋆",
  circ: "∘", bullet: "•", oplus: "⊕", otimes: "⊗", odot: "⊙",
  le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈",
  equiv: "≡", sim: "∼", simeq: "≃", cong: "≅", propto: "∝", lt: "<", gt: ">",
  ll: "≪", gg: "≫", prec: "≺", succ: "≻", perp: "⊥", parallel: "∥",
  in: "∈", notin: "∉", ni: "∋", subset: "⊂", supset: "⊃", subseteq: "⊆",
  supseteq: "⊇", cup: "∪", cap: "∩", setminus: "∖", emptyset: "∅",
  varnothing: "∅", complement: "∁",
  to: "→", rightarrow: "→", leftarrow: "←", leftrightarrow: "↔",
  Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", mapsto: "↦",
  longrightarrow: "⟶", longleftarrow: "⟵", uparrow: "↑", downarrow: "↓",
  forall: "∀", exists: "∃", nexists: "∄", neg: "¬", land: "∧", lor: "∨",
  infty: "∞", partial: "∂", nabla: "∇", angle: "∠", triangle: "△",
  ell: "ℓ", hbar: "ℏ", Re: "ℜ", Im: "ℑ", aleph: "ℵ", prime: "′",
  therefore: "∴", because: "∵", mid: "|", nmid: "∤", vert: "|", Vert: "‖",
  lVert: "‖", rVert: "‖", lvert: "|", rvert: "|", langle: "⟨", rangle: "⟩",
  lbrace: "{", rbrace: "}", lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉",
  ldots: "…", dots: "…", cdots: "⋯", vdots: "⋮", ddots: "⋱", colon: ":",
  top: "⊤", bot: "⊥", bigoplus: "⨁", bigotimes: "⨂", bigodot: "⨀",
  bigvee: "⋁", bigwedge: "⋀",
  checkmark: "✓", Box: "□", square: "□", dagger: "†", ddagger: "‡",
  percent: "%", degree: "°", S: "§", P: "¶", copyright: "©", pounds: "£",
};

const FUNCTIONS = new Set([
  "log", "ln", "lg", "exp", "sin", "cos", "tan", "cot", "sec", "csc",
  "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "coth",
  "max", "min", "sup", "inf", "lim", "liminf", "limsup", "arg", "det",
  "dim", "ker", "deg", "gcd", "hom", "Pr", "mod", "bmod", "pmod", "argmax", "argmin",
]);

const BIG_OPS = new Set(["sum", "prod", "coprod", "int", "iint", "iiint", "oint", "bigcup", "bigcap", "bigoplus", "bigotimes"]);

const BIG_GLYPHS = {
  sum: "∑", prod: "∏", coprod: "∐", int: "∫", iint: "∬", iiint: "∭", oint: "∮",
  bigcup: "⋃", bigcap: "⋂", bigoplus: "⨁", bigotimes: "⨂",
};

const SPACES = {
  ",": "0.17em", ":": "0.22em", ";": "0.28em", "!": "-0.17em",
  quad: "1em", qquad: "2em", enspace: "0.5em", thinspace: "0.17em", " ": "0.28em",
};

const DELIMS = {
  "(": "(", ")": ")", "[": "[", "]": "]", "|": "|", ".": "",
  "\\{": "{", "\\}": "}", "\\|": "‖", "\\lVert": "‖", "\\rVert": "‖",
  "\\langle": "⟨", "\\rangle": "⟩", "\\lfloor": "⌊", "\\rfloor": "⌋",
  "\\lceil": "⌈", "\\rceil": "⌉", "\\lbrace": "{", "\\rbrace": "}",
  "<": "⟨", ">": "⟩",
};

// 解析必须对任何输入都在有界步数内结束：坏公式宁可退化成源码文本，也不能卡死渲染。
const MAX_TEX_CHARS = 50000;
const MAX_PARSE_DEPTH = 64;

function delimChar(raw) {
  if (!raw) return "";
  if (raw === ".") return "";
  if (DELIMS[raw] !== undefined) return DELIMS[raw];
  return raw.replace(/^\\/, "");
}

// ── 词法 ───────────────────────────────────────────────────────────────
function tokenize(source) {
  const text = String(source ?? "");
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      let j = i + 1;
      if (j >= text.length) {
        i += 1;
        continue;
      }
      if (/[a-zA-Z]/.test(text[j])) {
        while (j < text.length && /[a-zA-Z]/.test(text[j])) j += 1;
        const name = text.slice(i + 1, j);
        if (name === "\\") tokens.push({ type: "newline" });
        else tokens.push({ type: "cmd", name });
        i = j;
        continue;
      }
      const sym = text[j];
      if (sym === "\\") {
        tokens.push({ type: "newline" });
        i += 2;
        continue;
      }
      if (sym === "{" || sym === "}" || sym === "|") tokens.push({ type: "cmd", name: `\\${sym}`, raw: true });
      else if (/[,;:!]/.test(sym)) tokens.push({ type: "cmd", name: sym });
      else tokens.push({ type: "cmd", name: sym });
      i += 2;
      continue;
    }
    if (ch === "&") {
      tokens.push({ type: "amp" });
      i += 1;
      continue;
    }
    if (ch === "{") {
      tokens.push({ type: "open" });
      i += 1;
      continue;
    }
    if (ch === "}") {
      tokens.push({ type: "close" });
      i += 1;
      continue;
    }
    if (ch === "_") {
      tokens.push({ type: "sub" });
      i += 1;
      continue;
    }
    if (ch === "^") {
      tokens.push({ type: "sup" });
      i += 1;
      continue;
    }
    if (ch === "~") {
      tokens.push({ type: "space", w: "0.28em" });
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) {
      // 数学模式里空白不产生间距（TeX 语义）；显式间距由 \, \quad 等命令给出。
      i += 1;
      continue;
    }
    if (ch === "'") {
      tokens.push({ type: "prime" });
      i += 1;
      continue;
    }
    tokens.push({ type: "char", value: ch });
    i += 1;
  }
  tokens.push({ type: "eof" });
  return tokens;
}

// ── 语法 ───────────────────────────────────────────────────────────────
function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;
  let parseDepth = 0;
  const enterParse = () => {
    parseDepth += 1;
    if (parseDepth > MAX_PARSE_DEPTH) {
      parseDepth -= 1;
      throw new Error("TeX nesting too deep");
    }
  };
  const leaveParse = () => {
    parseDepth -= 1;
  };
  const peek = (offset = 0) => tokens[Math.min(pos + offset, tokens.length - 1)];
  const next = () => tokens[pos++];
  const atEnd = (stoppers) => {
    const token = peek();
    if (token.type === "eof" || token.type === "close" || token.type === "amp" || token.type === "newline") return true;
    if (token.type === "cmd" && (token.name === "end" || token.name === "right")) return true;
    return stoppers.includes(token.type);
  };

  function skipSpaces() {
    while (peek().type === "space") next();
  }

  function readGroup() {
    skipSpaces();
    if (peek().type !== "open") {
      const value = readAtom();
      return value ? [value] : [];
    }
    next();
    const body = parseSequence();
    if (peek().type === "close") next();
    return body;
  }

  function readRawGroupText() {
    skipSpaces();
    if (peek().type !== "open") return "";
    next();
    let depth = 1;
    let out = "";
    while (pos < tokens.length) {
      const token = next();
      if (token.type === "open") {
        depth += 1;
        out += "{";
      } else if (token.type === "close") {
        depth -= 1;
        if (depth === 0) break;
        out += "}";
      } else if (token.type === "char") out += token.value;
      else if (token.type === "cmd") out += token.raw ? token.name.replace(/^\\/, "") : `\\${token.name}`;
      else if (token.type === "sub") out += "_";
      else if (token.type === "sup") out += "^";
      else if (token.type === "space") out += " ";
      else if (token.type === "amp") out += "&";
      else if (token.type === "newline") out += " \\\\ ";
      else if (token.type === "prime") out += "'";
    }
    return out;
  }

  function readOptionalGroup() {
    if (peek().type === "open" && peek(1) && peek(1).type === "char" && peek(1).value === ".") return null;
    if (peek().type === "char" && peek().value === "[") {
      next();
      const body = [];
      while (peek().type !== "eof" && !(peek().type === "char" && peek().value === "]")) {
        const start = pos;
        const atom = readAtom();
        if (atom) body.push(atom);
        if (pos === start) break;
      }
      if (peek().type === "char" && peek().value === "]") next();
      return body;
    }
    return null;
  }

  function accent(kind, base) {
    return { type: "accent", kind, base };
  }

  function readAtom() {
    const token = peek();
    if (token.type === "open") return { type: "group", body: readGroup() };
    if (token.type === "close" || token.type === "eof") return null;
    if (token.type === "char") {
      next();
      const value = token.value === "-" ? "−" : token.value;
      return { type: "atom", value };
    }
    if (token.type === "space") {
      next();
      return { type: "space", w: token.w };
    }
    if (token.type === "prime" || token.type === "sub" || token.type === "sup") return null;
    if (token.type !== "cmd") {
      next();
      return null;
    }
    next();
    const name = token.name;
    if (GREEK[name]) return { type: "atom", value: GREEK[name], greek: true };
    if (SYMBOLS[name] && BIG_OPS.has(name) === false) {
      if (SPACES[name]) return { type: "space", w: SPACES[name] };
      return { type: "atom", value: SYMBOLS[name], symbol: true };
    }
    if (SPACES[name] && !SYMBOLS[name]) return { type: "space", w: SPACES[name] };
    switch (name) {
      case "frac":
      case "dfrac":
      case "tfrac":
      case "cfrac": {
        const numerator = readGroup();
        const denominator = readGroup();
        return { type: "frac", numerator, denominator };
      }
      case "sqrt": {
        const index = readOptionalGroup();
        const body = readGroup();
        return { type: "sqrt", index, body };
      }
      case "binom": {
        const top = readGroup();
        const bottom = readGroup();
        return { type: "binom", top, bottom };
      }
      case "underbrace":
      case "overbrace": {
        const body = readGroup();
        let label = [];
        if (peek().type === "sub" || peek().type === "sup") {
          next();
          label = readGroup();
        }
        return { type: name, body, label };
      }
      case "tag": {
        return { type: "tag", value: readRawGroupText() };
      }
      case "text":
      case "textrm":
      case "textnormal":
      case "mbox":
      case "hbox": {
        const text = readRawGroupText();
        return { type: "text", value: text };
      }
      case "mathrm":
      case "mathsf":
      case "mathtt":
      case "operatorname":
      case "mathnormal": {
        const body = readGroup();
        return { type: "upright", body };
      }
      case "mathbf":
      case "boldsymbol":
      case "bm":
      case "bm": {
        const body = readGroup();
        return { type: "bold", body };
      }
      case "mathit": {
        return { type: "group", body: readGroup() };
      }
      case "mathcal":
      case "mathscr":
      case "mathfrak": {
        return { type: "cal", body: readGroup() };
      }
      case "mathbb": {
        return { type: "bb", body: readGroup() };
      }
      case "hat":
      case "widehat": return accent("hat", readGroup());
      case "tilde":
      case "widetilde": return accent("tilde", readGroup());
      case "bar":
      case "overline": return accent("bar", readGroup());
      case "vec": return accent("vec", readGroup());
      case "dot": return accent("dot", readGroup());
      case "ddot": return accent("ddot", readGroup());
      case "check": return accent("check", readGroup());
      case "breve": return accent("breve", readGroup());
      case "underline": return accent("underline", readGroup());
      case "left": {
        const open = readDelimiter();
        const body = parseSequence();
        let close = "";
        if (peek().type === "cmd" && peek().name === "right") {
          next();
          close = readDelimiter();
        }
        return { type: "delim", open, close, body };
      }
      case "right": return { type: "atom", value: "" };
      case "middle": {
        const value = readDelimiter();
        return { type: "delimiter", value };
      }
      case "bigl":
      case "bigr":
      case "Bigl":
      case "Bigr":
      case "biggl":
      case "biggr":
      case "Biggl":
      case "Biggr":
      case "big":
      case "Big":
      case "bigg":
      case "Bigg": {
        const value = readDelimiter();
        return { type: "delimiter", value, big: true };
      }
      case "begin": {
        const envName = readRawGroupText().trim();
        return parseEnvironment(envName);
      }
      case "end": {
        readRawGroupText();
        return null;
      }
      case "limits":
      case "nolimits":
      case "displaystyle":
      case "textstyle":
      case "scriptstyle":
      case "color":
      case "hspace":
      case "vspace": {
        if (name === "color" || name === "hspace" || name === "vspace") readRawGroupText();
        return { type: "space", w: "0em" };
      }
      case "quad":
      case "qquad": return { type: "space", w: SPACES[name] };
      case "\\": return { type: "newline" };
      case "sum":
      case "prod":
      case "coprod":
      case "int":
      case "iint":
      case "iiint":
      case "oint":
      case "bigcup":
      case "bigcap":
      case "bigoplus":
      case "bigotimes":
        return { type: "bigop", glyph: BIG_GLYPHS[name], name };
      case "log":
      case "ln":
      case "lg":
      case "exp":
      case "sin":
      case "cos":
      case "tan":
      case "cot":
      case "sec":
      case "csc":
      case "arcsin":
      case "arccos":
      case "arctan":
      case "sinh":
      case "cosh":
      case "tanh":
      case "coth":
      case "max":
      case "min":
      case "sup":
      case "inf":
      case "arg":
      case "det":
      case "dim":
      case "ker":
      case "deg":
      case "gcd":
      case "hom":
      case "Pr":
      case "mod":
      case "bmod":
      case "pmod":
      case "argmax":
      case "argmin":
        return { type: "func", value: name === "argmax" ? "arg max" : name === "argmin" ? "arg min" : name };
      default: {
        if (/^[,;:!]$/.test(name)) return { type: "space", w: SPACES[name] ?? "0.17em" };
        if (GREEK[name]) return { type: "atom", value: GREEK[name], greek: true };
        if (SYMBOLS[name]) return { type: "atom", value: SYMBOLS[name], symbol: true };
        if (/^[{}|]$/.test(name.replace(/^\\/, ""))) return { type: "atom", value: name.replace(/^\\/, ""), symbol: true };
        return { type: "atom", value: name, symbol: true, unknownCommand: true };
      }
    }
  }

  function readDelimiter() {
    const token = peek();
    if (token.type === "char") {
      next();
      return delimChar(token.value);
    }
    if (token.type === "cmd") {
      next();
      return delimChar(token.raw ? token.name : `\\${token.name}`);
    }
    return "";
  }

  function attach(target, token, body) {
    const which = token.type === "prime" ? "sup" : token.type;
    const payload = token.type === "prime" ? [{ type: "atom", value: "′" }] : body;
    if (target.type === "bigop" || target.type === "func" || target.type === "scripts") {
      const nextSup = which === "sup" ? [...(target.sup ?? []), ...payload] : target.sup ?? [];
      const nextSub = which === "sub" ? [...(target.sub ?? []), ...payload] : target.sub ?? [];
      return { ...target, sup: nextSup, sub: nextSub };
    }
    return { type: "scripts", base: target, sup: which === "sup" ? payload : [], sub: which === "sub" ? payload : [] };
  }

  function lastUnitIndex(body) {
    for (let index = body.length - 1; index >= 0; index -= 1) {
      if (body[index].type !== "space") return index;
    }
    return -1;
  }

  function parseUnit() {
    let unit = readAtom();
    if (!unit) return null;
    while (peek().type === "sub" || peek().type === "sup" || peek().type === "prime" ||
      (peek().type === "cmd" && (peek().name === "limits" || peek().name === "nolimits"))) {
      const token = next();
      if (token.type === "cmd") continue;
      const body = peek().type === "open" ? readGroup() : (() => {
        const value = readAtom();
        return value ? [value] : [];
      })();
      unit = attach(unit, token, body);
    }
    return unit;
  }

  function parseSequence() {
    enterParse();
    try {
      const body = [];
      while (!atEnd([])) {
        const start = pos;
        if (peek().type === "newline") {
          next();
          body.push({ type: "space", w: "0.35em" });
          continue;
        }
        if (peek().type === "sub" || peek().type === "sup" || peek().type === "prime") {
          const token = next();
          const index = lastUnitIndex(body);
          if (index === -1) continue;
          const payload = peek().type === "open" ? readGroup() : (() => {
            const value = readAtom();
            return value ? [value] : [];
          })();
          body[index] = attach(body[index], token, payload);
          continue;
        }
        const unit = parseUnit();
        if (unit) body.push(unit);
        if (peek().type === "close") break;
        // 防御性进展检查：任何无法消费 token 的分支都不能让循环原地打转。
        if (pos === start) next();
      }
      return body;
    } finally {
      leaveParse();
    }
  }

  function parseEnvironment(name) {
    enterParse();
    try {
      const spec = name === "array" || name.startsWith("array") ? readRawGroupText() : "";
      const alignments = spec.replace(/[^lcr]/g, "").split("");
      const rows = [];
      let row = [];
      let cell = [];
      const flushCell = () => {
        if (cell.length) row.push(cell);
        cell = [];
      };
      const flushRow = () => {
        flushCell();
        if (row.length) rows.push(row);
        row = [];
      };
      while (pos < tokens.length) {
        const token = peek();
        if (token.type === "eof" || token.type === "close") break;
        if (token.type === "cmd" && token.name === "end") {
          next();
          readRawGroupText();
          break;
        }
        if (token.type === "amp") {
          next();
          flushCell();
          continue;
        }
        if (token.type === "newline") {
          next();
          flushRow();
          continue;
        }
        const start = pos;
        const unit = parseUnit();
        if (unit) cell.push(unit);
        // 环境里遇到裸露的 }、_、^ 等不可消费 token 时，跳过而不是死循环。
        if (pos === start) next();
      }
      flushRow();
      return { type: "matrix", rows, alignments, env: name };
    } finally {
      leaveParse();
    }
  }

  const body = parseSequence();
  return body;
}

// ── 渲染 ───────────────────────────────────────────────────────────────
const LETTER = /^[A-Za-z]$/;

function renderNodes(nodes, ctx) {
  return (nodes ?? []).map((node) => renderNode(node, ctx)).join("");
}

function renderScripts(node, ctx) {
  const base = node.base ? renderNode(node.base, ctx) : "";
  const sup = node.sup?.length ? `<span class="tex-sup">${renderNodes(node.sup, ctx)}</span>` : "";
  const sub = node.sub?.length ? `<span class="tex-sub">${renderNodes(node.sub, ctx)}</span>` : "";
  return `<span class="tex-scripts"><span class="tex-base">${base}</span>${sup}${sub}</span>`;
}

function renderAccent(node, ctx) {
  const body = renderNodes(node.base, ctx);
  const mark = { hat: "ˆ", tilde: "˜", bar: "¯", vec: "→", dot: "˙", ddot: "¨", check: "ˇ", breve: "˘", underline: "_" }[node.kind] ?? "";
  return `<span class="tex-accent is-${node.kind}"><span class="tex-accent-body">${body}</span><span class="tex-accent-mark" aria-hidden="true">${esc(mark)}</span></span>`;
}

function renderMatrix(node, ctx) {
  const align = node.alignments && node.alignments.length ? node.alignments : [];
  const cells = (row) =>
    row
      .map((cell, index) => {
        const a = align[index] ?? "c";
        return `<td style="text-align:${a === "l" ? "left" : a === "r" ? "right" : "center"}">${renderNodes(cell, ctx)}</td>`;
      })
      .join("");
  const rows = node.rows.map((row) => `<tr>${cells(row)}</tr>`).join("");
  const table = `<table class="tex-array"><tbody>${rows}</tbody></table>`;
  if (node.env === "cases") return `<span class="tex-cases"><span class="tex-lbrace" aria-hidden="true">{</span>${table}</span>`;
  if (node.env === "pmatrix") return `<span class="tex-paren" aria-hidden="true">(</span>${table}<span class="tex-paren" aria-hidden="true">)</span>`;
  if (node.env === "bmatrix") return `<span class="tex-paren" aria-hidden="true">[</span>${table}<span class="tex-paren" aria-hidden="true">]</span>`;
  if (node.env === "vmatrix") return `<span class="tex-paren" aria-hidden="true">|</span>${table}<span class="tex-paren" aria-hidden="true">|</span>`;
  return table;
}

function renderBigOp(node, ctx) {
  const glyph = `<span class="tex-op-glyph">${esc(node.glyph)}</span>`;
  const sup = node.sup?.length ? renderNodes(node.sup, ctx) : "";
  const sub = node.sub?.length ? renderNodes(node.sub, ctx) : "";
  if (!ctx.display) {
    return `<span class="tex-bigop-inline">${glyph}${sub}${sup}</span>`;
  }
  return `<span class="tex-bigop is-limits">${sup ? `<span class="tex-lim-sup">${sup}</span>` : ""}${glyph}${sub ? `<span class="tex-lim-sub">${sub}</span>` : ""}</span>`;
}

const BLACKBOARD = {
  A: "𝔸", B: "𝔹", C: "ℂ", D: "𝔻", E: "𝔼", F: "𝔽", G: "𝔾", H: "ℍ", I: "𝕀",
  J: "𝕁", K: "𝕂", L: "𝕃", M: "𝕄", N: "ℕ", O: "𝕆", P: "ℙ", Q: "ℚ", R: "ℝ",
  S: "𝕊", T: "𝕋", U: "𝕌", V: "𝕍", W: "𝕎", X: "𝕏", Y: "𝕐", Z: "ℤ",
  a: "𝕒", b: "𝕓", c: "𝕔", d: "𝕕", e: "𝕖", f: "𝕗", g: "𝕘", h: "𝕙", i: "𝕚",
  j: "𝕛", k: "𝕜", l: "𝕝", m: "𝕞", n: "𝕟", o: "𝕠", p: "𝕡", q: "𝕢", r: "𝕣",
  s: "𝕤", t: "𝕥", u: "𝕦", v: "𝕧", w: "𝕨", x: "𝕩", y: "𝕪", z: "𝕫",
  "0": "𝟘", "1": "𝟙", "2": "𝟚", "3": "𝟛", "4": "𝟜", "5": "𝟝", "6": "𝟞", "7": "𝟟", "8": "𝟠", "9": "𝟡",
};

function walkText(nodes, fn) {
  return (nodes ?? []).map((node) => {
    if (node.type === "atom" && !node.symbol) return { ...node, value: fn(node.value) };
    if (node.type === "text") return { ...node, value: fn(node.value) };
    return node;
  });
}

function renderNode(node, ctx) {
  switch (node.type) {
    case "atom": {
      const value = esc(node.value);
      if (!node.value) return "";
      if (LETTER.test(node.value) && !node.symbol) return `<i class="tex-mi">${value}</i>`;
      return `<span class="tex-mn">${value}</span>`;
    }
    case "space":
      return `<span class="tex-space" style="width:${esc(node.w)}"></span>`;
    case "text":
      return `<span class="tex-text">${esc(node.value)}</span>`;
    case "func":
      return `<span class="tex-func">${esc(node.value)}</span>`;
    case "group":
      return renderNodes(node.body, ctx);
    case "upright":
      return `<span class="tex-upright">${renderNodes(node.body, ctx)}</span>`;
    case "bold":
      return `<span class="tex-bold">${renderNodes(node.body, ctx)}</span>`;
    case "cal":
      return `<span class="tex-cal">${renderNodes(node.body, ctx)}</span>`;
    case "bb":
      return `<span class="tex-bb">${renderNodes(walkText(node.body, (text) => text.replace(/[A-Za-z]/g, (ch) => BLACKBOARD[ch] ?? ch)), ctx)}</span>`;
    case "frac":
      return `<span class="tex-frac"><span class="tex-num">${renderNodes(node.numerator, ctx)}</span><span class="tex-den">${renderNodes(node.denominator, ctx)}</span></span>`;
    case "binom":
      return `<span class="tex-binom"><span class="tex-paren" aria-hidden="true">(</span><span class="tex-frac"><span class="tex-num">${renderNodes(node.top, ctx)}</span><span class="tex-den">${renderNodes(node.bottom, ctx)}</span></span><span class="tex-paren" aria-hidden="true">)</span></span>`;
    case "sqrt": {
      const index = node.index?.length ? `<span class="tex-root-index">${renderNodes(node.index, ctx)}</span>` : "";
      return `<span class="tex-sqrt">${index}<span class="tex-radical" aria-hidden="true">√</span><span class="tex-radicand">${renderNodes(node.body, ctx)}</span></span>`;
    }
    case "scripts":
      return renderScripts(node, ctx);
    case "accent":
      return renderAccent(node, ctx);
    case "underbrace":
    case "overbrace": {
      const mark = node.type === "underbrace" ? "⏟" : "⏞";
      const label = node.label?.length ? `<span class="tex-brace-label">${renderNodes(node.label, ctx)}</span>` : "";
      const body = `<span class="tex-brace-body">${renderNodes(node.body, ctx)}</span>`;
      return node.type === "underbrace"
        ? `<span class="tex-underbrace">${body}<span class="tex-brace-mark" aria-hidden="true">${mark}</span>${label}</span>`
        : `<span class="tex-underbrace is-over">${label}<span class="tex-brace-mark" aria-hidden="true">${mark}</span>${body}</span>`;
    }
    case "tag":
      return `<span class="tex-tag">(${esc(node.value)})</span>`;
    case "matrix":
      return renderMatrix(node, ctx);
    case "bigop":
      return renderBigOp(node, ctx);
    case "delim": {
      const open = node.open ? `<span class="tex-delim" aria-hidden="true">${esc(node.open)}</span>` : "";
      const close = node.close ? `<span class="tex-delim" aria-hidden="true">${esc(node.close)}</span>` : "";
      return `<span class="tex-delim-pair">${open}${renderNodes(node.body, ctx)}${close}</span>`;
    }
    case "delimiter":
      return `<span class="tex-delim${node.big ? " is-big" : ""}" aria-hidden="true">${esc(node.value)}</span>`;
    default:
      return "";
  }
}

function renderTex(source, options = {}) {
  const display = Boolean(options.display);
  const raw = String(source ?? "");
  if (raw.length > MAX_TEX_CHARS) return `<code class="tex-fallback">${esc(raw)}</code>`;
  try {
    const body = parse(raw);
    const html = renderNodes(body, { display });
    return `<span class="tex ${display ? "tex-display" : "tex-inline"}">${html}</span>`;
  } catch (error) {
    return `<code class="tex-fallback">${esc(raw)}</code>`;
  }
}

exports.renderTex = renderTex;

},
"src/client/overview.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, ErrorState, Spinner, StatCard, SectionTitle, basename, cx, formatNumber, timeAgo } = __require("src/client/components.js");
const { IconArrowRight, IconBook, IconChevronRight, IconFolder, IconGraph, IconReader, IconRefresh, IconSettings, IconSpark, IconTree, IconUpload, IconCheck } = __require("src/client/icons.js");
const { authorsOf, kindShort, statusLabel, venueOf } = __require("src/client/library.js");

const h = React.createElement;

function MiniPaper({ paper, onOpen, onReader }) {
  return h(
    "div",
    { className: "pf-mini-paper" },
    h("span", { className: "pf-mini-paper-status" }, statusLabel(paper.status)),
    h("strong", { className: "pf-mini-paper-title", title: paper.title }, paper.title),
    h("span", { className: "pf-mini-paper-meta" }, [venueOf(paper), authorsOf(paper)].filter(Boolean).join(" · ") || paper.id),
    h(
      "div",
      { className: "pf-mini-paper-actions" },
      h(Button, { size: "sm", variant: "primary", icon: h(IconTree, { size: 14 }), onClick: onOpen }, "进入森林"),
      onReader ? h(Button, { size: "sm", icon: h(IconReader, { size: 14 }), onClick: onReader }, "精读") : null,
    ),
  );
}

function RecentList({ papers, onOpen, onOpenLibrary }) {
  if (!papers.length) {
    return h("p", { className: "pf-muted pf-dash-empty" }, "还没有论文。上传后用 paper2forest 解析，它们会出现在这里。");
  }
  return h(
    "div",
    { className: "pf-dash-list" },
    papers.map((paper, index) =>
      h(
        "button",
        {
          key: paper.id,
          type: "button",
          className: "pf-dash-row",
          onClick: () => onOpen(paper.id),
          title: paper.title,
        },
        h("span", { className: "pf-dash-row-index" }, String(index + 1).padStart(2, "0")),
        h(
          "span",
          { className: "pf-dash-row-main" },
          h("span", { className: "pf-dash-row-title" }, paper.title),
          h(
            "span",
            { className: "pf-dash-row-sub" },
            [kindShort(paper), venueOf(paper), authorsOf(paper)].filter(Boolean).join(" · "),
          ),
        ),
        h(
          "span",
          { className: "pf-dash-row-metrics" },
          h("span", null, h(IconTree, { size: 12 }), paper.treeCount),
          h("span", null, h(IconGraph, { size: 12 }), paper.nodeCount),
          h("span", null, h(IconSpark, { size: 12 }), paper.conceptCount),
        ),
        h("span", { className: "pf-dash-row-updated" }, timeAgo(paper.updatedAt)),
        h(IconChevronRight, { size: 15, className: "pf-dash-row-arrow" }),
      ),
    ),
    h(
      "button",
      { type: "button", className: "pf-dash-more", onClick: onOpenLibrary },
      "查看全部论文",
      h(IconArrowRight, { size: 14 }),
    ),
  );
}

function OverviewPage({
  overview,
  papers,
  loading,
  error,
  busy,
  currentId,
  recent,
  onOpenForest,
  onOpenReader,
  onOpenLibrary,
  onOpenPapers,
  onOpenGraph,
  onOpenConcept,
  onOpenSettings,
  onValidate,
  onUpload,
  onRefresh,
}) {
  if (loading && !overview) {
    return h(
      "div",
      { className: "pf-page pf-loading-page" },
      h(Spinner, { size: 22 }),
      h("p", null, "正在生长论文森林…"),
    );
  }
  if (error) {
    return h(
      "div",
      { className: "pf-page" },
      h(ErrorState, {
        description: error,
        action: h(Button, { onClick: onRefresh, icon: h(IconRefresh, { size: 15 }) }, "重试"),
      }),
    );
  }
  if (!overview?.ok) {
    return h(
      "div",
      { className: "pf-page" },
      h(ErrorState, {
        title: "还没有连接论文库",
        description: overview?.reason || "配置论文库根目录后，这里会展示你的论文、结构树与概念网络。",
        action: h(Button, { variant: "primary", onClick: onOpenSettings, icon: h(IconFolder, { size: 15 }) }, "连接论文库"),
      }),
    );
  }

  const sorted = [...(papers ?? [])].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const counts = overview.counts ?? {};
  const warnings = overview.warnings ?? [];
  const topConcepts = overview.topConcepts ?? [];
  const current = sorted.find((paper) => paper.id === currentId) || null;
  const recentPapers = (recent ?? [])
    .map((entry) => sorted.find((paper) => paper.id === entry.id))
    .filter(Boolean)
    .slice(0, 3);

  return h(
    "div",
    { className: "pf-page pf-overview" },
    h(
      "header",
      { className: "pf-dash-head" },
      h(
        "div",
        { className: "pf-dash-head-copy" },
        h("span", { className: "pf-eyebrow" }, "Your research map"),
        h("h1", null, "论文森林"),
        h(
          "p",
          null,
          `${formatNumber(counts.papers)} 篇论文，${formatNumber(counts.trees)} 棵结构树，${formatNumber(counts.concepts)} 个跨论文概念。选一篇，从它的结构树开始。`,
        ),
        h(
          "div",
          { className: "pf-dash-root", title: overview.root },
          h(IconFolder, { size: 13 }),
          h("span", null, basename(overview.root) || "未连接"),
          h("em", null, "插件数据目录"),
          overview.generatedAt ? h("span", { className: "pf-dash-root-time" }, `索引于 ${timeAgo(overview.generatedAt)}`) : null,
        ),
      ),
      h(
        "div",
        { className: "pf-dash-head-actions" },
        h(Button, { variant: "primary", icon: h(IconBook, { size: 16 }), onClick: onOpenLibrary }, "打开论文库"),
        h(Button, { icon: h(IconGraph, { size: 16 }), onClick: onOpenGraph, disabled: !sorted.length }, "概念网络"),
        h(Button, { size: "sm", variant: "ghost", icon: h(IconRefresh, { size: 14 }), onClick: onRefresh, loading: busy }, "刷新"),
      ),
    ),
    h(
      "div",
      { className: "pf-stats" },
      h(StatCard, {
        label: "论文",
        value: formatNumber(counts.papers),
        suffix: "篇",
        icon: h(IconBook, { size: 18 }),
        tone: "green",
        hint: `${formatNumber(counts.researches)} 研究 · ${formatNumber(counts.surveys)} 综述`,
      }),
      h(StatCard, {
        label: "结构树",
        value: formatNumber(counts.trees),
        suffix: "棵",
        icon: h(IconTree, { size: 18 }),
        tone: "moss",
        hint: "每篇论文的多套拆解视角",
      }),
      h(StatCard, {
        label: "结构节点",
        value: formatNumber(counts.nodes),
        suffix: "个",
        icon: h(IconGraph, { size: 18 }),
        tone: "sand",
        hint: "论证、证据与章节的最小单元",
      }),
      h(StatCard, {
        label: "概念",
        value: formatNumber(counts.concepts),
        suffix: "个",
        icon: h(IconSpark, { size: 18 }),
        tone: "amber",
        hint: "跨论文复用与连接的知识点",
      }),
    ),
    h(
      "div",
      { className: "pf-dash-grid" },
      h(
        "div",
        { className: "pf-dash-main" },
        h(
          "section",
          { className: "pf-dash-panel" },
          h(SectionTitle, {
            eyebrow: "Recently updated",
            title: "最近更新",
            description: "点击任意一行直接进入这篇论文的结构森林。",
            actions: h(Button, { size: "sm", variant: "ghost", onClick: onOpenLibrary, trailing: h(IconChevronRight, { size: 14 }) }, "论文库"),
          }),
          h(RecentList, { papers: sorted.slice(0, 6), onOpen: onOpenForest, onOpenLibrary }),
        ),
        recentPapers.length
          ? h(
              "section",
              { className: "pf-dash-panel" },
              h(SectionTitle, {
                eyebrow: "Pick up again",
                title: "继续阅读",
                actions: h(Button, { size: "sm", variant: "ghost", onClick: onOpenPapers }, "全部记录"),
              }),
              h(
                "div",
                { className: "pf-dash-recent" },
                recentPapers.map((paper) =>
                  h(
                    "button",
                    {
                      key: paper.id,
                      type: "button",
                      className: "pf-dash-recent-item",
                      onClick: () => onOpenForest(paper.id),
                    },
                    h("span", { className: "pf-dash-recent-title" }, paper.title),
                    h("span", { className: "pf-dash-recent-meta" }, `${paper.treeCount} 棵树 · ${paper.nodeCount} 节点`),
                  ),
                ),
              ),
            )
          : null,
      ),
      h(
        "aside",
        { className: "pf-dash-aside" },
        h(
          "section",
          { className: "pf-dash-panel pf-dash-current" },
          h(
            "header",
            { className: "pf-panel-head" },
            h("h3", null, "当前论文"),
            current ? h("span", { className: "pf-status-dot is-ok" }) : null,
          ),
          current
            ? h(MiniPaper, {
                paper: current,
                onOpen: () => onOpenForest(current.id),
                onReader: () => onOpenReader(current.id),
              })
            : h(
                "div",
                { className: "pf-dash-current-empty" },
                h("p", null, "还没有选择论文。"),
                sorted[0]
                  ? h(Button, { size: "sm", variant: "primary", onClick: () => onOpenForest(sorted[0].id) }, "从第一篇开始")
                  : h(Button, { size: "sm", icon: h(IconUpload, { size: 14 }), onClick: onUpload }, "上传论文"),
              ),
        ),
        h(
          "section",
          { className: "pf-panel pf-dash-panel" },
          h("header", { className: "pf-panel-head" }, h("h3", null, "概念密度"), h("span", { className: "pf-muted" }, "Top 20")),
          topConcepts.length
            ? h(
                "div",
                { className: "pf-concept-cloud" },
                topConcepts.slice(0, 20).map((concept) =>
                  h(
                    "button",
                    {
                      key: concept.id,
                      type: "button",
                      className: "pf-concept-chip",
                      style: { "--count": concept.count },
                      onClick: () => onOpenConcept(concept.id),
                      title: concept.summary || concept.title,
                    },
                    concept.title,
                    h("span", null, concept.count),
                  ),
                ),
              )
            : h("p", { className: "pf-muted pf-panel-empty" }, "解析论文后，跨论文概念会在这里聚合。"),
        ),
        h(
          "section",
          { className: "pf-panel pf-dash-panel" },
          h(
            "header",
            { className: "pf-panel-head" },
            h("h3", null, "库健康"),
            h("span", { className: cx("pf-status-text", warnings.length && "is-warn") }, warnings.length ? `${warnings.length} 条提示` : "状态正常"),
          ),
          h(
            "dl",
            { className: "pf-health-list" },
            h("div", null, h("dt", null, "根目录"), h("dd", { title: overview.root }, basename(overview.root) || "未配置")),
            h("div", null, h("dt", null, "索引时间"), h("dd", null, timeAgo(overview.generatedAt))),
            h("div", null, h("dt", null, "最近更新"), h("dd", null, sorted[0] ? timeAgo(sorted[0].updatedAt) : "—")),
          ),
          warnings.length ? h("ul", { className: "pf-warning-list" }, warnings.slice(0, 3).map((warning, index) => h("li", { key: index }, warning))) : null,
          h(
            "div",
            { className: "pf-panel-actions" },
            h(Button, { size: "sm", icon: h(IconCheck, { size: 14 }), onClick: onValidate }, "运行校验"),
            h(Button, { size: "sm", variant: "ghost", icon: h(IconSettings, { size: 14 }), onClick: onOpenSettings }, "设置"),
          ),
        ),
      ),
    ),
  );
}

exports.OverviewPage = OverviewPage;

},
"src/client/library.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, EmptyState, ErrorState, IconButton, KindBadge, SearchField, Segmented, Spinner, basename, cx, formatNumber, timeAgo } = __require("src/client/components.js");
const { IconBook, IconCards, IconCheck, IconChevronDown, IconChevronRight, IconColumns, IconFolder, IconGraph, IconList, IconReader, IconRefresh, IconSettings, IconSpark, IconTree, IconUpload } = __require("src/client/icons.js");

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

function authorsOf(paper) {
  const authors = paper?.details?.authors;
  if (Array.isArray(authors)) return authors.filter(Boolean).join("、");
  if (typeof authors === "string") return authors;
  return "";
}

function venueOf(paper) {
  const details = paper?.details ?? {};
  return [details.year, details.venue].filter(Boolean).join(" · ");
}

function statusLabel(status) {
  const map = {
    verified: "已核验",
    complete: "已完整解析",
    partial: "部分解析",
    pending: "等待解析",
    unknown: "状态未知",
  };
  return map[status] || (status ? String(status) : "状态未知");
}

const KIND_LABELS = { research: "研究论文", survey: "综述论文" };
const KIND_SHORT = { research: "研究", survey: "综述" };

function kindLabel(paper) {
  return KIND_LABELS[paper?.kind] || "其他论文";
}

function kindShort(paper) {
  return KIND_SHORT[paper?.kind] || "其他";
}

function haystackOf(paper) {
  return [
    paper?.id,
    paper?.title,
    paper?.tag,
    paper?.summary,
    authorsOf(paper),
    paper?.details?.venue,
    paper?.details?.year,
    paper?.details?.lang,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function viewOptions() {
  return [
    { value: "cards", label: "便签", icon: h(IconCards, { size: 14 }), title: "便签视图" },
    { value: "list", label: "列表", icon: h(IconList, { size: 14 }), title: "列表视图" },
    { value: "board", label: "看板", icon: h(IconColumns, { size: 14 }), title: "看板视图" },
  ];
}

const SORT_OPTIONS = [
  { value: "updated", label: "最近更新" },
  { value: "title", label: "标题" },
  { value: "year", label: "年份" },
  { value: "nodes", label: "节点数" },
];

function SortMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const current = SORT_OPTIONS.find((option) => option.value === value) || SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return () => {};
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return h(
    "div",
    { className: cx("pf-sort", open && "is-open"), ref: rootRef },
    h(
      "button",
      {
        type: "button",
        className: "pf-sort-btn",
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        onClick: () => setOpen((visible) => !visible),
      },
      h("span", { className: "pf-sort-label" }, "排序"),
      h("strong", null, current.label),
      h(IconChevronDown, { size: 13, className: "pf-sort-caret" }),
    ),
    open
      ? h(
          "div",
          { className: "pf-sort-menu", role: "listbox", "aria-label": "论文排序方式" },
          SORT_OPTIONS.map((option) =>
            h(
              "button",
              {
                key: option.value,
                type: "button",
                role: "option",
                "aria-selected": option.value === value,
                className: cx("pf-sort-option", option.value === value && "is-active"),
                onClick: () => {
                  onChange(option.value);
                  setOpen(false);
                },
              },
              h("span", null, option.label),
              option.value === value ? h(IconCheck, { size: 13 }) : null,
            ),
          ),
        )
      : null,
  );
}

function Metrics({ paper, size = 13 }) {
  return h(
    "span",
    { className: "pf-lib-metrics" },
    h("span", { className: "pf-metric", title: "结构树" }, h(IconTree, { size }), paper.treeCount),
    h("span", { className: "pf-metric", title: "结构节点" }, h(IconGraph, { size }), paper.nodeCount),
    h("span", { className: "pf-metric", title: "概念" }, h(IconSpark, { size }), paper.conceptCount),
  );
}

function LibraryCard({ paper, onOpen, onReader }) {
  const authors = authorsOf(paper);
  return h(
    "article",
    {
      className: cx("pf-lib-card", `is-${paper.kind}`),
      role: "button",
      tabIndex: 0,
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "div",
      { className: "pf-lib-card-top" },
      h(KindBadge, { kind: paper.kind }),
      h("span", { className: "pf-lib-card-status" }, `${statusLabel(paper.status)} · ${timeAgo(paper.updatedAt)}`),
    ),
    h("h3", { className: "pf-lib-card-title" }, paper.title),
    h("p", { className: "pf-lib-card-summary" }, paper.summary || "这篇论文还没有摘要。"),
    authors ? h("p", { className: "pf-lib-card-authors", title: authors }, authors) : null,
    h(
      "footer",
      { className: "pf-lib-card-foot" },
      h(Metrics, { paper }),
      h("span", { className: "pf-lib-card-open" }, "进入森林", h(IconChevronRight, { size: 14 })),
    ),
    onReader
      ? h(IconButton, {
          label: "精读全文",
          icon: h(IconReader, { size: 15 }),
          size: "sm",
          className: "pf-lib-card-reader",
          onClick: (event) => {
            event.stopPropagation();
            onReader();
          },
        })
      : null,
  );
}

function LibraryRow({ paper, onOpen, onReader }) {
  return h(
    "tr",
    {
      className: "pf-lib-row",
      tabIndex: 0,
      role: "button",
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "td",
      { className: "pf-lib-cell-main" },
      h("span", { className: "pf-lib-row-title" }, paper.title),
      h("span", { className: "pf-lib-row-sub" }, [authorsOf(paper), venueOf(paper)].filter(Boolean).join(" · ") || paper.summary || paper.id),
    ),
    h("td", { className: "pf-lib-cell-kind" }, h(KindBadge, { kind: paper.kind })),
    h("td", { className: "pf-lib-cell-year" }, paper.details?.year || "—"),
    h("td", { className: "pf-lib-cell-metrics" }, h(Metrics, { paper, size: 12 })),
    h("td", { className: "pf-lib-cell-updated" }, timeAgo(paper.updatedAt)),
    h(
      "td",
      { className: "pf-lib-cell-actions" },
      onReader
        ? h(IconButton, {
            label: "精读全文",
            icon: h(IconReader, { size: 15 }),
            size: "sm",
            onClick: (event) => {
              event.stopPropagation();
              onReader();
            },
          })
        : null,
      h(IconChevronRight, { size: 15, className: "pf-lib-row-arrow" }),
    ),
  );
}

function BoardCard({ paper, onOpen, onReader }) {
  return h(
    "article",
    {
      className: cx("pf-board-card", `is-${paper.kind}`),
      role: "button",
      tabIndex: 0,
      "aria-label": `打开论文 ${paper.title}`,
      onClick: onOpen,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      },
    },
    h(
      "div",
      { className: "pf-board-card-top" },
      h("span", { className: "pf-board-card-status" }, statusLabel(paper.status)),
      h("span", { className: "pf-board-card-time" }, timeAgo(paper.updatedAt)),
    ),
    h("h4", { className: "pf-board-card-title" }, paper.title),
    h("p", { className: "pf-board-card-meta" }, [venueOf(paper), paper.details?.authors?.[0]].filter(Boolean).join(" · ") || paper.id),
    h(
      "footer",
      { className: "pf-board-card-foot" },
      h(Metrics, { paper, size: 12 }),
      onReader
        ? h(IconButton, {
            label: "精读全文",
            icon: h(IconReader, { size: 14 }),
            size: "sm",
            onClick: (event) => {
              event.stopPropagation();
              onReader();
            },
          })
        : null,
    ),
  );
}

function EmptyFilter({ onReset }) {
  return h(
    "div",
    { className: "pf-lib-empty" },
    h(IconBook, { size: 26 }),
    h("strong", null, "没有匹配的论文"),
    h("p", null, "换个关键词，或清除类型筛选。"),
    h(Button, { size: "sm", onClick: onReset }, "清除筛选"),
  );
}

function LibraryPage({
  mode = "library",
  overview,
  papers,
  loading,
  error,
  busy,
  viewMode,
  onViewMode,
  filters,
  onFilters,
  onOpenForest,
  onOpenReader,
  onOpenSettings,
  onRefresh,
  onUpload,
}) {
  const isWriting = mode === "writing";
  const query = filters?.query ?? "";
  const kind = filters?.kind ?? "all";
  const sort = filters?.sort ?? "updated";
  const update = (patch) => onFilters?.({ query, kind, sort, ...patch });
  const toolbarRef = useRef(null);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const element = toolbarRef.current;
    if (!element) return () => {};
    // 搜索框最小宽度 + 筛选组最小宽度 + 排序/篇数 + 间距，超过工具栏宽度就换行居中
    const needed = 240 + 318 + 120 + 36 + 48;
    const measure = () => setStacked(element.clientWidth < needed);
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    if (observer) observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const counts = overview?.counts ?? {};
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = papers.filter((paper) => {
      if (kind === "other") {
        if (paper.kind === "research" || paper.kind === "survey") return false;
      } else if (kind !== "all" && paper.kind !== kind) {
        return false;
      }
      if (!needle) return true;
      return haystackOf(paper).includes(needle);
    });
    const sorters = {
      updated: (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0),
      title: (a, b) => String(a.title).localeCompare(String(b.title), "zh-Hans-CN"),
      year: (a, b) => (Number(b.details?.year) || 0) - (Number(a.details?.year) || 0),
      nodes: (a, b) => (b.nodeCount || 0) - (a.nodeCount || 0),
    };
    return list.sort(sorters[sort] || sorters.updated);
  }, [papers, kind, query, sort]);

  const research = papers.filter((paper) => paper.kind === "research");
  const surveys = papers.filter((paper) => paper.kind === "survey");
  const others = papers.filter((paper) => paper.kind !== "research" && paper.kind !== "survey");

  const filterChips = [
    { value: "all", label: "全部", count: papers.length },
    { value: "research", label: "研究论文", count: research.length },
    { value: "survey", label: "综述论文", count: surveys.length },
  ];
  if (others.length) filterChips.push({ value: "other", label: "其他", count: others.length });

  const reset = () => {
    update({ query: "", kind: "all" });
  };

  const renderCard = (paper) =>
    h(LibraryCard, {
      key: paper.id,
      paper,
      onOpen: () => onOpenForest(paper.id),
      onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
    });

  const renderBoard = () => {
    const columns = [
      { key: "research", title: "研究论文", papers: research },
      { key: "survey", title: "综述论文", papers: surveys },
    ];
    if (others.length) columns.push({ key: "other", title: "其他", papers: others });
    const active = kind === "all" ? columns : columns.filter((column) => column.key === kind);
    const visible = active
      .map((column) => ({
        ...column,
        papers: column.papers.filter((paper) => filtered.some((item) => item.id === paper.id)),
      }))
      .filter((column) => column.papers.length);
    if (!visible.length) return h(EmptyFilter, { onReset: reset });
    return h(
      "div",
      { className: "pf-board" },
      visible.map((column) =>
        h(
          "section",
          { key: column.key, className: cx("pf-board-col", `is-${column.key}`) },
          h(
            "header",
            { className: "pf-board-col-head" },
            h("span", { className: "pf-board-col-title" }, column.title),
            h("span", { className: "pf-board-col-count" }, column.papers.length),
          ),
          h(
            "div",
            { className: "pf-board-col-body" },
            column.papers.map((paper) =>
              h(BoardCard, {
                key: paper.id,
                paper,
                onOpen: () => onOpenForest(paper.id),
                onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
              }),
            ),
            column.papers.length === 0 ? h("p", { className: "pf-board-empty" }, "还没有论文") : null,
          ),
        ),
      ),
    );
  };

  const body = () => {
    if (loading && !overview) {
      return h("div", { className: "pf-loading-page" }, h(Spinner, { size: 22 }), h("p", null, isWriting ? "正在整理论文写作区…" : "正在整理论文库…"));
    }
    if (error) {
      return h(ErrorState, {
        description: error,
        action: h(Button, { onClick: onRefresh, icon: h(IconRefresh, { size: 15 }) }, "重试"),
      });
    }
    if (!papers.length) {
      return h(EmptyState, {
        title: isWriting ? "论文写作区还是空的" : "论文库还是空的",
        description: isWriting
          ? "用 paper_forest 工具的 write_init / write_tree / write_node / write_concept，把模型生成的论文树（MR）或综述森林（MS）写到这里。"
          : "把 PDF 或 Markdown 上传后，用 paper2forest 技能解析，论文会出现在这里。",
        action: isWriting
          ? h(
              "div",
              { className: "pf-inline-actions" },
              h(Button, { variant: "primary", icon: h(IconRefresh, { size: 15 }), onClick: onRefresh }, "刷新"),
              h(Button, { icon: h(IconFolder, { size: 15 }), onClick: onOpenSettings }, "打开设置"),
            )
          : h(
              "div",
              { className: "pf-inline-actions" },
              h(Button, { variant: "primary", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传论文"),
              h(Button, { icon: h(IconFolder, { size: 15 }), onClick: onOpenSettings }, "打开设置"),
            ),
      });
    }
    if (!filtered.length) return h(EmptyFilter, { onReset: reset });
    if (viewMode === "list") {
      return h(
        "div",
        { className: "pf-lib-table-wrap" },
        h(
          "table",
          { className: "pf-lib-table" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              h("th", { className: "pf-lib-cell-main" }, "论文"),
              h("th", { className: "pf-lib-cell-kind" }, "类型"),
              h("th", { className: "pf-lib-cell-year" }, "年份"),
              h("th", { className: "pf-lib-cell-metrics" }, "结构"),
              h("th", { className: "pf-lib-cell-updated" }, "更新"),
              h("th", { className: "pf-lib-cell-actions" }, ""),
            ),
          ),
          h(
            "tbody",
            null,
            filtered.map((paper) =>
              h(LibraryRow, {
                key: paper.id,
                paper,
                onOpen: () => onOpenForest(paper.id),
                onReader: onOpenReader ? () => onOpenReader(paper.id) : undefined,
              }),
            ),
          ),
        ),
      );
    }
    if (viewMode === "board") return renderBoard();
    return h("div", { className: "pf-lib-grid" }, filtered.map(renderCard));
  };

  return h(
    "div",
    { className: "pf-page pf-library-page" },
    h(
      "header",
      { className: "pf-lib-head" },
      h(
        "div",
        { className: "pf-lib-head-copy" },
        h("span", { className: "pf-eyebrow" }, isWriting ? "Writing" : "Library"),
        h("h1", null, isWriting ? "论文写作" : "论文库"),
        h(
          "p",
          null,
          `${formatNumber(papers.length)} 篇论文 · ${formatNumber(counts.trees)} 棵结构树 · ${formatNumber(counts.nodes)} 个节点 · ${formatNumber(counts.concepts)} 个概念`,
        ),
        h(
          "div",
          { className: "pf-lib-root", title: overview?.root || "" },
          h(IconFolder, { size: 13 }),
          h("span", null, basename(overview?.root) || "未连接论文库"),
          h("em", null, isWriting ? "模型生成目录" : "插件数据目录"),
        ),
      ),
      h(
        "div",
        { className: "pf-lib-head-actions" },
        h(Segmented, { size: "sm", value: viewMode, onChange: onViewMode, options: viewOptions(), ariaLabel: isWriting ? "论文写作展示方式" : "论文库展示方式" }),
        h(IconButton, { label: "重新索引", icon: h(IconRefresh, { size: 17 }), onClick: onRefresh, disabled: busy }),
        isWriting ? null : h(IconButton, { label: "上传论文", icon: h(IconUpload, { size: 17 }), onClick: onUpload }),
        h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onOpenSettings }),
      ),
    ),
    h(
      "div",
      { className: cx("pf-lib-toolbar", stacked && "is-stacked"), ref: toolbarRef },
      h(
        "div",
        { className: "pf-lib-search" },
        h(SearchField, { value: query, onChange: (value) => update({ query: value }), placeholder: "搜索标题、作者、摘要…", size: "sm" }),
      ),
      h(
        "div",
        { className: "pf-lib-filters" },
        filterChips.map((chip) =>
          h(
            "button",
            {
              key: chip.value,
              type: "button",
              className: cx("pf-filter-chip", kind === chip.value && "is-active"),
              onClick: () => update({ kind: chip.value }),
            },
            chip.label,
            h("em", null, chip.count),
          ),
        ),
      ),
      h(SortMenu, { value: sort, onChange: (value) => update({ sort: value }) }),
      h("span", { className: "pf-lib-count" }, query || kind !== "all" ? `${filtered.length} / ${papers.length}` : `${papers.length} 篇`),
    ),
    body(),
  );
}

exports.authorsOf = authorsOf;
exports.venueOf = venueOf;
exports.statusLabel = statusLabel;
exports.kindLabel = kindLabel;
exports.kindShort = kindShort;
exports.LibraryPage = LibraryPage;

},
"src/client/papers.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, EmptyState, IconButton, KindBadge, SectionTitle, basename, cx, formatNumber, timeAgo } = __require("src/client/components.js");
const { IconArrowRight, IconBook, IconChevronRight, IconClock, IconGraph, IconReader, IconSpark, IconTrash, IconTree, IconUpload } = __require("src/client/icons.js");
const { authorsOf, kindLabel, statusLabel, venueOf } = __require("src/client/library.js");

const h = React.createElement;
const { useMemo } = React;

function PaperIdentity({ paper }) {
  return h(
    "span",
    { className: "pf-paper-identity" },
    h(KindBadge, { kind: paper.kind }),
    h("span", null, statusLabel(paper.status)),
  );
}

function CurrentCard({ paper, onOpenForest, onOpenReader, onOpenGraph }) {
  return h(
    "article",
    { className: cx("pf-current-card", `is-${paper.kind}`) },
    h(
      "div",
      { className: "pf-current-main" },
      h(
        "div",
        { className: "pf-current-kicker" },
        h("span", { className: "pf-live-dot" }),
        h("span", { className: "pf-eyebrow" }, "Current"),
        h(PaperIdentity, { paper }),
      ),
      h("h2", { className: "pf-current-title" }, paper.title),
      paper.summary ? h("p", { className: "pf-current-summary" }, paper.summary) : null,
      h(
        "div",
        { className: "pf-current-meta" },
        authorsOf(paper) ? h("span", null, h(IconBook, { size: 13 }), authorsOf(paper)) : null,
        venueOf(paper) ? h("span", null, h(IconClock, { size: 13 }), venueOf(paper)) : null,
        h("span", null, h(IconTree, { size: 13 }), `${paper.treeCount} 棵树`),
        h("span", null, h(IconGraph, { size: 13 }), `${paper.nodeCount} 个节点`),
        h("span", null, h(IconSpark, { size: 13 }), `${paper.conceptCount} 个概念`),
      ),
      h(
        "div",
        { className: "pf-current-actions" },
        h(Button, { variant: "primary", icon: h(IconTree, { size: 15 }), onClick: onOpenForest }, "继续进入森林"),
        h(Button, { icon: h(IconReader, { size: 15 }), onClick: onOpenReader }, "精读全文"),
        onOpenGraph ? h(Button, { variant: "ghost", icon: h(IconGraph, { size: 15 }), onClick: onOpenGraph }, "概念网络") : null,
      ),
    ),
    h(
      "aside",
      { className: "pf-current-side" },
      h("span", { className: "pf-current-side-mark" }, h(IconBook, { size: 30 })),
      h("strong", null, kindLabel(paper)),
      h("span", null, paper.details?.year ? `${paper.details.year} 年` : "年份未记录"),
      h("span", { className: "pf-current-side-updated" }, `更新于 ${timeAgo(paper.updatedAt)}`),
    ),
  );
}

function RecentRow({ entry, index, onOpen, onReader, onRemove }) {
  const { paper } = entry;
  return h(
    "div",
    { className: "pf-recent-row" },
    h("span", { className: "pf-recent-index" }, String(index + 1).padStart(2, "0")),
    h(
      "button",
      {
        type: "button",
        className: "pf-recent-main",
        onClick: onOpen,
        title: paper.title,
      },
      h("span", { className: "pf-recent-title" }, paper.title),
      h(
        "span",
        { className: "pf-recent-meta" },
        h(KindBadge, { kind: paper.kind }),
        h("span", null, venueOf(paper) || paper.id),
        h("span", null, `${paper.treeCount} 树 · ${paper.nodeCount} 节点`),
      ),
    ),
    h(
      "span",
      { className: "pf-recent-time" },
      h(IconClock, { size: 13 }),
      entry.at ? timeAgo(entry.at) : "刚刚",
    ),
    h(
      "div",
      { className: "pf-recent-actions" },
      h(IconButton, { label: "精读全文", icon: h(IconReader, { size: 15 }), size: "sm", onClick: onReader }),
      h(IconButton, { label: "移出记录", icon: h(IconTrash, { size: 15 }), size: "sm", onClick: onRemove }),
      h(IconChevronRight, { size: 15, className: "pf-recent-arrow" }),
    ),
  );
}

function PapersPage({
  papers,
  root,
  currentId,
  recent,
  onOpenForest,
  onOpenReader,
  onOpenGraph,
  onRemoveRecent,
  onClearRecent,
  onBrowse,
  onUpload,
}) {
  const byId = useMemo(() => new Map(papers.map((paper) => [paper.id, paper])), [papers]);
  const current = byId.get(currentId) || null;
  const records = useMemo(
    () =>
      (recent ?? [])
        .map((entry) => ({ ...entry, paper: byId.get(entry.id) }))
        .filter((entry) => entry.paper)
        .sort((a, b) => (b.at || 0) - (a.at || 0)),
    [recent, byId],
  );
  const others = records.filter((entry) => entry.paper.id !== current?.id);

  return h(
    "div",
    { className: "pf-page pf-papers-page" },
    h(
      "header",
      { className: "pf-papers-head" },
      h(
        "div",
        null,
        h("span", { className: "pf-eyebrow" }, "Current"),
        h("h1", null, "论文面板"),
        h("p", null, "当前在看的论文与最近打开过的记录。从记录里可以直接回到森林或精读页面。"),
      ),
      h(
        "div",
        { className: "pf-papers-head-actions" },
        h(Button, { size: "sm", icon: h(IconBook, { size: 15 }), onClick: onBrowse }, "浏览全部论文"),
        onUpload ? h(Button, { size: "sm", variant: "ghost", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传") : null,
      ),
    ),
    !papers.length
      ? h(EmptyState, {
          title: "论文库还是空的",
          description: "先上传或解析一篇论文，这里会记录你的阅读轨迹。",
          action: h(Button, { variant: "primary", icon: h(IconUpload, { size: 15 }), onClick: onUpload }, "上传论文"),
        })
      : current
        ? h(CurrentCard, {
            paper: current,
            onOpenForest: () => onOpenForest(current.id),
            onOpenReader: () => onOpenReader(current.id),
            onOpenGraph: onOpenGraph ? () => onOpenGraph(current.id) : null,
          })
        : h(
            "div",
            { className: "pf-papers-hint" },
            h(IconBook, { size: 22 }),
            h("div", null, h("strong", null, "还没有当前论文"), h("p", null, "从论文库选择一篇，或从下面最近记录里继续。")),
            h(Button, { size: "sm", onClick: onBrowse, trailing: h(IconArrowRight, { size: 14 }) }, "去论文库"),
          ),
    h(
      "section",
      { className: "pf-recent-section" },
      h(SectionTitle, {
        eyebrow: "Recent",
        title: "最近打开",
        description: others.length ? "最多保留 12 条记录。" : "打开论文后会自动记录。",
        actions: others.length
          ? h(Button, { size: "sm", variant: "ghost", icon: h(IconTrash, { size: 14 }), onClick: onClearRecent }, "清空记录")
          : null,
      }),
      others.length
        ? h(
            "div",
            { className: "pf-recent-list" },
            others.map((entry, index) =>
              h(RecentRow, {
                key: entry.id,
                entry,
                index,
                onOpen: () => onOpenForest(entry.paper.id),
                onReader: () => onOpenReader(entry.paper.id),
                onRemove: () => onRemoveRecent(entry.paper.id),
              }),
            ),
          )
        : h(
            "div",
            { className: "pf-recent-empty" },
            h(IconClock, { size: 20 }),
            h(
              "p",
              null,
              current ? "还没有其他论文的记录。" : "打开论文后，最近记录会出现在这里。",
            ),
            h(Button, { size: "sm", variant: "ghost", icon: h(IconChevronRight, { size: 14 }), onClick: onBrowse }, "浏览论文库"),
          ),
    ),
    h(
      "footer",
      { className: "pf-papers-foot" },
      h("span", { className: "pf-muted" }, `论文库：${basename(root) || "插件数据目录"}`),
      h("span", { className: "pf-muted" }, `${formatNumber(papers.length)} 篇论文 · ${formatNumber(papers.reduce((sum, paper) => sum + (Number(paper.treeCount) || 0), 0))} 棵结构树`),
    ),
  );
}

exports.PapersPage = PapersPage;

},
"src/client/forest.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { useEffect, useMemo, useRef, useState } = __require("react");
const { api } = __require("src/client/http.js");
const { Button, EmptyState, Spinner, IconButton, Markdown } = __require("src/client/components.js");
const { IconBack, IconGraph, IconReader } = __require("src/client/icons.js");
const { renderTreeGraph, setupCanvasPanZoom } = __require("src/client/tree-canvas.js");

const h = React.createElement;
const MAX_NODE_DEPTH = 256;

/** 把 pmeta 树摊平成节点 Map；祖先重复、自环与超深结构在这里直接止步。 */
function buildNodeMap(root) {
  const map = new Map();
  if (!root || typeof root !== "object") return map;
  const stack = [{ item: root, ancestors: new Set(), depth: 0 }];
  while (stack.length > 0) {
    const { item, ancestors, depth } = stack.pop();
    if (!item || typeof item !== "object" || depth > MAX_NODE_DEPTH) continue;
    const id = String(item.id ?? "").trim();
    if (!id || ancestors.has(id) || map.has(id)) continue;
    const nextAncestors = new Set(ancestors);
    nextAncestors.add(id);
    const childItems = logicalChildren(item, id, nextAncestors);
    const childIds = [];
    for (const child of childItems) {
      if (!child || typeof child !== "object") continue;
      const childId = String(child.id ?? "").trim();
      if (!childId || nextAncestors.has(childId) || childIds.includes(childId)) continue;
      childIds.push(childId);
    }
    map.set(id, {
      id,
      title: item.name || id,
      tag: item.tag || "",
      summary: item.summary || "",
      address: item.address || "",
      type: /概念/.test(item.tag || "") ? "concept" : "skeleton",
      children: childIds,
      links: [],
    });
    for (let index = childItems.length - 1; index >= 0; index -= 1) {
      const child = childItems[index];
      if (!child || typeof child !== "object") continue;
      stack.push({ item: child, ancestors: nextAncestors, depth: depth + 1 });
    }
  }
  return map;
}

// 综述数据可能把整棵树包在“与当前节点同 id”的外壳节点里。
// 外壳不单独建节点，而是把它的 children 递进到当前节点这一层。
function logicalChildren(item, ownId, ancestors) {
  const result = [];
  const pending = [];
  const children = Array.isArray(item.children) ? item.children : [];
  for (let index = children.length - 1; index >= 0; index -= 1) {
    pending.push({ child: children[index], wrapperDepth: 0 });
  }
  while (pending.length > 0) {
    const { child, wrapperDepth } = pending.pop();
    if (!child || typeof child !== "object") continue;
    const childId = String(child.id ?? "").trim();
    if (!childId) continue;
    if (ownId && childId === ownId) {
      if (wrapperDepth >= MAX_NODE_DEPTH) continue;
      const grandchildren = Array.isArray(child.children) ? child.children : [];
      for (let index = grandchildren.length - 1; index >= 0; index -= 1) {
        pending.push({ child: grandchildren[index], wrapperDepth: wrapperDepth + 1 });
      }
      continue;
    }
    if (ancestors.has(childId)) continue;
    result.push(child);
  }
  return result;
}

/**
 * 森林页：移植自原网站的可视化树。
 * 布局/交互与 web 版保持一致：顶部论文头 + 树标签页，中间 SVG 画布（平移/缩放），
 * 右侧节点详情；点节点走 /paper-forest/api/node。
 */
function ForestPage({
  forestId,
  papers = [],
  area = "library",
  initialTreeId = "",
  initialNodeId = "",
  onOpenGraph,
  onOpenReader,
  onConcept,
  onBack,
}) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [activeTreeId, setActiveTreeId] = useState("");
  const [activeId, setActiveId] = useState("");
  const [nodeDetail, setNodeDetail] = useState(null);
  const [loadingNode, setLoadingNode] = useState(false);
  const [treeError, setTreeError] = useState("");
  const [retryTick, setRetryTick] = useState(0);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const panRef = useRef(null);
  const initialSelectionRef = useRef("");

  useEffect(() => {
    let alive = true;
    setDetail(null);
    setError("");
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
    setTreeError("");
    initialSelectionRef.current = initialNodeId || "";
    api(`forest/${encodeURIComponent(forestId)}`, { area })
      .then((res) => {
        if (!alive) return;
        if (!res?.ok) {
          setError(res?.reason || "读取论文森林失败");
          return;
        }
        const trees = Array.isArray(res.trees) ? res.trees : [];
        const wantedTree = initialTreeId && trees.some((item) => item.id === initialTreeId)
          ? initialTreeId
          : trees[0]?.id ?? "";
        setDetail(res);
        setActiveTreeId(wantedTree);
      })
      .catch((err) => alive && setError(err?.message || String(err)));
    return () => {
      alive = false;
    };
  }, [forestId, area, initialTreeId, initialNodeId]);

  const selectTree = (treeId) => {
    if (treeId === activeTreeId) return;
    setActiveTreeId(treeId);
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
    setTreeError("");
  };
  const retryTreeGraph = () => {
    setTreeError("");
    setRetryTick((tick) => tick + 1);
  };

  const tree = useMemo(
    () => detail?.trees?.find((item) => item.id === activeTreeId) ?? detail?.trees?.[0] ?? null,
    [detail, activeTreeId],
  );
  const treeForestId = tree?.forestId || forestId;
  const treeKeyId = tree?.treeId || tree?.id || activeTreeId;

  const nodes = useMemo(() => {
    if (!tree?.root) return new Map();
    return buildNodeMap(tree.root);
  }, [tree]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !tree?.root) return undefined;
    const controller = new AbortController();
    panRef.current = null;
    canvas.innerHTML = "";
    try {
      const result = renderTreeGraph({
        canvas,
        wrap,
        nodes,
        rootId: tree.root.id,
        activeNodeId: activeId,
        currentType: detail?.paper?.kind,
        treeTitle: tree.title,
        onNodeClick: (id) => setActiveId(id),
        signal: controller.signal,
      });
      if (result) setupCanvasPanZoom({ canvas, wrap, panRef, signal: controller.signal });
      setTreeError("");
    } catch (err) {
      panRef.current = null;
      canvas.innerHTML = "";
      setTreeError(err?.message || String(err));
    }
    return () => controller.abort();
    // 只在切换树时重建画布；选中态由单独 effect 处理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, nodes, detail?.paper?.kind, retryTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.querySelectorAll(".tree-svg-node").forEach((node) => {
      node.classList.toggle("active", node.dataset.id === activeId);
    });
  }, [activeId]);

  useEffect(() => {
    setActiveId("");
    setNodeDetail(null);
    setLoadingNode(false);
  }, [activeTreeId]);

  useEffect(() => {
    if (!activeTreeId) return;
    const pending = initialSelectionRef.current;
    if (!pending) return;
    initialSelectionRef.current = "";
    if (nodes.has(pending)) setActiveId(pending);
  }, [activeTreeId, nodes]);

  useEffect(() => {
    if (!activeId || !nodes.has(activeId)) {
      setNodeDetail(null);
      setLoadingNode(false);
      return undefined;
    }
    let alive = true;
    setLoadingNode(true);
    api(`node?forest=${encodeURIComponent(treeForestId)}&tree=${encodeURIComponent(treeKeyId)}&id=${encodeURIComponent(activeId)}`, { area })
      .then((res) => {
        if (!alive) return;
        setNodeDetail(res?.ok ? res : null);
      })
      .catch(() => alive && setNodeDetail(null))
      .finally(() => alive && setLoadingNode(false));
    return () => {
      alive = false;
    };
  }, [activeId, treeForestId, treeKeyId, nodes, area]);

  if (error) {
    return h(
      "div",
      { className: "pf-fshell" },
      h(EmptyState, { title: "读不到这篇论文", description: error, action: h(Button, { variant: "ghost", onClick: () => onBack?.() }, "返回") }),
    );
  }
  if (!detail) {
    return h("div", { className: "pf-fshell" }, h("div", { className: "pf-floading" }, h(Spinner, { size: 18 }), "正在读取森林…"));
  }

  const paper = detail.paper ?? {};
  const hasReader = Boolean(paper.sources?.zh || paper.sources?.en);
  return h(
    "div",
    { className: "pf-fshell" },
    h(
      "div",
      { className: "pf-fbar" },
      h(IconButton, { label: "返回", icon: h(IconBack, { size: 16 }), onClick: () => onBack?.() }),
      h(
        "div",
        { className: "pf-ftitle" },
        h("div", { className: "pf-fkicker" }, paper.kind === "survey" ? "综述" : "研究论文"),
        h("div", { className: "pf-fname", title: paper.title }, paper.title || forestId),
      ),
      h(
        "div",
        { className: "pf-factions" },
        h(Button, { variant: "ghost", size: "sm", icon: h(IconGraph, { size: 15 }), onClick: () => onOpenGraph?.(treeForestId) }, "概念网络"),
        hasReader && onOpenReader
          ? h(Button, { variant: "ghost", size: "sm", icon: h(IconReader, { size: 15 }), onClick: () => onOpenReader?.(treeForestId) }, "精读原文")
          : null,
      ),
    ),
    h(
      "div",
      { className: "pf-ftabs" },
      (detail.trees ?? []).map((item) =>
        h(
          "button",
          {
            key: item.id,
            type: "button",
            className: `pf-ftab${item.id === activeTreeId ? " is-active" : ""}`,
            onClick: () => selectTree(item.id),
          },
          h("span", null, item.title || item.id),
          h("em", { className: "pf-ftab-count" }, item.nodeCount ?? "—"),
        ),
      ),

    ),
    h(
      "div",
      { className: "pf-fbody" },
      h(
        "div",
        { className: "pf-fstage", ref: wrapRef, tabIndex: 0, role: "region", "aria-label": "森林结构图，可拖动平移" },
        treeError
          ? h(
              "div",
              { className: "pf-fstage-fallback", role: "alert" },
              h(EmptyState, {
                icon: h(IconGraph, { size: 26 }),
                title: "这棵树暂时画不出来",
                description: `结构图绘制失败：${treeError}。页面其余内容不受影响，可以重试或换一棵树查看。`,
                action: h(Button, { variant: "secondary", size: "sm", onClick: retryTreeGraph }, "重试绘制"),
              }),
            )
          : h(
              React.Fragment,
              null,
              nodes.size === 0
                ? h("div", { className: "pf-fempty" }, "这棵树没有节点内容")
                : null,
              h("div", { className: "pf-fcanvas", ref: canvasRef }),
              h("span", { className: "pf-fhint" }, "拖动平移 · Shift+滚轮左右 · Ctrl+滚轮缩放 · 方向键移动"),
              h(
                "div",
                { className: "pf-fzoom" },
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-fit", title: "全览整棵树" }, "⤢"),
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-out", title: "缩小" }, "−"),
                h("span", { className: "pf-fzoom-val" }, "100%"),
                h("button", { type: "button", className: "pf-fzoom-btn pf-zoom-in", title: "放大" }, "+"),
              ),
            ),
      ),
      nodeDetail || loadingNode
        ? h(
            "aside",
            { className: "pf-fdetail is-open" },
            h("button", { type: "button", className: "pf-fdetail-close", "aria-label": "收起详情", onClick: () => setActiveId("") }, "×"),
            loadingNode
              ? h("div", { className: "pf-fdetail-loading" }, h(Spinner, { size: 16 }))
              : h(NodeDetailPanel, { detail: nodeDetail, tree, area, onConcept, onSelectNode: (id) => setActiveId(id) }),
          )
        : null,
    ),
  );
}

function splitNodeSections(content) {
  const lines = String(content ?? "").split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      current = { title: match[1], body: [] };
      sections.push(current);
      continue;
    }
    if (current) current.body.push(line);
  }
  return sections
    .map((section) => ({ title: section.title, body: section.body.join("\n").trim() }))
    .filter((section) => section.body && !/^一句话/.test(section.title));
}

function badgeList(detail) {
  const node = detail.node ?? {};
  const fm = detail.frontmatter ?? {};
  const tag = node.tag || "";
  const isConcept = /概念/.test(tag) || /^concept/i.test(node.id || "");
  const items = [{ label: isConcept ? "概念" : "结构", tone: isConcept ? "concept" : "skeleton" }];
  if (tag) items.push({ label: tag, tone: "tag" });
  const status = fm.status || "";
  if (status === "verified") items.push({ label: "已核验", tone: "ok" });
  else if (status === "draft") items.push({ label: "草稿", tone: "warn" });
  if (fm.confidence) items.push({ label: `置信度 ${fm.confidence}`, tone: "muted" });
  if (fm.anchor) items.push({ label: `§ ${fm.anchor}`, tone: "muted" });
  return items;
}

function NodeDetailPanel({ detail, tree, area = "library", onConcept, onSelectNode }) {
  const node = detail.node ?? {};
  const parsedSections = splitNodeSections(detail.content);
  const sections = parsedSections.length
    ? parsedSections
    : detail.content
      ? [{ title: "内容", body: detail.content }]
      : [];
  const related = detail.related ?? [];
  const children = node.children ?? [];
  const citations = Array.isArray(detail.frontmatter?.sources) ? detail.frontmatter.sources : [];
  return h(
    "div",
    { className: "pf-fdwrap" },
    h(
      "header",
      { className: "pf-fdhead" },
      h("div", { className: "pf-fdkicker" }, [tree?.title, node.tag].filter(Boolean).join(" · ") || "节点详情"),
      h("h2", { className: "pf-fdtitle" }, node.title || node.id),
      h(
        "div",
        { className: "pf-fdbadges" },
        badgeList(detail).map((badge, index) =>
          h("span", { key: index, className: `pf-fdbadge is-${badge.tone}` }, badge.label),
        ),
      ),
      node.summary ? h("p", { className: "pf-fdsummary" }, node.summary) : null,
    ),
    h(
      "div",
      { className: "pf-fdbody" },
      sections.map((section, index) =>
        h(
          "section",
          { key: index, className: "pf-fdsec" },
          h("h3", { className: "pf-fdsec-title" }, section.title),
          h("div", { className: "pf-fdsec-body" }, h(Markdown, { content: section.body, area })),
        ),
      ),
      related.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "相关概念"),
            h(
              "div",
              { className: "pf-fdchips" },
              related.map((item) =>
                h(
                  "button",
                  { key: item.id, type: "button", className: "pf-fdchip", onClick: () => onConcept?.(item.id) },
                  h("span", { className: "pf-fdchip-dot" }),
                  item.title || item.id,
                ),
              ),
            ),
          )
        : null,
      children.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "下挂节点"),
            h(
              "div",
              { className: "pf-fdchildren" },
              children.map((child) =>
                h(
                  "button",
                  { key: child.id, type: "button", className: "pf-fdchild", onClick: () => onSelectNode?.(child.id) },
                  h("span", { className: "pf-fdchild-main" }, child.title || child.id),
                  child.tag ? h("span", { className: "pf-fdchild-tag" }, child.tag) : null,
                  h("span", { className: "pf-fdchild-arrow" }, "›"),
                ),
              ),
            ),
          )
        : null,
      citations.length
        ? h(
            "div",
            { className: "pf-fdpanel" },
            h("h3", { className: "pf-fdpanel-title" }, "论文摘录"),
            citations.map((item, index) =>
              h(
                "div",
                { key: index, className: "pf-fdcite" },
                h("div", { className: "pf-fdcite-title" }, item.paper || item.title || "摘录"),
                h("blockquote", { className: "pf-fdcite-quote" }, item.content || ""),
              ),
            ),
          )
        : null,
      detail.file ? h("div", { className: "pf-fdmeta" }, "来源文件 ", h("code", null, detail.file)) : null,
    ),
  );
}

exports.ForestPage = ForestPage;

},
"src/client/tree-canvas.js": function (module, exports, __require) {
/**
 * tree-canvas.js —— 从 paper2forest 原网站（common.js）移植的 SVG 森林树渲染器。
 *
 * 保持原站观感：横向 tidy 布局、概念索引框、虚线关联、平移缩放、点击详情。
 * 与原站差异：
 *  - 不依赖 KaTeX / 全局 document 工具，全部函数导出、容器由调用方提供；
 *  - 悬停摘要改为原生 <title> 气泡，避免挂到 document.body；
 *  - 事件监听统一用 AbortController，随组件卸载自动解绑。
 */

const NODE_W = 176;
const NODE_H = 46;
const H_GAP = 70;
const V_GAP = 14;

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function childrenOf(nodes, id) {
  const n = nodes.get(id);
  if (!n) return [];
  return (Array.isArray(n.children) ? n.children : []).filter((cid) => nodes.has(cid));
}

/** 与站点一致的图结构：概念多父挂 id#n 实例；skeleton links 生成树内关联边。 */
function buildGraphNodes(nodes, rootId) {
  const graph = new Map();
  const instSeq = new Map();
  const relEdges = [];

  const mountKey = (realId) => {
    const n = instSeq.get(realId) || 0;
    instSeq.set(realId, n + 1);
    return n === 0 ? realId : realId + "#" + n;
  };

  const isConceptNode = (id) => {
    const n = nodes.get(id);
    return !!n && (n.type === "concept" || n.tag === "概念");
  };

  const walk = (realId, key, chain) => {
    if (!realId || graph.has(key) || chain.has(realId)) return false;
    const n = nodes.get(realId);
    if (!n) return false;
    const g = {
      id: key,
      nodeId: realId,
      node: n,
      type: n.tag === "概念" || n.tag === "文献" ? n.tag : n.type,
      children: [],
    };
    graph.set(key, g);
    // 当前节点必须先进入 chain，否则「根节点把自己列为子节点」会被当成
    // 新节点并产生自环（综述 pmeta 中确实出现过这种数据）。
    const nextChain = new Set(chain);
    nextChain.add(realId);
    const kids = [];
    const seenKid = new Set();
    for (const c of childrenOf(nodes, realId)) {
      if (!c || seenKid.has(c) || nextChain.has(c)) continue;
      seenKid.add(c);
      kids.push(isConceptNode(c) ? [c, mountKey(c)] : [c, c]);
    }
    for (const [rid, ck] of kids) {
      // 只有本次真正创建的子节点才建立边；已存在/祖先节点不再挂回来。
      if (walk(rid, ck, nextChain)) g.children.push(ck);
    }
    return true;
  };

  walk(rootId, rootId, new Set());

  for (const n of nodes.values()) {
    if (n.type !== "skeleton" || !Array.isArray(n.links)) continue;
    for (const l of n.links) {
      const t = l?.target;
      if (!t || t.startsWith("concept-")) continue;
      if (t === n.id) continue;
      if (graph.has(t) && nodes.get(t)?.type === "skeleton") {
        const dup = relEdges.find((x) => (x.from === t && x.to === n.id) || (x.from === n.id && x.to === t));
        if (!dup) relEdges.push({ from: n.id, to: t, rel: l.rel || "related" });
      }
    }
  }
  return { graph, relEdges };
}

function calcNodeHeight(g) {
  const label = String(g.node.title || g.node.summary || g.id || "");
  // 12px 字号下每行约 14 个字；CSS 只显示两行，高度也必须按两行封顶。
  const perLine = 14;
  const lines = label.length > perLine * 1.6 ? 2 : 1;
  return lines === 2 ? NODE_H + 16 : NODE_H;
}

/**
 * 纯布局计算：显式栈遍历，不依赖调用栈，遇到环或重复子边也保证有界结束。
 * 返回 { nodeLayouts, edges }；普通无环树与旧实现保持相同坐标。
 */
function computeTreeLayout(graph, rootId, relEdges) {
  const heightOf = new Map();
  for (const g of graph.values()) heightOf.set(g.id, calcNodeHeight(g));

  const layouts = new Map();
  const edges = [];
  let cursorY = 0;

  // 先构造从 root 可达的生成树（每个节点只访问一次，环和重复边被忽略）。
  const order = [];
  const depthOf = new Map();
  const treeChildren = new Map();
  const seen = new Set();
  if (graph.has(rootId)) {
    const stack = [{ id: rootId, depth: 0 }];
    seen.add(rootId);
    while (stack.length > 0) {
      const { id, depth } = stack.pop();
      const g = graph.get(id);
      if (!g) continue;
      order.push(id);
      depthOf.set(id, depth);
      const kids = [];
      const childSeen = new Set();
      for (const child of Array.isArray(g.children) ? g.children : []) {
        if (!child || child === id || !graph.has(child) || seen.has(child) || childSeen.has(child)) continue;
        childSeen.add(child);
        seen.add(child);
        kids.push(child);
      }
      treeChildren.set(id, kids);
      for (let index = kids.length - 1; index >= 0; index -= 1) {
        stack.push({ id: kids[index], depth: depth + 1 });
      }
    }
  }

  // 叶子按原有先序顺序分配 y，保证平移/间距与旧算法一致。
  for (const id of order) {
    const kids = treeChildren.get(id) || [];
    if (kids.length > 0) continue;
    const y = cursorY;
    cursorY += (heightOf.get(id) || NODE_H) + V_GAP;
    layouts.set(id, { y, h: heightOf.get(id) || NODE_H });
  }
  const childEdgeSeen = new Set();
  // 逆先序即为“子节点先于父节点”的后序：自底向上求父节点均值和边。
  for (let index = order.length - 1; index >= 0; index -= 1) {
    const id = order[index];
    const kids = treeChildren.get(id) || [];
    if (kids.length === 0) continue;
    let sumY = 0;
    for (const child of kids) {
      const childLayout = layouts.get(child);
      if (!childLayout) continue;
      const childType = graph.get(child)?.type;
      const edgeKey = `${id}\u0000${child}`;
      if (!childEdgeSeen.has(edgeKey)) {
        childEdgeSeen.add(edgeKey);
        edges.push({ from: id, to: child, type: childType === "概念" || childType === "文献" ? "concept" : "skeleton" });
      }
      sumY += childLayout.y;
    }
    const childLayouts = kids.map((child) => layouts.get(child)).filter(Boolean);
    const y = childLayouts.length > 0 ? sumY / childLayouts.length : 0;
    layouts.set(id, { y, h: heightOf.get(id) || NODE_H });
  }

  const nodeLayouts = new Map();
  for (const [id, l] of layouts) {
    const depth = depthOf.get(id) || 0;
    nodeLayouts.set(id, { x: depth * (NODE_W + H_GAP), y: l.y, depth, height: l.h });
  }
  const relEdgeSeen = new Set();
  for (const e of relEdges || []) {
    if (!e || e.from === e.to) continue;
    if (!layouts.has(e.from) || !layouts.has(e.to)) continue;
    const edgeKey = `${e.from}\u0000${e.to}`;
    if (relEdgeSeen.has(edgeKey)) continue;
    relEdgeSeen.add(edgeKey);
    edges.push({ from: e.from, to: e.to, type: "rel", rel: e.rel });
  }
  return { nodeLayouts, edges };
}

/**
 * 渲染 SVG 树到 opts.canvas。
 * opts: { canvas, wrap, nodes:Map, rootId, activeNodeId, currentType, treeTitle, onNodeClick, signal }
 * 返回 { graph, nodeLayouts } 或 null。
 */
function renderTreeGraph(opts) {
  const { canvas, nodes, rootId, activeNodeId, currentType, treeTitle, onNodeClick, signal } = opts;
  if (!canvas) return null;
  canvas.innerHTML = "";
  const { graph, relEdges } = buildGraphNodes(nodes, rootId);
  if (!graph.has(rootId)) return null;

  const { nodeLayouts, edges } = computeTreeLayout(graph, rootId, relEdges);

  let maxX = 0;
  let maxY = 0;
  let minY = Infinity;
  for (const l of nodeLayouts.values()) {
    maxX = Math.max(maxX, l.x + NODE_W);
    maxY = Math.max(maxY, l.y + (l.height || NODE_H));
    minY = Math.min(minY, l.y);
  }
  if (!isFinite(minY)) minY = 0;

  const BOX_GAP = 120;
  const BOX_PAD = 16;
  const NODE_PAD = 8;
  const isConceptGraph = (g) => !!g && (g.type === "概念" || g.type === "concept" || (g.node && (g.node.tag === "概念" || g.node.type === "concept")));
  const conceptGroups = new Map();
  for (const [key, l] of nodeLayouts) {
    const g = graph.get(key);
    if (!isConceptGraph(g)) continue;
    const realId = g.nodeId || key;
    if (!conceptGroups.has(realId)) conceptGroups.set(realId, { realId, node: g.node, instances: [] });
    conceptGroups.get(realId).instances.push({ x: l.x, y: l.y, h: l.height || NODE_H });
  }
  const firstYOf = (grp) => Math.min(...grp.instances.map((i) => i.y));
  const groups = [...conceptGroups.values()].sort((a, b) => firstYOf(a) - firstYOf(b));
  let boxCursor = -Infinity;
  for (const grp of groups) {
    const h = calcNodeHeight({ node: grp.node });
    const y = Math.max(firstYOf(grp), boxCursor);
    grp.entry = { y, h };
    boxCursor = y + h + V_GAP;
  }
  const boxX = maxX + BOX_GAP;
  const boxTop = groups.length ? Math.min(minY, groups[0].entry.y) : minY;
  const lastGrp = groups[groups.length - 1];
  const boxBottom = groups.length ? Math.max(maxY, lastGrp.entry.y + lastGrp.entry.h) : maxY;

  const contentW = groups.length ? boxX + NODE_W + BOX_PAD : maxX;
  const contentH = Math.max(maxY, boxBottom);
  const svgW = Math.max(contentW * 2.2, 3000);
  const svgH = Math.max(contentH * 2, 1500);
  const offsetX = (svgW - contentW) / 2;
  const offsetY = (svgH - contentH) / 2;

  const nodeSvg = (x, y, h, cls, id, label, tag, tagColor, isRootNode, summary) => `
      <g class="${cls}" data-id="${esc(id)}" role="button" tabindex="0" aria-label="${esc(label)}" transform="translate(${x} ${y})">
        <title>${esc(summary || label)}</title>
        <rect class="node-bg" width="${NODE_W}" height="${h}" rx="10"/>
        <foreignObject x="0" y="0" width="${NODE_W}" height="${h}">
          <div xmlns="http://www.w3.org/1999/xhtml" class="node-html">
            <div class="node-label-text ${isRootNode ? "root" : ""}">${esc(label)}</div>
            <div class="node-type-tag" style="color:${tagColor}">${esc(tag)}</div>
          </div>
        </foreignObject>
      </g>`;

  let svg = `<svg width="${svgW}" height="${svgH}" xmlns="http://www.w3.org/2000/svg">`;

  if (groups.length) {
    svg += `<rect class="concept-index-box" x="${boxX - BOX_PAD + offsetX}" y="${boxTop - BOX_PAD + offsetY}" width="${NODE_W + BOX_PAD * 2}" height="${boxBottom - boxTop + BOX_PAD * 2}" rx="12"/>`;
  }

  for (const grp of groups) {
    const ex = boxX + offsetX;
    const ey = grp.entry.y + NODE_PAD + grp.entry.h / 2 + offsetY;
    for (const inst of grp.instances) {
      const ix = inst.x + NODE_W + offsetX;
      const iy = inst.y + NODE_PAD + inst.h / 2 + offsetY;
      const cx = (ex + ix) / 2;
      svg += `<path class="concept-index-link" d="M ${ex} ${ey} C ${cx} ${ey}, ${cx} ${iy}, ${ix} ${iy}"/>`;
    }
  }

  for (const e of edges) {
    const a = nodeLayouts.get(e.from);
    const b = nodeLayouts.get(e.to);
    if (!a || !b) continue;
    const ah = a.height || NODE_H;
    const bh = b.height || NODE_H;
    const x1 = a.x + NODE_W + offsetX;
    const y1 = a.y + ah / 2 + offsetY;
    const x2 = b.x + offsetX;
    const y2 = b.y + bh / 2 + offsetY;
    const mx = (x1 + x2) / 2;
    const cls = e.type === "concept" ? "tree-svg-edge concept" : e.type === "rel" ? "tree-svg-edge rel" : "tree-svg-edge skeleton";
    svg += `<path class="${cls}" d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}"/>`;
  }

  for (const [id, l] of nodeLayouts) {
    const g = graph.get(id);
    const realId = g.nodeId || id;
    const isRoot = realId === rootId;
    const isActive = realId === activeNodeId;
    const label = g.node.title || g.node.summary || realId;
    const nodeTag = g.node.tag || "结构";
    const isConceptTag = nodeTag === "概念";
    const cls = ["tree-svg-node", isConceptTag ? "concept" : "", isActive ? "active" : "", isRoot ? "root" : ""].filter(Boolean).join(" ");
    const tag = isRoot ? (currentType === "survey" ? "综述论文" : "研究论文") : nodeTag;
    const tagColor = isConceptTag ? "#2f7a4a" : "#55657a";
    svg += nodeSvg(l.x + NODE_PAD + offsetX, l.y + NODE_PAD + offsetY, l.height || NODE_H, cls, realId, label, tag, tagColor, isRoot, g.node.summary);
  }

  for (const grp of groups) {
    const label = grp.node.title || grp.node.summary || grp.realId;
    svg += nodeSvg(boxX + offsetX, grp.entry.y + NODE_PAD + offsetY, grp.entry.h, "tree-svg-node concept concept-index", grp.realId, label, grp.node.tag || "概念", "#8a6524", false, grp.node.summary);
  }
  svg += "</svg>";

  canvas.innerHTML = svg;

  const rootLayout = nodeLayouts.get(rootId);
  canvas.dataset.rootX = String(rootLayout ? rootLayout.x + NODE_PAD + offsetX : 0);
  canvas.dataset.rootY = String(rootLayout ? rootLayout.y + NODE_PAD + offsetY : 0);

  let bx = Infinity, by = Infinity, br = 0, bb = 0;
  for (const l of nodeLayouts.values()) {
    bx = Math.min(bx, l.x + NODE_PAD + offsetX);
    by = Math.min(by, l.y + NODE_PAD + offsetY);
    br = Math.max(br, l.x + NODE_PAD + offsetX + NODE_W);
    bb = Math.max(bb, l.y + NODE_PAD + offsetY + (l.height || NODE_H));
  }
  if (groups.length) {
    br = Math.max(br, boxX + offsetX + NODE_W + BOX_PAD);
    bb = Math.max(bb, boxBottom + BOX_PAD + offsetY);
  }
  canvas.dataset.bx = String(isFinite(bx) ? bx : 0);
  canvas.dataset.by = String(isFinite(by) ? by : 0);
  canvas.dataset.bw = String(Math.max(1, isFinite(bx) ? br - bx : NODE_W));
  canvas.dataset.bh = String(Math.max(1, isFinite(by) ? bb - by : NODE_H));

  canvas.querySelectorAll(".tree-svg-node").forEach((g) => {
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        g.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });
    g.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = g.dataset.id;
      canvas.querySelectorAll(".tree-svg-node").forEach((n) => n.classList.toggle("active", n.dataset.id === id));
      if (typeof onNodeClick === "function") onNodeClick(id);
    });
  });

  return { graph, nodeLayouts };
}

/** 平移 / 缩放：把容器传给 wrap（滚动与按钮）和 canvas（svg）。 */
function setupCanvasPanZoom({ canvas, wrap, panRef, signal }) {
  const svg = canvas?.querySelector("svg");
  if (!svg || !wrap) return null;
  const zoomIn = wrap.querySelector(".pf-zoom-in");
  const zoomOut = wrap.querySelector(".pf-zoom-out");
  const zoomFit = wrap.querySelector(".pf-zoom-fit");
  const zoomVal = wrap.querySelector(".pf-fzoom-val");
  const anchorX = Number(canvas.dataset.rootX || "0");
  const anchorY = Number(canvas.dataset.rootY || "0");
  const bx = Number(canvas.dataset.bx || "0");
  const by = Number(canvas.dataset.by || "0");
  const bw = Number(canvas.dataset.bw || "1");
  const bh = Number(canvas.dataset.bh || "1");
  const MIN_SCALE = 0.15;
  const MAX_SCALE = 2.5;
  const clamp = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const pan = panRef.current || (panRef.current = {
    scale: 1,
    tx: 36 - anchorX,
    ty: 0,
    isPanning: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    userMoved: false,
  });
  const p = pan;
  p.ty = (wrap.clientHeight || 600) / 2 - anchorY;

  const apply = () => {
    svg.style.transform = "translate(" + p.tx + "px, " + p.ty + "px) scale(" + p.scale + ")";
    if (zoomVal) zoomVal.textContent = Math.round(p.scale * 100) + "%";
  };
  const setScale = (next, cx, cy) => {
    const target = clamp(next);
    const ax = cx ?? wrap.clientWidth / 2;
    const ay = cy ?? wrap.clientHeight / 2;
    const k = target / p.scale;
    p.tx = ax - (ax - p.tx) * k;
    p.ty = ay - (ay - p.ty) * k;
    p.scale = target;
    p.userMoved = true;
    apply();
  };
  const fit = () => {
    const pad = 48;
    const w = wrap.clientWidth - pad * 2;
    const h = wrap.clientHeight - pad * 2;
    if (w <= 0 || h <= 0) return;
    const s = clamp(Math.min(w / bw, h / bh, 1));
    p.scale = s;
    p.tx = (wrap.clientWidth - bw * s) / 2 - bx * s;
    p.ty = (wrap.clientHeight - bh * s) / 2 - by * s;
    p.userMoved = true;
    apply();
  };
  const recenter = () => {
    if (p.userMoved) return;
    p.scale = 1;
    p.tx = 36 - anchorX;
    p.ty = (wrap.clientHeight || 600) / 2 - anchorY;
    apply();
  };
  const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(recenter) : -1;
  let observer = null;
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(() => recenter());
    observer.observe(wrap);
  }
  if (signal) {
    signal.addEventListener("abort", () => {
      if (raf >= 0 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
      observer?.disconnect();
    }, { once: true });
  }

  apply();

  if (zoomIn) zoomIn.addEventListener("click", () => setScale(p.scale * 1.2), { signal });
  if (zoomOut) zoomOut.addEventListener("click", () => setScale(p.scale / 1.2), { signal });
  if (zoomFit) zoomFit.addEventListener("click", fit, { signal });

  wrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (e.ctrlKey) {
        const rect = wrap.getBoundingClientRect();
        setScale(p.scale * (e.deltaY > 0 ? 0.9 : 1.1), e.clientX - rect.left, e.clientY - rect.top);
      } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        p.userMoved = true;
        p.tx -= e.shiftKey ? e.deltaY : e.deltaX;
        apply();
      } else {
        p.userMoved = true;
        p.ty -= e.deltaY;
        apply();
      }
    },
    { passive: false, signal },
  );

  wrap.addEventListener(
    "keydown",
    (e) => {
      const step = e.shiftKey ? 160 : 40;
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      if (e.key === "ArrowUp") p.ty += step;
      if (e.key === "ArrowDown") p.ty -= step;
      if (e.key === "ArrowLeft") p.tx += step;
      if (e.key === "ArrowRight") p.tx -= step;
      p.userMoved = true;
      apply();
    },
    { signal },
  );

  svg.addEventListener(
    "mousedown",
    (e) => {
      p.isPanning = true;
      p.userMoved = true;
      svg.classList.add("panning");
      p.startX = e.clientX;
      p.startY = e.clientY;
      p.startTx = p.tx;
      p.startTy = p.ty;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    "mousemove",
    (e) => {
      if (!p.isPanning) return;
      p.tx = p.startTx + (e.clientX - p.startX);
      p.ty = p.startTy + (e.clientY - p.startY);
      apply();
    },
    { signal },
  );
  window.addEventListener(
    "mouseup",
    () => {
      p.isPanning = false;
      svg.classList.remove("panning");
    },
    { signal },
  );

  return { apply, setScale, fit };
}

exports.esc = esc;
exports.childrenOf = childrenOf;
exports.buildGraphNodes = buildGraphNodes;
exports.computeTreeLayout = computeTreeLayout;
exports.renderTreeGraph = renderTreeGraph;
exports.setupCanvasPanZoom = setupCanvasPanZoom;
exports.NODE_W = NODE_W;
exports.NODE_H = NODE_H;
exports.H_GAP = H_GAP;
exports.V_GAP = V_GAP;

},
"src/client/graph-page.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, ErrorState, IconButton, SearchField, Segmented, Spinner, cx, formatNumber, useResource } = __require("src/client/components.js");
const { IconBack, IconFit, IconMinus, IconPlus, IconSpark, IconTree } = __require("src/client/icons.js");
const { api } = __require("src/client/http.js");
const { plainText } = __require("src/client/markdown.js");
const { layoutGraph, nodeRadius } = __require("src/client/graph.js");

const h = React.createElement;
const { useCallback, useEffect, useMemo, useRef, useState } = React;

function GraphCanvas({ layout, filter, selectedId, onSelect, onHover }) {
  const containerRef = useRef(null);
  const [box, setBox] = useState({ width: 1000, height: 680 });
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const [hoverId, setHoverId] = useState(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const measure = () => setBox({ width: element.clientWidth || 1000, height: element.clientHeight || 680 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fit = useCallback(() => {
    const k = Math.min((box.width - 40) / layout.width, (box.height - 40) / layout.height, 1.2);
    setView({ k, x: (box.width - layout.width * k) / 2, y: (box.height - layout.height * k) / 2 });
  }, [box.width, box.height, layout.width, layout.height]);

  useEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      setView((current) => {
        const nextK = Math.min(3, Math.max(0.15, current.k * (event.deltaY > 0 ? 0.9 : 1.1)));
        const ratio = nextK / current.k;
        return { k: nextK, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio };
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const selected = layout.nodes.find((node) => node.id === selectedId);
  const neighbors = useMemo(() => {
    const set = new Set();
    if (!selected) return set;
    for (const edge of layout.edges) {
      if (edge.source === selected.id) set.add(edge.target);
      if (edge.target === selected.id) set.add(edge.source);
    }
    return set;
  }, [layout.edges, selected]);
  const query = filter.trim().toLowerCase();
  const matched = useMemo(() => {
    if (!query) return new Set();
    return new Set(
      layout.nodes
        .filter((node) => `${node.label} ${node.summary ?? ""} ${node.tag ?? ""}`.toLowerCase().includes(query))
        .map((node) => node.id),
    );
  }, [layout.nodes, query]);

  // 默认只给关键节点标注：概念标签要避开节点与标签；论文标签优先保证，允许压过圆点但会画在最上层。
  const labelLayout = useMemo(() => {
    const rank = (node) => (node.kind === "paper" ? 100000 : 0) + (node.degree ?? 0) * 8 + (node.count ?? 0);
    const sorted = [...layout.nodes].sort((a, b) => rank(b) - rank(a));
    const nodeBoxes = layout.nodes.map((node) => {
      const r = (node.radius ?? 6) + 3;
      const halfY = node.kind === "paper" ? r * 0.72 : r;
      return { x1: node.x - r, x2: node.x + r, y1: node.y - halfY, y2: node.y + halfY };
    });
    const placed = [];
    const map = new Map();
    const overlap = (a, b) => !(a.x2 <= b.x1 || b.x2 <= a.x1 || a.y2 <= b.y1 || b.y2 <= a.y1);
    for (const node of sorted) {
      if (node.kind === "skeleton") continue;
      const text = node.label.length > 18 ? `${node.label.slice(0, 18)}…` : node.label;
      const w = Math.max(26, Math.min(158, text.length * 6.4));
      const r = node.radius ?? nodeRadius(node, layout.degreeMax);
      let place;
      if (node.kind === "paper") {
        place = {
          anchor: "middle",
          x: 0,
          y: r * 0.72 + 14,
          box: { x1: node.x - w / 2, x2: node.x + w / 2, y1: node.y + r * 0.72 + 3, y2: node.y + r * 0.72 + 15 },
        };
      } else if (node.x < layout.width * 0.34) {
        place = {
          anchor: "end",
          x: -r - 6,
          y: 4,
          box: { x1: node.x - r - 6 - w, x2: node.x - r - 6, y1: node.y - 8, y2: node.y + 4 },
        };
      } else {
        place = {
          anchor: "start",
          x: r + 6,
          y: 4,
          box: { x1: node.x + r + 6, x2: node.x + r + 6 + w, y1: node.y - 8, y2: node.y + 4 },
        };
      }
      if (node.kind !== "paper" && nodeBoxes.some((box) => overlap(box, place.box))) continue;
      if (placed.some((box) => overlap(box, place.box))) continue;
      placed.push(place.box);
      map.set(node.id, place);
      if (map.size >= 22) break;
    }
    return map;
  }, [layout]);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = { startX: event.clientX, startY: event.clientY, x: view.x, y: view.y, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    setView((current) => ({ ...current, x: drag.x + dx, y: drag.y + dy }));
  };
  const onPointerUp = () => {
    if (dragRef.current?.moved) suppressClickRef.current = true;
    dragRef.current = null;
  };

  const activeId = hoverId || selectedId;

  return h(
    "div",
    { className: "pf-graph-canvas", ref: containerRef },
    h(
      "svg",
      {
        width: "100%",
        height: "100%",
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerLeave: onPointerUp,
      },
      h(
        "g",
        { transform: `translate(${view.x} ${view.y}) scale(${view.k})` },
        layout.edges.map((edge) => {
          const active = activeId && (edge.source === activeId || edge.target === activeId);
          const dim = (activeId && !active) || (query && !matched.has(edge.source) && !matched.has(edge.target));
          return h("line", {
            key: edge.id,
            x1: edge.sourceNode.x,
            y1: edge.sourceNode.y,
            x2: edge.targetNode.x,
            y2: edge.targetNode.y,
            className: cx("pf-graph-edge", `is-${edge.kind}`, active && "is-active", dim && "is-dim"),
          });
        }),
        layout.nodes.map((node) => {
          const isSelected = node.id === selectedId;
          const isNeighbor = neighbors.has(node.id);
          const isMatch = matched.has(node.id);
          const isHover = node.id === hoverId;
          const dim = (selected && !isSelected && !isNeighbor) || (query && !isMatch);
          const radius = nodeRadius(node, layout.degreeMax);
          return h(
            "g",
            {
              key: node.id,
              transform: `translate(${node.x} ${node.y})`,
              className: cx("pf-graph-node", `is-${node.kind}`, isSelected && "is-selected", isHover && "is-hover", dim && "is-dim"),
              role: "button",
              tabIndex: isMatch || isSelected ? 0 : -1,
              "aria-label": `${node.label}${node.count ? ` · ${node.count}` : ""}`,
              onKeyDown: (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onSelect(node);
              },
              onClick: (event) => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                event.stopPropagation();
                onSelect(node);
              },
              onMouseEnter: () => {
                setHoverId(node.id);
                onHover(node);
              },
              onMouseLeave: () => {
                setHoverId(null);
                onHover(null);
              },
            },
            node.kind === "paper"
              ? h("rect", {
                  x: -radius,
                  y: -radius * 0.72,
                  width: radius * 2,
                  height: radius * 1.44,
                  rx: radius * 0.5,
                })
              : h("circle", { r: radius }),
            h("title", null, `${node.label}${node.count ? ` · ${node.count}` : ""}`),
          );
        }),
        h(
          "g",
          { className: "pf-graph-labels", "aria-hidden": "true" },
          layout.nodes
            .filter(
              (node) =>
                labelLayout.has(node.id) ||
                node.id === selectedId ||
                node.id === hoverId ||
                matched.has(node.id) ||
                neighbors.has(node.id),
            )
            .map((node) => {
              const radius = nodeRadius(node, layout.degreeMax);
              const place = labelLayout.get(node.id) ?? {
                anchor: node.kind === "paper" ? "middle" : "start",
                x: node.kind === "paper" ? 0 : radius + 6,
                y: node.kind === "paper" ? radius * 0.72 + 14 : 4,
              };
              return h(
                "text",
                {
                  key: node.id,
                  x: node.x + place.x,
                  y: node.y + place.y,
                  textAnchor: place.anchor,
                  className: cx("pf-graph-label", node.id === hoverId && "is-hover"),
                },
                node.label.length > 18 ? `${node.label.slice(0, 18)}…` : node.label,
              );
            }),
        ),
      ),
    ),
    h(
      "div",
      { className: "pf-map-controls" },
      h(IconButton, { label: "放大", icon: h(IconPlus, { size: 15 }), size: "sm", onClick: () => setView((v) => ({ ...v, k: Math.min(3, v.k * 1.18) })) }),
      h(IconButton, { label: "缩小", icon: h(IconMinus, { size: 15 }), size: "sm", onClick: () => setView((v) => ({ ...v, k: Math.max(0.15, v.k / 1.18) })) }),
      h(IconButton, { label: "适应画布", icon: h(IconFit, { size: 15 }), size: "sm", onClick: fit }),
    ),
  );
}

function GraphPage({ forestId, forests, initialScope = "all", area = "library", onOpenForest, onOpenConcept, onOpenNode }) {
  const hasForest = Boolean(forestId);
  const [scope, setScope] = useState(hasForest ? initialScope : "all");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    if (!hasForest) setScope("all");
  }, [hasForest]);

  useEffect(() => {
    setSelected(null);
  }, [scope, forestId]);

  const resource = useResource(
    () =>
      api(`/graph?scope=${scope === "paper" ? "paper" : "all"}${scope === "paper" ? `&forest=${encodeURIComponent(forestId)}` : ""}`, { area }),
    [scope, forestId, area],
  );
  const data = resource.data;
  const layout = useMemo(() => (data?.ok ? layoutGraph(data.nodes ?? [], data.edges ?? []) : null), [data]);
  const selectedNode = selected ? data?.nodes?.find((node) => node.id === selected.id) ?? selected : null;
  const currentForest = forests.find((forest) => forest.id === forestId);

  return h(
    "div",
    { className: "pf-page pf-graph-page" },
    h(
      "header",
      { className: "pf-graph-head" },
      h(
        "div",
        null,
        h("span", { className: "pf-eyebrow" }, "Concept Network"),
        h("h1", null, "概念网络"),
        h("p", null, "节点是论文、结构节点与概念；连线表示从属、引用或概念关联。拖动与缩放来观察知识的形状。"),
      ),
      h(
        "div",
        { className: "pf-graph-head-actions" },
        hasForest
          ? h(Segmented, {
              value: scope,
              onChange: setScope,
              options: [
                { value: "paper", label: currentForest ? "当前论文" : "当前" },
                { value: "all", label: "全部论文" },
              ],
            })
          : null,
        h(SearchField, { size: "sm", value: filter, onChange: setFilter, placeholder: "高亮节点…" }),
      ),
    ),
    h(
      "div",
      { className: cx("pf-graph-layout", selectedNode && "has-panel") },
      h(
        "div",
        { className: "pf-graph-stage" },
        resource.loading
          ? h("div", { className: "pf-loading-page" }, h(Spinner, { size: 20 }), h("p", null, "计算概念网络…"))
          : resource.error || !data?.ok
            ? h(ErrorState, { description: resource.error || data?.reason })
            : layout
              ? h(GraphCanvas, {
                  layout,
                  filter,
                  selectedId: selectedNode?.id,
                  onSelect: setSelected,
                  onHover: setHover,
                })
              : null,
        data?.ok
          ? h(
              "div",
              { className: "pf-graph-legend" },
              h("span", null, h("i", { className: "is-paper" }), "论文"),
              h("span", null, h("i", { className: "is-concept" }), "概念"),
              data.nodes?.some((node) => node.kind === "skeleton")
                ? h("span", null, h("i", { className: "is-skeleton" }), "结构节点")
                : null,
              h("span", { className: "pf-graph-count" }, `${formatNumber(data.counts?.nodes)} 节点 · ${formatNumber(data.counts?.edges)} 连线`),
            )
          : null,
        hover
          ? h(
              "div",
              { className: "pf-graph-tooltip" },
              h("strong", null, hover.label),
              h("span", null, hover.kind === "concept" ? "概念" : hover.kind === "paper" ? "论文" : "结构节点"),
              hover.summary ? h("p", null, plainText(hover.summary, 110)) : null,
            )
          : null,
      ),
      selectedNode
        ? h(
            "aside",
            { className: "pf-graph-panel" },
            h(
              "header",
              null,
              h(
                "span",
                { className: cx("pf-node-kind", `is-${selectedNode.kind}`) },
                selectedNode.kind === "concept" ? "概念" : selectedNode.kind === "paper" ? "论文" : "结构节点",
              ),
              h(IconButton, { label: "关闭", icon: h(IconBack, { size: 16 }), onClick: () => setSelected(null) }),
            ),
            h("h2", null, selectedNode.label),
            selectedNode.summary ? h("p", { className: "pf-graph-panel-summary" }, selectedNode.summary) : null,
            h(
              "dl",
              { className: "pf-health-list" },
              selectedNode.count ? h("div", null, h("dt", null, "关联度"), h("dd", null, selectedNode.count)) : null,
              selectedNode.tag ? h("div", null, h("dt", null, "标签"), h("dd", null, selectedNode.tag)) : null,
              selectedNode.forestId ? h("div", null, h("dt", null, "论文"), h("dd", null, selectedNode.forestId)) : null,
            ),
            h(
              "div",
              { className: "pf-graph-panel-actions" },
              selectedNode.kind === "concept"
                ? h(Button, { variant: "primary", size: "sm", icon: h(IconSpark, { size: 14 }), onClick: () => onOpenConcept(selectedNode.conceptId) }, "打开概念档案")
                : null,
              selectedNode.kind === "paper" || (selectedNode.kind === "skeleton" && selectedNode.forestId)
                ? h(
                    Button,
                    {
                      size: "sm",
                      icon: h(IconTree, { size: 14 }),
                      onClick: () =>
                        selectedNode.kind === "paper"
                          ? onOpenForest(selectedNode.forestId)
                          : onOpenNode(selectedNode.forestId, selectedNode.treeId, selectedNode.nodeId),
                    },
                    "在结构树中打开",
                  )
                : null,
            ),
          )
        : null,
    ),
  );
}

exports.GraphPage = GraphPage;

},
"src/client/graph.js": function (module, exports, __require) {
function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layoutGraph(nodes, edges, options = {}) {
  const width = options.width ?? 1200;
  const height = options.height ?? 760;
  const iterations = options.iterations ?? 300;
  const padding = options.padding ?? 40;
  const random = mulberry32(options.seed ?? 20260418);
  const items = nodes.map((node, index) => {
    const angle = index * 2.399963229728653;
    const radius = 34 * Math.sqrt(index + 1);
    return {
      ...node,
      x: width / 2 + Math.cos(angle) * radius,
      y: height / 2 + Math.sin(angle) * radius,
      vx: 0,
      vy: 0,
      degree: 0,
    };
  });
  const byId = new Map(items.map((item) => [item.id, item]));
  const links = [];
  for (const edge of edges) {
    const source = byId.get(edge.source);
    const target = byId.get(edge.target);
    if (!source || !target || source === target) continue;
    source.degree += 1;
    target.degree += 1;
    links.push({ ...edge, source, target });
  }

  const degreeMax = items.reduce((max, item) => Math.max(max, item.degree), 0);
  for (const item of items) item.radius = nodeRadius(item, degreeMax);

  // 论文均匀排在椭圆上，概念按“主要归属论文”聚成簇，避免所有节点塌成一个圆饼。
  const paperItems = items.filter((item) => item.kind === "paper");
  const conceptCounts = new Map();
  for (const link of links) {
    const paper = link.source.kind === "paper" ? link.source : link.target.kind === "paper" ? link.target : null;
    const concept = paper === link.source ? link.target : link.source;
    if (!paper || concept.kind === "paper") continue;
    const bucket = conceptCounts.get(concept.id) ?? new Map();
    bucket.set(paper.id, (bucket.get(paper.id) ?? 0) + 1);
    conceptCounts.set(concept.id, bucket);
  }
  const ellipseR = Math.min(width, height) * 0.36;
  paperItems.forEach((paper, index) => {
    const angle = (index / Math.max(1, paperItems.length)) * Math.PI * 2 - Math.PI / 2;
    paper.x = width / 2 + Math.cos(angle) * ellipseR * 1.2;
    paper.y = height / 2 + Math.sin(angle) * ellipseR;
    paper.anchorX = paper.x;
    paper.anchorY = paper.y;
  });
  const perPaper = new Map(paperItems.map((paper) => [paper.id, 0]));
  let fallback = 0;
  for (const item of items) {
    if (item.kind === "paper") continue;
    const bucket = conceptCounts.get(item.id);
    let owner = null;
    if (bucket) {
      let best = -1;
      for (const [paperId, count] of bucket) {
        if (count > best) {
          best = count;
          owner = byId.get(paperId) ?? null;
        }
      }
    }
    if (!owner && paperItems.length) {
      owner = paperItems[fallback % paperItems.length];
      fallback += 1;
    }
    if (!owner) continue;
    const index = perPaper.get(owner.id) ?? 0;
    perPaper.set(owner.id, index + 1);
    const angle = index * 2.399963229728653;
    const radius = 46 + 30 * Math.sqrt(index + 1);
    item.x = owner.x + Math.cos(angle) * radius;
    item.y = owner.y + Math.sin(angle) * radius;
    item.anchorX = owner.x;
    item.anchorY = owner.y;
  }

  const repulsion = options.repulsion ?? 17000;
  const springLength = options.springLength ?? 42;
  const springStrength = options.springStrength ?? 0.014;
  const gravity = options.gravity ?? 0.0022;
  const damping = options.damping ?? 0.8;
  const cellSize = options.cellSize ?? 110;

  for (let step = 0; step < iterations; step += 1) {
    const alpha = 1 - step / (iterations + 1);
    const grid = new Map();
    for (const item of items) {
      const key = `${Math.floor(item.x / cellSize)}:${Math.floor(item.y / cellSize)}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(item);
      else grid.set(key, [item]);
    }
    for (const item of items) {
      const cx = Math.floor(item.x / cellSize);
      const cy = Math.floor(item.y / cellSize);
      for (let gx = cx - 1; gx <= cx + 1; gx += 1) {
        for (let gy = cy - 1; gy <= cy + 1; gy += 1) {
          const bucket = grid.get(`${gx}:${gy}`);
          if (!bucket) continue;
          for (const other of bucket) {
            if (other === item) continue;
            let dx = item.x - other.x;
            let dy = item.y - other.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < 1) {
              dx = (random() - 0.5) * 0.8;
              dy = (random() - 0.5) * 0.8;
              distSq = dx * dx + dy * dy + 0.01;
            }
            if (distSq > 430 * 430) continue;
            const dist = Math.sqrt(distSq);
            const size = Math.min(2.4, Math.max(0.7, (item.radius + other.radius) / 15));
            const boost = item.kind === "paper" || other.kind === "paper" ? 1.9 : 1;
            const force = (repulsion * alpha * size * boost) / distSq;
            item.vx += (dx / dist) * force;
            item.vy += (dy / dist) * force;
          }
        }
      }
      item.vx += (width / 2 - item.x) * gravity;
      item.vy += (height / 2 - item.y) * gravity;
      if (item.anchorX != null) {
        const pull = item.kind === "paper" ? 0.09 : 0.0085;
        item.vx += (item.anchorX - item.x) * pull;
        item.vy += (item.anchorY - item.y) * pull;
      }
      item.vx *= damping;
      item.vy *= damping;
    }
    for (const link of links) {
      const dx = link.target.x - link.source.x;
      const dy = link.target.y - link.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const radiusSum = (link.source.radius ?? 8) + (link.target.radius ?? 8);
      const desired = springLength + radiusSum + (link.source.degree + link.target.degree) * 1.2;
      const force = (dist - desired) * springStrength * alpha;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      link.source.vx += fx;
      link.source.vy += fy;
      link.target.vx -= fx;
      link.target.vy -= fy;
    }
    for (const item of items) {
      const speed = Math.hypot(item.vx, item.vy);
      const cap = 24;
      if (speed > cap) {
        item.vx = (item.vx / speed) * cap;
        item.vy = (item.vy / speed) * cap;
      }
      item.x += item.vx;
      item.y += item.vy;
    }
  }

  // 交叉/重叠排开：让每个节点保留自己的半径外缘，避免挤成一团黑点。
  for (let pass = 0; pass < 500; pass += 1) {
    const grid = new Map();
    for (const item of items) {
      const key = `${Math.floor(item.x / 96)}:${Math.floor(item.y / 96)}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(item);
      else grid.set(key, [item]);
    }
    let moved = false;
    for (const item of items) {
      const cx = Math.floor(item.x / 96);
      const cy = Math.floor(item.y / 96);
      for (let gx = cx - 1; gx <= cx + 1; gx += 1) {
        for (let gy = cy - 1; gy <= cy + 1; gy += 1) {
          const bucket = grid.get(`${gx}:${gy}`);
          if (!bucket) continue;
          for (const other of bucket) {
            if (other === item) continue;
            let dx = other.x - item.x;
            let dy = other.y - item.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < 1) {
              dx = (random() - 0.5) * 0.6;
              dy = (random() - 0.5) * 0.6;
              distSq = 0.36;
            }
            const min = (item.radius ?? 6) + (other.radius ?? 6) + 10;
            if (distSq >= min * min) continue;
            const dist = Math.sqrt(distSq);
            const push = ((min - dist) / dist) * 0.55;
            item.x -= dx * push;
            item.y -= dy * push;
            other.x += dx * push;
            other.y += dy * push;
            moved = true;
          }
        }
      }
    }
    if (!moved) break;
  }

  // 最后一轮硬性分离，保证圆点之间至少留出 6px 空隙。
  for (let pass = 0; pass < 120; pass += 1) {
    let moved = false;
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const a = items[i];
        const b = items[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        const paperGap = a.kind === "paper" || b.kind === "paper" ? 12 : 6;
        const min = (a.radius ?? 6) + (b.radius ?? 6) + paperGap;
        if (distSq >= min * min) continue;
        if (distSq < 0.01) {
          dx = (random() - 0.5) * 0.4;
          dy = (random() - 0.5) * 0.4;
          distSq = 0.16;
        }
        const dist = Math.sqrt(distSq);
        const push = ((min - dist) / dist) * 0.5;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const item of items) {
    minX = Math.min(minX, item.x - (item.radius ?? 6));
    minY = Math.min(minY, item.y - (item.radius ?? 6));
    maxX = Math.max(maxX, item.x + (item.radius ?? 6));
    maxY = Math.max(maxY, item.y + (item.radius ?? 6));
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = width;
    maxY = height;
  }
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY, 1.35);
  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;
  for (const item of items) {
    item.x = item.x * scale + offsetX;
    item.y = item.y * scale + offsetY;
  }

  return {
    nodes: items,
    edges: links.map((link) => ({
      id: link.id,
      kind: link.kind,
      source: link.source.id,
      target: link.target.id,
      sourceNode: link.source,
      targetNode: link.target,
    })),
    width,
    height,
    degreeMax,
  };
}

function nodeRadius(node, degreeMax) {
  if (node.kind === "paper") return 10 + Math.min(4, Math.sqrt(node.count ?? 1));
  if (node.kind === "concept") return 4 + Math.min(8, Math.sqrt((node.count ?? 1) * 3) + (node.degree ?? 0) * 0.3);
  return 3 + Math.min(3, (node.degree ?? 0) * 0.2);
}

exports.layoutGraph = layoutGraph;
exports.nodeRadius = nodeRadius;

},
"src/client/reader.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, EmptyState, IconButton, Markdown, Segmented, Spinner, cx, formatNumber, useResource } = __require("src/client/components.js");
const { IconBook, IconChevronDown, IconDownload, IconTree } = __require("src/client/icons.js");
const { api, fileUrl } = __require("src/client/http.js");
const { extractHeadings, splitLeadingTitle } = __require("src/client/markdown.js");

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

function ReaderPage({ papers, paperId, lang, area = "library", onSelectPaper, onLang, onOpenForest }) {
  const paper = papers.find((item) => item.id === paperId);
  const resource = useResource(() => api(`/reader?forest=${encodeURIComponent(paperId)}&lang=${lang}`, { area }), [paperId, lang, area]);
  const data = resource.data;
  const content = data?.ok ? data.content || "" : "";
  const split = useMemo(() => splitLeadingTitle(content), [content]);
  const displayContent = split.content;
  const displayTitle = split.title || data?.paper?.title || paper?.title;
  const headings = useMemo(() => extractHeadings(displayContent).filter((heading) => heading.level <= 3), [displayContent]);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [fontScale, setFontScale] = useState(1);
  const scrollRef = useRef(null);
  const articleRef = useRef(null);

  useEffect(() => {
    setProgress(0);
    setActiveId("");
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [paperId, lang, content]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return undefined;
    const onScroll = () => {
      const max = element.scrollHeight - element.clientHeight;
      setProgress(max > 0 ? Math.min(1, element.scrollTop / max) : 0);
      const article = articleRef.current;
      if (!article) return;
      const offset = element.scrollTop + 140;
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        const target = article.querySelector(`[id="${CSS.escape(heading.id)}"]`);
        if (!target) continue;
        if (target.offsetTop <= offset) current = heading.id;
      }
      setActiveId(current);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => element.removeEventListener("scroll", onScroll);
  }, [headings, content]);

  const jumpTo = (id) => {
    const element = articleRef.current?.querySelector(`[id="${CSS.escape(id)}"]`);
    if (!element || !scrollRef.current) return;
    scrollRef.current.scrollTo({ top: element.offsetTop - 24, behavior: "smooth" });
  };

  const availableLangs = [];
  if (paper?.sources?.en) availableLangs.push({ value: "en", label: "English" });
  if (paper?.sources?.zh) availableLangs.push({ value: "zh", label: "中文" });

  return h(
    "div",
    { className: "pf-page pf-reader-page" },
    h(
      "header",
      { className: "pf-reader-toolbar" },
      h(
        "div",
        { className: "pf-reader-picker" },
        h(IconBook, { size: 16 }),
        h(
          "select",
          { value: paperId, onChange: (event) => onSelectPaper(event.target.value), "aria-label": "选择论文" },
          papers.map((item) => h("option", { key: item.id, value: item.id }, item.title)),
        ),
        h(IconChevronDown, { size: 14, className: "pf-select-caret" }),
      ),
      h(
        "div",
        { className: "pf-reader-controls" },
        availableLangs.length > 1 ? h(Segmented, { size: "sm", value: lang, onChange: onLang, options: availableLangs }) : null,
        h(
          "div",
          { className: "pf-font-controls" },
          h(IconButton, {
            label: "缩小字号",
            icon: h("span", { className: "pf-fs" }, "A-"),
            size: "sm",
            onClick: () => setFontScale((value) => Math.max(0.85, value - 0.08)),
          }),
          h(IconButton, {
            label: "放大字号",
            icon: h("span", { className: "pf-fs is-large" }, "A+"),
            size: "sm",
            onClick: () => setFontScale((value) => Math.min(1.35, value + 0.08)),
          }),
        ),
        h(Button, { size: "sm", icon: h(IconTree, { size: 14 }), onClick: () => onOpenForest(paperId) }, "结构"),
        data?.file
          ? h(
              "a",
              { className: "pf-btn pf-btn-ghost pf-btn-sm", href: fileUrl(data.file, true, area), target: "_blank", rel: "noreferrer" },
              h(IconDownload, { size: 14 }),
              h("span", { className: "pf-btn-label" }, "下载"),
            )
          : null,
      ),
      h("div", { className: "pf-reader-progress", style: { "--progress": `${Math.round(progress * 100)}%` } }),
    ),
    resource.loading
      ? h("div", { className: "pf-loading-page" }, h(Spinner, { size: 20 }), h("p", null, "打开论文…"))
      : resource.error || !data?.ok
        ? h(
            "div",
            { className: "pf-reader-empty" },
            h(EmptyState, {
              title: resource.error || "这个语言版本还不存在",
              description: data?.reason || "可以切换到另一种语言，或回到结构树阅读节点摘要。",
              action: h(Button, { icon: h(IconTree, { size: 15 }), onClick: () => onOpenForest(paperId) }, "打开结构树"),
            }),
          )
        : h(
            "div",
            { className: "pf-reader-layout" },
            h(
              "aside",
              { className: "pf-reader-toc" },
              h("span", { className: "pf-eyebrow" }, "Contents"),
              headings.length
                ? h(
                    "nav",
                    null,
                    headings.map((heading) =>
                      h(
                        "button",
                        {
                          key: heading.id,
                          type: "button",
                          className: cx("pf-toc-item", `is-h${heading.level}`, activeId === heading.id && "is-active"),
                          onClick: () => jumpTo(heading.id),
                        },
                        heading.text,
                      ),
                    ),
                  )
                : h("p", { className: "pf-muted" }, "没有可用的标题"),
            ),
            h(
              "div",
              { className: "pf-reader-scroll", ref: scrollRef },
              h(
                "article",
                { className: "pf-reader-article", ref: articleRef, style: { "--font-scale": fontScale } },
                h(
                  "header",
                  { className: "pf-reader-article-head" },
                  h("span", { className: "pf-eyebrow" }, paper?.kind === "survey" ? "Survey" : "Paper"),
                  h("h1", null, displayTitle),
                  h(
                    "p",
                    null,
                    `${lang === "zh" ? "中文译本" : "原文"} · ${formatNumber(content.length)} 字 · 约 ${Math.max(1, Math.round(content.length / 450))} 分钟`,
                    data.truncated ? " · 已截断" : "",
                  ),
                ),
                h(Markdown, { content: displayContent, baseDir: data.dir, className: "pf-reader-md", area }),
              ),
            ),
          ),
  );
}

exports.ReaderPage = ReaderPage;

},
"src/client/chrome.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;
const { Button, Drawer, IconButton, Markdown, Modal, SearchField, Spinner, basename, cx, formatNumber, timeAgo, useResource } = __require("src/client/components.js");
const { ForestMark, IconAlert, IconBook, IconCards, IconCheck, IconChevronRight, IconClose, IconDownload, IconFolder, IconGraph, IconInfo, IconPen, IconReader, IconRefresh, IconSearch, IconSettings, IconSpark, IconTree, IconUpload } = __require("src/client/icons.js");
const { api, fileUrl, uploadUrl } = __require("src/client/http.js");
const { RAIL_ITEMS } = __require("src/client/nav.js");

const h = React.createElement;
const { useEffect, useMemo, useRef, useState } = React;

function Splash() {
  return h(
    "div",
    { className: "pf-splash" },
    h(ForestMark, { size: 42, className: "pf-splash-mark" }),
    h("h1", null, "论文森林"),
    h("p", null, "正在读取论文库…"),
    h(Spinner, { size: 18 }),
  );
}

function SetupView({ settings, busy, error, onConnect, onRetry }) {
  const candidates = settings?.candidates ?? [];
  const preferred =
    candidates.find((item) => item.valid)?.path ||
    candidates.find((item) => item.exists)?.path ||
    settings?.libraryRoot ||
    "";
  const [path, setPath] = useState(preferred);
  useEffect(() => {
    setPath(preferred);
  }, [preferred]);
  return h(
    "div",
    { className: "pf-setup" },
    h(
      "div",
      { className: "pf-setup-card" },
      h("div", { className: "pf-setup-brand" }, h(ForestMark, { size: 34 }), h("span", null, "Paper Forest")),
      h("h1", null, "连接你的论文库"),
      h("p", null, "论文森林读取 paper2forest 生成的结构树与概念文件。选择一个已有的论文库目录，或先运行技能生成第一篇论文。"),
      error ? h("div", { className: "pf-inline-error" }, h(IconAlert, { size: 15 }), error) : null,
      h(
        "div",
        { className: "pf-setup-field" },
        h("label", { htmlFor: "pf-root-input" }, "论文库根目录"),
        h("input", {
          id: "pf-root-input",
          value: path,
          onChange: (event) => setPath(event.target.value),
              placeholder: "例如 D:\\paper-library\\paper2forest",
          spellCheck: false,
          onKeyDown: (event) => event.key === "Enter" && path.trim() && onConnect(path.trim()),
        }),
      ),
      candidates.length
        ? h(
            "div",
            { className: "pf-setup-candidates" },
            h("span", { className: "pf-muted" }, "检测到的目录"),
            candidates.map((item) =>
              h(
                "button",
                {
                  key: item.path,
                  type: "button",
                  className: cx("pf-candidate", item.path === path && "is-active", !item.exists && "is-missing"),
                  onClick: () => setPath(item.path),
                  title: item.path,
                },
                h(IconFolder, { size: 14 }),
                h("span", null, item.path),
                item.valid
                  ? h("em", null, "可用")
                  : item.exists
                    ? h("em", { className: "is-warn" }, "结构不完整")
                    : h("em", { className: "is-missing" }, "不存在"),
              ),
            ),
          )
        : null,
      h(
        "div",
        { className: "pf-setup-actions" },
        h(
          Button,
          {
            variant: "primary",
            size: "lg",
            loading: busy,
            disabled: !path.trim(),
            onClick: () => onConnect(path.trim()),
            trailing: h(IconChevronRight, { size: 16 }),
          },
          "进入森林",
        ),
        h(Button, { variant: "ghost", icon: h(IconRefresh, { size: 15 }), onClick: onRetry }, "重新检测"),
      ),
      h(
        "div",
        { className: "pf-setup-hint" },
        h(IconInfo, { size: 15 }),
        h(
          "div",
          null,
          h("strong", null, "目录结构"),
          h("code", null, "references/researches/<论文id>/<论文id>.forest.json"),
          h("code", null, "references/researches/<论文id>/trees/<树>/<树>.pmeta"),
          h("code", null, "concepts/concept-*.md"),
        ),
      ),
    ),
  );
}

function Rail({ view, forestId, overview, writingOverview, area = "library", onNavigate, onSearch, onSettings, onOpenPapers }) {
  const activeOverview = area === "writing" ? writingOverview : overview;
  const papers = activeOverview?.forests ?? [];
  const paper = papers.find((item) => item.id === forestId);
  const icons = {
    overview: IconSpark,
    library: IconBook,
    writing: IconPen,
    papers: IconCards,
    forest: IconTree,
    reader: IconReader,
    graph: IconGraph,
  };
  const items = RAIL_ITEMS.map((item) => ({ ...item, hint: item.hint(overview, writingOverview, area), icon: icons[item.id] }));
  return h(
    "aside",
    { className: "pf-rail" },
    h(
      "div",
      { className: "pf-rail-brand" },
      h("span", { className: "pf-brand-mark" }, h(ForestMark, { size: 30 })),
      h("div", null, h("strong", null, "论文森林"), h("span", null, "PAPER FOREST")),
    ),
    h(
      "button",
      { type: "button", className: "pf-rail-search", onClick: onSearch },
      h(IconSearch, { size: 16 }),
      h("span", null, "搜索论文、节点、概念"),
      h("kbd", null, "Ctrl K"),
    ),
    h(
      "nav",
      { className: "pf-rail-nav", "aria-label": "论文森林导航" },
      items.map((item) => {
        const Icon = item.icon;
        return h(
          "button",
          {
            key: item.id,
            type: "button",
            className: cx("pf-rail-item", view === item.id && "is-active"),
            "aria-current": view === item.id ? "page" : undefined,
            onClick: () => onNavigate(item.id),
          },
          h(Icon, { size: 18 }),
          h("span", { className: "pf-rail-label" }, item.label),
          h("span", { className: "pf-rail-hint" }, item.hint),
        );
      }),
    ),
    paper
      ? h(
          "button",
          { type: "button", className: "pf-rail-current", onClick: () => (area === "writing" ? onNavigate("forest") : onOpenPapers?.()), title: area === "writing" ? "打开当前森林" : "查看论文面板" },
          h(
            "span",
            { className: "pf-rail-current-head" },
            h("span", { className: "pf-eyebrow" }, "Current"),
            h(IconChevronRight, { size: 13 }),
          ),
          h("strong", { title: paper.title }, paper.title),
          h("span", { className: "pf-rail-current-meta" }, `${paper.treeCount} 棵树 · ${paper.conceptCount} 概念`),
          h("span", { className: "pf-rail-current-link" }, area === "writing" ? "打开森林" : "论文面板"),
        )
      : h(
          "button",
          { type: "button", className: "pf-rail-current is-empty", onClick: () => (area === "writing" ? onNavigate("writing") : onOpenPapers?.()), title: area === "writing" ? "前往论文写作" : "查看论文面板" },
          h(IconTree, { size: 18 }),
          h("span", null, papers.length ? "选择一篇论文开始" : "还没有论文"),
        ),
    h(
      "div",
      { className: "pf-rail-foot" },
      h(
        "div",
        { className: "pf-rail-root", title: activeOverview?.root || overview?.root },
        h("span", { className: cx("pf-status-dot", activeOverview?.warnings?.length ? "is-warn" : "is-ok") }),
        h("span", null, basename(activeOverview?.root) || "未连接"),
      ),
      h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onSettings }),
    ),
  );
}

function Topbar({ view, paper, onHome, onPaper, onSearch, onRefresh, onSettings, busy }) {
  const labels = { overview: "概览", papers: "论文面板", library: "论文库", writing: "论文写作", forest: "森林", graph: "概念网络", reader: "精读" };
  const showPaper = Boolean(paper) && (view === "forest" || view === "reader");
  return h(
    "header",
    { className: "pf-topbar" },
    h(
      "div",
      { className: "pf-crumbs" },
      h("button", { type: "button", className: "pf-crumb-link", onClick: onHome }, "论文森林"),
      h(IconChevronRight, { size: 13, className: "pf-crumb-sep" }),
      showPaper ? h("button", { type: "button", className: "pf-crumb-link", onClick: onPaper, title: paper.title }, paper.title) : null,
      showPaper ? h(IconChevronRight, { size: 13, className: "pf-crumb-sep" }) : null,
      h("span", { className: "pf-crumb-current" }, labels[view] || "概览"),
    ),
    h(
      "div",
      { className: "pf-topbar-actions" },
      h(IconButton, { label: "搜索（Ctrl K）", icon: h(IconSearch, { size: 17 }), onClick: onSearch }),
      h(IconButton, { label: "重新索引", icon: h(IconRefresh, { size: 17 }), onClick: onRefresh, disabled: busy }),
      h(IconButton, { label: "设置", icon: h(IconSettings, { size: 17 }), onClick: onSettings }),
    ),
  );
}

function Highlight({ text, query }) {
  const value = String(text ?? "");
  const q = query.trim();
  if (!q) return value;
  const index = value.toLowerCase().indexOf(q.toLowerCase());
  if (index < 0) return value;
  return [value.slice(0, index), h("mark", { key: "m" }, value.slice(index, index + q.length)), value.slice(index + q.length)];
}

function SearchOverlay({ open, onClose, papers, onNavigate, area = "library" }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const resource = useResource(
    () => (query ? api(`/search?q=${encodeURIComponent(query)}&limit=30`, { area }) : Promise.resolve({ ok: true, results: [] })),
    [query, area],
  );

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => setQuery(input.trim()), 220);
    return () => window.clearTimeout(timer);
  }, [input, open]);

  useEffect(() => {
    if (open) {
      setInput("");
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const results = resource.data?.results ?? [];
  const groups = useMemo(() => {
    const order = ["paper", "tree", "concept", "node"];
    const labels = { paper: "论文", tree: "结构树", concept: "概念", node: "结构节点" };
    return order
      .map((type) => ({ type, label: labels[type], items: results.filter((item) => item.type === type) }))
      .filter((group) => group.items.length);
  }, [results]);
  const flat = groups.flatMap((group) => group.items);

  const bodyRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const target = bodyRef.current?.querySelector(".pf-search-result.is-active");
    target?.scrollIntoView({ block: "nearest" });
  }, [active, query, open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const choose = (result) => {
    if (!result) return;
    onClose();
    onNavigate(result);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(flat.length - 1, value + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      // 输入还在防抖窗口内时，回车只触发搜索，避免打开上一个关键词的首条结果。
      if (input.trim() !== query) {
        setQuery(input.trim());
        return;
      }
      choose(flat[active]);
    }
  };

  let offset = 0;
  return h(
    Modal,
    { open, onClose, width: 760, bare: true, flush: true },
    h(
      "div",
      { className: "pf-search-modal" },
      h(
        "div",
        { className: "pf-search-head" },
        h(
          "div",
          { className: "pf-search-head-row" },
          h(SearchField, {
            value: input,
            onChange: setInput,
            autoFocus: true,
            placeholder: "搜索论文、结构树、节点、概念…",
            onKeyDown,
          }),
          h(IconButton, { label: "关闭搜索", icon: h(IconClose, { size: 18 }), onClick: onClose }),
        ),
        h(
          "p",
          { className: "pf-search-tip" },
          h(IconSearch, { size: 14 }),
          "输入关键词，支持论文标题、节点摘要与概念名。",
        ),
      ),
      h(
        "div",
        { className: "pf-search-body", ref: bodyRef },
        !query
          ? h(
              "div",
              { className: "pf-search-idle" },
              h("span", { className: "pf-eyebrow" }, "Quick jump"),
              h(
                "div",
                { className: "pf-search-quick" },
                papers.slice(0, 6).map((paper) =>
                  h(
                    "button",
                    {
                      key: paper.id,
                      type: "button",
                      onClick: () => {
                        onClose();
                        onNavigate({ type: "paper", id: paper.id, forestId: paper.id, title: paper.title });
                      },
                    },
                    h(IconTree, { size: 15 }),
                    h("span", null, paper.title),
                    h("em", null, `${paper.treeCount} 树`),
                  ),
                ),
              ),
            )
          : resource.loading
            ? h("div", { className: "pf-search-loading" }, h(Spinner, { size: 16 }), "搜索中…")
            : resource.error
              ? h(
                  "div",
                  { className: "pf-search-empty" },
                  h("strong", null, "搜索失败"),
                  h("p", null, resource.error),
                )
            : flat.length === 0
              ? h(
                  "div",
                  { className: "pf-search-empty" },
                  h("strong", null, "没有找到匹配项"),
                  h("p", null, "试试更短的关键词，或检查论文库是否已经索引。"),
                )
              : groups.map((group) => {
                  const start = offset;
                  offset += group.items.length;
                  return h(
                    "section",
                    { key: group.type, className: "pf-search-group" },
                    h("span", { className: "pf-search-group-title" }, `${group.label} · ${group.items.length}`),
                    group.items.map((item, index) =>
                      h(
                        "button",
                        {
                          key: `${item.type}-${item.id}`,
                          type: "button",
                          className: cx("pf-search-result", start + index === active && "is-active"),
                          onMouseEnter: () => setActive(start + index),
                          onClick: () => choose(item),
                        },
                        h(
                          "span",
                          { className: cx("pf-search-result-icon", `is-${item.type}`) },
                          item.type === "paper"
                            ? h(IconTree, { size: 15 })
                            : item.type === "concept"
                              ? h(IconSpark, { size: 15 })
                              : item.type === "tree"
                                ? h(IconTree, { size: 15 })
                                : h(IconGraph, { size: 15 }),
                        ),
                        h(
                          "span",
                          { className: "pf-search-result-text" },
                          h("strong", null, h(Highlight, { text: item.title, query })),
                          h("span", null, h(Highlight, { text: item.subtitle || item.snippet || "", query })),
                        ),
                        h(IconChevronRight, { size: 14, className: "pf-search-result-arrow" }),
                      ),
                    ),
                  );
                }),
      ),
      h(
        "footer",
        { className: "pf-search-foot" },
        h("span", null, h("kbd", null, "↑"), h("kbd", null, "↓"), "移动", h("kbd", null, "Enter"), "打开"),
        h("span", null, h("kbd", null, "Esc"), "关闭"),
        h("span", { className: "pf-search-count" }, query ? `${flat.length} 个结果` : `${papers.length} 篇论文`),
      ),
    ),
  );
}

function SettingsDrawer({ open, onClose, focus, settings, validation, busy, onSaveRoot, onRefresh, onValidate, pushToast }) {
  const [root, setRoot] = useState(settings?.libraryRoot || "");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const uploadRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const candidates = settings?.candidates ?? [];

  useEffect(() => {
    if (open) setRoot(settings?.libraryRoot || "");
  }, [open, settings?.libraryRoot]);

  useEffect(() => {
    if (!open || focus !== "upload") return undefined;
    const id = requestAnimationFrame(() => uploadRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
    return () => cancelAnimationFrame(id);
  }, [open, focus]);

  const upload = async (file) => {
    if (!file) return;
    if (!/\.(pdf|md)$/i.test(file.name)) {
      pushToast("只支持 .pdf 或 .md 文件", "error");
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      pushToast("文件超过 200 MB 上限", "error");
      return;
    }
    setUploading(true);
    try {
      const response = await fetch(uploadUrl(file.name), { method: "POST", body: file });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok === false) throw new Error(payload.reason || `上传失败（HTTP ${response.status}）`);
      pushToast(`已上传到 incoming/${payload.name}，可以让 paper2forest 技能开始解析`, "success");
      await onRefresh();
    } catch (error) {
      pushToast(error.message || String(error), "error");
    } finally {
      setUploading(false);
    }
  };

  const status = settings?.status;
  return h(
    Drawer,
    {
      open,
      onClose,
      title: "论文森林设置",
      subtitle: "数据目录、校验与上传",
      width: 480,
      footer: h(Button, { onClick: onClose }, "完成"),
    },
    h(
      "section",
      { className: "pf-settings-section" },
      h("h3", null, "论文库位置"),
      h(
        "div",
        { className: "pf-setup-field" },
        h("input", {
          value: root,
          onChange: (event) => setRoot(event.target.value),
          placeholder: "论文库根目录",
          spellCheck: false,
        }),
      ),
      candidates.length
        ? h(
            "div",
            { className: "pf-candidate-list" },
            candidates.map((item) =>
              h(
                "button",
                {
                  key: item.path,
                  type: "button",
                  className: cx("pf-candidate", item.path === root && "is-active", !item.exists && "is-missing"),
                  onClick: () => setRoot(item.path),
                  title: item.path,
                },
                h(IconFolder, { size: 14 }),
                h("span", null, basename(item.path) || item.path),
                item.valid ? h("em", null, "可用") : h("em", { className: "is-warn" }, item.exists ? "不完整" : "不存在"),
              ),
            ),
          )
        : null,
      h(
        "div",
        { className: "pf-settings-actions" },
        h(Button, { variant: "primary", size: "sm", loading: busy, disabled: !root.trim(), onClick: () => onSaveRoot(root.trim()) }, "保存并重新索引"),
        h(Button, { size: "sm", variant: "ghost", icon: h(IconRefresh, { size: 14 }), onClick: onRefresh }, "刷新"),
      ),
      status
        ? h(
            "div",
            { className: "pf-settings-status" },
            h(
              "span",
              { className: cx("pf-status-line", status.valid ? "is-ok" : "is-warn") },
              status.valid ? h(IconCheck, { size: 14 }) : h(IconAlert, { size: 14 }),
              status.valid ? "目录结构有效" : status.reason || "目录结构不完整",
            ),
            h("p", null, `${formatNumber(status.counts?.papers)} 篇论文 · ${formatNumber(status.counts?.trees)} 棵树 · ${formatNumber(status.counts?.nodes)} 个节点`),
            h("p", { className: "pf-muted" }, `索引：${timeAgo(status.indexedAt)}`),
            settings?.writingRoot ? h("p", { className: "pf-muted" }, `论文写作区：${settings.writingRoot}`) : null,
            status.warnings?.length
              ? h("ul", { className: "pf-warning-list" }, status.warnings.slice(0, 5).map((warning, index) => h("li", { key: index }, warning)))
              : null,
          )
        : null,
    ),
    h(
      "section",
      { className: "pf-settings-section" },
      h("h3", null, "校验"),
      h("p", { className: "pf-muted" }, "检查 forest.json、pmeta、Markdown frontmatter 与概念文件的一致性。"),
      h(
        "div",
        { className: "pf-settings-actions" },
        h(Button, { size: "sm", icon: h(IconCheck, { size: 14 }), loading: busy, onClick: () => onValidate(false) }, "运行校验"),
              h(Button, { size: "sm", variant: "ghost", disabled: busy, onClick: () => onValidate(true) }, "检查并修复"),
      ),
      validation
        ? h(
            "div",
            { className: "pf-validation" },
            validation.results?.map((result) =>
              h(
                "div",
                { key: result.name, className: cx("pf-validation-item", result.ok ? "is-ok" : "is-warn") },
                h("strong", null, result.ok ? h(IconCheck, { size: 14 }) : h(IconAlert, { size: 14 }), result.name),
                h("pre", null, result.summary || "没有输出"),
              ),
            ),
          )
        : null,
    ),
    h(
      "section",
      { className: "pf-settings-section", ref: uploadRef },
      h("h3", null, "上传论文"),
      h(
        "div",
        {
          className: cx("pf-dropzone", dragging && "is-dragging"),
          onClick: () => fileRef.current?.click(),
          onDragOver: (event) => {
            event.preventDefault();
            setDragging(true);
          },
          onDragLeave: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
          },
          onDrop: (event) => {
            event.preventDefault();
            setDragging(false);
            upload(event.dataTransfer.files?.[0]);
          },
          role: "button",
          tabIndex: 0,
          onKeyDown: (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            fileRef.current?.click();
          },
        },
        uploading ? h(Spinner, { size: 18 }) : h(IconUpload, { size: 20 }),
        h("strong", null, uploading ? "上传中…" : "拖入 PDF 或 Markdown"),
        h("span", null, "文件会放入 incoming/，随后由 paper2forest 技能解析"),
        h("input", {
          ref: fileRef,
          type: "file",
          accept: ".pdf,.md,text/markdown,application/pdf",
          hidden: true,
          onChange: (event) => {
            upload(event.target.files?.[0]);
            event.target.value = "";
          },
        }),
      ),
    ),
    h(
      "section",
      { className: "pf-settings-section pf-settings-about" },
      h("h3", null, "关于"),
      h("p", null, h("strong", null, "@kittensleepwalk/dsh-paper-forest"), " · 原生 DSH 页面，无外部 Web 服务。"),
      h("p", { className: "pf-muted" }, "结构树与概念文件来自 paper2forest 技能；插件负责呈现与检索。只有你主动触发的上传与「检查并修复」会写入论文库。"),
    ),
  );
}

function ConceptDrawer({ conceptId, area = "library", onClose, onOpenForest, onOpenNode, onConcept }) {
  const resource = useResource(
    () => (conceptId ? api(`/concept/${encodeURIComponent(conceptId)}`, { area }) : Promise.resolve(null)),
    [conceptId, area],
  );
  const data = resource.data;
  const concept = data?.ok ? data.concept : null;
  const grouped = useMemo(() => {
    const map = new Map();
    for (const appearance of concept?.appearances ?? []) {
      const key = appearance.forestId;
      if (!map.has(key)) map.set(key, { title: appearance.paperTitle || key, id: key, items: [] });
      map.get(key).items.push(appearance);
    }
    return [...map.values()];
  }, [concept]);
  return h(
    Drawer,
    { open: Boolean(conceptId), onClose, title: "概念档案", subtitle: conceptId || "", width: 500 },
    resource.loading
      ? h("div", { className: "pf-detail-loading" }, h(Spinner, { size: 18 }), "读取概念…")
      : resource.error || !concept
        ? h("p", { className: "pf-inline-error" }, h(IconAlert, { size: 15 }), resource.error || data?.reason)
        : h(
            "div",
            { className: "pf-concept-detail" },
            h(
              "div",
              { className: "pf-concept-detail-head" },
              h("span", { className: "pf-tag" }, concept.tag || "概念"),
              h("span", { className: "pf-muted" }, `${concept.count} 处出现`),
            ),
            h("h2", null, concept.title),
            concept.summary ? h("p", { className: "pf-concept-summary" }, concept.summary) : null,
            concept.file
              ? h(
                  "a",
                  { className: "pf-btn pf-btn-ghost pf-btn-sm pf-concept-file", href: fileUrl(concept.file, true, area), target: "_blank", rel: "noreferrer" },
                  h(IconDownload, { size: 14 }),
                  h("span", { className: "pf-btn-label" }, "下载概念文件"),
                )
              : null,
            concept.body
              ? h(Markdown, { content: concept.body, baseDir: concept.file ? concept.file.replace(/[^/]+$/, "") : "", area })
              : null,
            concept.links?.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "关联概念"),
                  h(
                    "div",
                    { className: "pf-concept-inline" },
                    concept.links.map((link) =>
                      h(
                        "button",
                        {
                          key: `${link.id}-${link.relation}`,
                          type: "button",
                          className: "pf-concept-chip is-small",
                          title: link.detail || link.relation,
                          onClick: () => onConcept(link.id),
                        },
                        link.id.replace(/^concept-/, ""),
                      ),
                    ),
                  ),
                )
              : null,
            grouped.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "出现在"),
                  grouped.map((group) =>
                    h(
                      "div",
                      { key: group.id, className: "pf-concept-appearance-group" },
                      h(
                        "button",
                        { type: "button", className: "pf-concept-appearance-paper", onClick: () => onOpenForest(group.id) },
                        h(IconTree, { size: 14 }),
                        group.title,
                      ),
                      group.items.map((item, index) =>
                        h(
                          "button",
                          {
                            key: `${item.treeId}-${index}`,
                            type: "button",
                            className: "pf-concept-appearance",
                            onClick: () =>
                              item.treeId && (item.nodeId || item.parentNodeId)
                                ? onOpenNode(item.forestId, item.treeId, item.nodeId || item.parentNodeId)
                                : onOpenForest(item.forestId),
                          },
                          h("span", null, item.nodeTitle || item.nodeId),
                          h("em", null, item.treeTitle || "结构树"),
                        ),
                      ),
                    ),
                  ),
                )
              : null,
            concept.sources?.length
              ? h(
                  "section",
                  { className: "pf-concept-section" },
                  h("h3", null, "原文出处"),
                  concept.sources.map((source, index) =>
                    h(
                      "blockquote",
                      { key: index, className: "pf-concept-source" },
                      h("p", null, source.content),
                      h("footer", null, source.paper || source.path || "未标注来源"),
                    ),
                  ),
                )
              : null,
          ),
  );
}

exports.Splash = Splash;
exports.SetupView = SetupView;
exports.Rail = Rail;
exports.Topbar = Topbar;
exports.SearchOverlay = SearchOverlay;
exports.SettingsDrawer = SettingsDrawer;
exports.ConceptDrawer = ConceptDrawer;

},
"src/client/nav.js": function (module, exports, __require) {
/**
 * 侧栏导航元数据与目标解析（纯函数，不依赖 React，便于单元测试）。
 */

function formatCount(value) {
  return new Intl.NumberFormat("zh-CN").format(Number(value) || 0);
}

const RAIL_ITEMS = [
  { id: "overview", label: "概览", hint: () => "Overview" },
  { id: "library", label: "论文库", hint: (overview) => `${formatCount(overview?.counts?.papers)} 篇` },
  { id: "writing", label: "论文写作", hint: (_overview, writing) => `${formatCount(writing?.counts?.papers)} 篇` },
  { id: "papers", label: "论文面板", hint: () => "Current" },
  { id: "forest", label: "森林", hint: () => "Forest" },
  { id: "reader", label: "精读", hint: () => "Reader" },
  { id: "graph", label: "概念网络", hint: (overview, writingOverview, area) => `${formatCount((area === "writing" ? writingOverview : overview)?.counts?.concepts)} 概念` },
];

function resolveRailTarget(id, { papers = [], forestId = "", area = "library" } = {}) {
  const list = Array.isArray(papers) ? papers : [];
  const isWriting = area === "writing";
  const currentPaperId = () => {
    if (forestId && list.some((paper) => paper?.id === forestId)) return forestId;
    return list.find((paper) => paper?.id)?.id || "";
  };
  if (id === "library") return { view: "library" };
  if (id === "writing") return { view: "writing" };
  if (id === "papers") return { view: "papers" };
  if (id === "graph") return { view: "graph" };
  if (id === "reader" || id === "forest") {
    const paperId = currentPaperId();
    if (!paperId) {
      return {
        view: isWriting ? "writing" : "library",
        notice: isWriting ? "论文写作区还没有论文" : "论文库里还没有论文",
      };
    }
    return { view: id, paperId };
  }
  return { view: "overview" };
}

exports.resolveRailTarget = resolveRailTarget;
exports.RAIL_ITEMS = RAIL_ITEMS;

},
"src/client/error-boundary.js": function (module, exports, __require) {
const __default_React = __interop(__require("react"));
const React = __default_React.default ?? __default_React;

const h = React.createElement;

/**
 * 控制台/页面级错误边界。
 * React 只在渲染与生命周期阶段把异常交给这里；事件回调与异步任务仍需各自兜底。
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error: error ?? new Error("Unknown render error") };
  }

  componentDidCatch(error, info) {
    try {
      this.props.onError?.(error, info);
    } catch {
      // Logging must never turn one failure into two.
    }
  }

  reset() {
    const { onReset } = this.props;
    if (typeof onReset === "function") {
      onReset();
      return;
    }
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const message = error?.message || String(error);
    return h(
      "div",
      { className: "pf-crash", role: "alert" },
      h("div", { className: "pf-crash-card" },
        h("div", { className: "pf-crash-mark", "aria-hidden": "true" }, "!"),
        h("h2", null, this.props.title || "这个区域出了点问题"),
        h("p", null, this.props.description || "页面渲染时遇到异常。可以先重试；如果仍然失败，请切换到其他页面。"),
        h("p", { className: "pf-crash-detail" }, message),
        h(
          "button",
          { type: "button", className: "pf-btn pf-btn-primary pf-btn-md", onClick: this.reset },
          this.props.resetLabel || "重试",
        ),
      ),
    );
  }
}

exports.ErrorBoundary = ErrorBoundary;

}
    };
    const __cache = new Map();
    const __interop = (value) => (value && value.default ? value : { default: value });
    const __require = (id) => {
      if (__cache.has(id)) return __cache.get(id);
      if (id === "react" || id === "react-dom" || id === "react-dom/client") return require(id);
      const factory = __modules[id];
      if (!factory) throw new Error("@kittensleepwalk/dsh-paper-forest: unknown module " + id);
      const module = { exports: {} };
      __cache.set(id, module.exports);
      factory(module, module.exports, __require);
      __cache.set(id, module.exports);
      return module.exports;
    };
    return __require("src/client/app.js");
  },
});
