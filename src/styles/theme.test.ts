import fs from 'node:fs';
import path from 'node:path';
import postcss, { type AtRule, type Container, type Rule } from 'postcss';

const projectRoot = process.cwd();
const theme = postcss.parse(
  fs.readFileSync(path.join(projectRoot, 'src/styles/theme.css'), 'utf8')
);
const base = postcss.parse(fs.readFileSync(path.join(projectRoot, 'src/styles/base.css'), 'utf8'));
const patterns = postcss.parse(
  fs.readFileSync(path.join(projectRoot, 'src/styles/patterns.css'), 'utf8')
);
const gameColors = postcss.parse(
  fs.readFileSync(path.join(projectRoot, 'src/styles/game-colors.css'), 'utf8')
);

const getRule = (root: Container, selector: string): Rule | undefined =>
  root.nodes?.find(
    (node): node is Rule => node.type === 'rule' && node.selectors.includes(selector)
  );

const getDeclarations = (container: Container | undefined): Record<string, string> => {
  if (!container) throw new Error('Missing CSS rule');
  return Object.fromEntries(
    container.nodes?.flatMap((node) => (node.type === 'decl' ? [[node.prop, node.value]] : [])) ??
      []
  );
};

const semanticTokens = [
  'background',
  'foreground',
  'surface',
  'surface-raised',
  'surface-muted',
  'surface-sunken',
  'control',
  'control-hover',
  'control-active',
  'control-active-hover',
  'muted-foreground',
  'border',
  'focus',
  'action-primary',
  'action-primary-foreground',
  'action-primary-hover',
];

// Game badges use 10–14 px text. Check their actual foreground and fill together.
function relativeLuminance(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Expected an opaque sRGB color, got ${hex}`);
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

it('keeps game badge text readable on its paired surface in each theme', () => {
  const light = getDeclarations(getRule(gameColors, ':root'));
  const dark = getDeclarations(getRule(gameColors, '.dark'));
  const pairs = Object.keys(light).filter((name) => name.endsWith('-text'));
  expect(pairs.length).toBeGreaterThan(0);
  expect(
    Object.keys(dark)
      .filter((name) => name.endsWith('-text'))
      .sort()
  ).toEqual(pairs.sort());

  const failures: string[] = [];
  for (const [mode, colors] of Object.entries({ light, dark })) {
    for (const name of pairs) {
      const fg = relativeLuminance(colors[name]!);
      const bg = relativeLuminance(colors[name.replace(/-text$/, '-background')]!);
      const contrast = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      if (contrast < 4.5) failures.push(`${mode} ${name} ${contrast.toFixed(2)}`);
    }
  }
  expect(failures).toEqual([]);
});

it('provides semantic colors in both themes and exposes them to Tailwind', () => {
  const lightTheme = getDeclarations(getRule(theme, ':root'));
  const darkTheme = getDeclarations(getRule(theme, '.dark'));
  const aliases = getDeclarations(
    theme.nodes.find(
      (node): node is AtRule =>
        node.type === 'atrule' && node.name === 'theme' && node.params === 'inline'
    )
  );

  expect(getDeclarations(getRule(gameColors, ':root'))['--game-number']).toBe(
    'var(--color-blue-700)'
  );
  expect(getDeclarations(getRule(gameColors, '.dark'))['--game-number']).toBe(
    'var(--color-sky-300)'
  );
  expect(aliases['--color-game-number']).toBe('var(--game-number)');

  for (const name of semanticTokens) {
    expect(lightTheme[`--wiki-${name}`]).toMatch(/\S/);
    expect(darkTheme[`--wiki-${name}`]).toMatch(/\S/);
    expect(aliases[`--color-${name}`]).toBe(`var(--wiki-${name})`);
  }
});

it('applies semantic canvas, text, and keyboard focus colors', () => {
  for (const selector of ['html', 'body']) {
    expect(getDeclarations(getRule(base, selector))).toMatchObject({
      color: 'var(--wiki-foreground)',
      'background-color': 'var(--wiki-background)',
    });
  }
  expect(getDeclarations(getRule(patterns, '.filter-button:focus-visible')).outline).toBe(
    '2px solid var(--wiki-focus)'
  );
});

it('scopes fixed-navigation and offline clearance to the app content shell', () => {
  expect(getDeclarations(getRule(theme, ':root'))).toMatchObject({
    '--nav-height': '56px',
    '--offline-banner-height': '40px',
    '--content-top-gap': '20px',
  });
  const navHeights: string[] = [];
  theme.walkDecls('--nav-height', (declaration) => {
    navHeights.push(declaration.value);
  });
  expect(navHeights).toContain('60px');
  expect(getDeclarations(getRule(patterns, '.offline-banner')).top).toBe('var(--nav-height)');
  expect(getRule(patterns, 'body.offline-banner-visible .app-content-shell')).toBeDefined();
  patterns.walkRules((rule) => {
    expect(rule.selector).not.toMatch(/offline-banner-visible\s+main/);
  });
});
