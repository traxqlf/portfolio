import { expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const

/** Force le thème avant le chargement, comme un visiteur qui l'a choisi. */
export async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript((value) => {
    localStorage.setItem('portfolio.theme', value)
  }, theme)
}

/** Vérifie que le thème demandé est réellement appliqué. */
export async function expectTheme(page: Page, theme: 'light' | 'dark') {
  const html = page.locator('html')
  if (theme === 'dark') await expect(html).toHaveClass(/dark/)
  else await expect(html).not.toHaveClass(/dark/)
}

/** Échoue dès qu'une règle WCAG A ou AA est violée. */
export async function expectNoWcagViolations(page: Page, include?: string) {
  let builder = new AxeBuilder({ page }).withTags([...WCAG_TAGS])
  if (include) builder = builder.include(include)
  const results = await builder.analyze()
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target.join(' '),
      html: node.html,
      failureSummary: node.failureSummary,
    })),
  }))

  expect(
    violations,
    `Violations WCAG A/AA :\n${JSON.stringify(violations, null, 2)}`,
  ).toEqual([])
}
