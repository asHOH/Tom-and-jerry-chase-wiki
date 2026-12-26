// Detail panels use the theme, while the compact matrix needs a solid fill and symbol.
export const relationPresentation = {
  counter: {
    label: '克制',
    theme: 'blue',
    marker: 'bg-blue-500 text-slate-950 dark:bg-blue-500/90',
  },
  counteredBy: {
    label: '被克制',
    theme: 'red',
    marker: 'bg-red-500 text-slate-950 dark:bg-red-500/90',
  },
  counterEachOther: {
    label: '互克',
    theme: 'amber',
    marker: 'bg-amber-400 text-slate-950 dark:bg-amber-500/90',
  },
  collaborator: {
    label: '协作',
    theme: 'green',
    marker: 'bg-green-500 text-slate-950 dark:bg-green-500/90',
  },
  advantage: {
    label: '优势',
    theme: 'orange',
    marker: 'bg-orange-500 text-slate-950 dark:bg-orange-500/90',
  },
  disadvantage: {
    label: '劣势',
    theme: 'purple',
    marker: 'bg-purple-600 text-white dark:bg-purple-600/90',
  },
} as const;

export type RelationTheme =
  (typeof relationPresentation)[keyof typeof relationPresentation]['theme'];
