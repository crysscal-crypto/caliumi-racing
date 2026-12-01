import { defineArrayMember, defineField, defineType } from 'sanity'

// Una stagione di un campionato (es. Sport Production 1990): pagina /campionati/<campionato>/<anno>
const foto = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({ name: 'alt', title: 'Testo alternativo (SEO)', type: 'string' }),
      defineField({ name: 'didascalia', title: 'Didascalia (facoltativa)', type: 'string' }),
    ],
  })

export default defineType({
  name: 'stagioneCampionato',
  title: 'Stagioni dei campionati',
  type: 'document',
  fields: [
    defineField({
      name: 'campionato',
      title: 'Campionato',
      type: 'reference',
      to: [{ type: 'campionato' }],
      weak: true,
      validation: (R) => R.required(),
    }),
    defineField({ name: 'anno', title: 'Anno', type: 'number', validation: (R) => R.required().min(1900).max(2100) }),
    defineField({ name: 'titolo', title: 'Titolo (es. Sport Production 1990)', type: 'string', validation: (R) => R.required() }),
    defineField({ name: 'sottotitolo', title: 'Sottotitolo', type: 'string' }),
    defineField({ name: 'riassunto', title: 'Riassunto (per Google, 1-2 frasi)', type: 'text', rows: 2 }),
    foto('foto', 'Foto principale', 'Per cambiarla: clicca sulla foto > Replace'),
    defineField({
      name: 'campioni',
      title: 'Campioni della stagione',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'campione',
          fields: [
            defineField({ name: 'classe', title: 'Classe (es. 125 Under 21)', type: 'string' }),
            defineField({ name: 'pilota', title: 'Pilota', type: 'string' }),
            defineField({ name: 'moto', title: 'Moto', type: 'string' }),
          ],
          preview: {
            select: { classe: 'classe', pilota: 'pilota', moto: 'moto' },
            prepare: ({ classe, pilota, moto }) => ({ title: `${classe ?? ''}: ${pilota ?? ''}`, subtitle: moto }),
          },
        }),
      ],
    }),
    defineField({
      name: 'sezioni',
      title: 'Sezioni del testo',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'sezione',
          fields: [
            defineField({ name: 'titolo', title: 'Titolo', type: 'string' }),
            defineField({ name: 'testo', title: 'Testo (riga vuota = nuovo paragrafo, riga che inizia con "- " = elenco)', type: 'text', rows: 8 }),
            foto('foto', 'Foto della sezione (facoltativa)', 'Compare sotto il titolo della sezione'),
          ],
          preview: { select: { title: 'titolo', media: 'foto' } },
        }),
      ],
    }),
    defineField({ name: 'esperienza', title: 'La mia esperienza (facoltativa)', type: 'text', rows: 6 }),
    foto('fotoEsperienza', 'Foto della mia esperienza (facoltativa)'),
    defineField({
      name: 'galleria',
      title: 'Altre foto',
      description: 'Trascina qui altre foto della stagione: compaiono in fondo alla pagina, ingrandibili.',
      type: 'array',
      options: { layout: 'grid' },
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', title: 'Testo alternativo (SEO)', type: 'string' }),
            defineField({ name: 'didascalia', title: 'Didascalia (facoltativa)', type: 'string' }),
          ],
        },
      ],
    }),
  ],
  orderings: [{ title: 'Anno', name: 'anno', by: [{ field: 'anno', direction: 'asc' }] }],
  preview: {
    select: { title: 'titolo', anno: 'anno', camp: 'campionato.nome', media: 'foto' },
    prepare: ({ title, anno, camp, media }) => ({ title: title || `${anno}`, subtitle: camp, media }),
  },
})
