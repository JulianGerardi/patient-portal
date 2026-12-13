import type { Plugin } from 'postcss'

/* Tamaño de letra del panel Accessibility: cada font-size fijo se multiplica por --escala-texto (1 si nadie lo cambió),
   así crece la letra sin mover el resto de las medidas. Ver design-reference/portal.md (4g). */
export const escalaTexto = (): Plugin => ({
  postcssPlugin: 'escala-texto',
  Declaration: {
    'font-size': (d) => {
      if (/(px|rem|var\()/.test(d.value) && !d.value.includes('--escala-texto')) d.value = `calc(${d.value} * var(--escala-texto, 1))`
    },
  },
})
