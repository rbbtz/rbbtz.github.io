// Turns the design tokens into the CSS every page reads, and into data for the system page.
export default {
  source: ['tokens/*.tokens.json'],
  hooks: {
    transforms: {
      'portfolio/value': {
        type: 'value',
        transitive: true,
        filter: (t) => typeof (t.$value ?? t.value) === 'object',
        transform: (t) => {
          const v = t.$value ?? t.value;
          if (Array.isArray(v)) return v.map((f) => (f.includes(' ') ? `"${f}"` : f)).join(', ');
          return v.hex ?? `${v.value}${v.unit}`;
        },
      },
      'portfolio/name': { type: 'name', transform: (t) => t.path.filter((p, i) => !(i === 0 && p === 'color')).join('-') },
    },
  },
  platforms: {
    css: { transforms: ['portfolio/name', 'portfolio/value'], buildPath: 'src/styles/', files: [{ destination: 'tokens.css', format: 'css/variables' }] },
    data: { transforms: ['portfolio/name', 'portfolio/value'], buildPath: 'src/lib/', files: [{ destination: 'tokens.json', format: 'json/nested' }] },
  },
};
