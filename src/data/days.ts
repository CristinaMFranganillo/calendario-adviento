import { Day, SparkTag } from '../types';

/**
 * Las 24 chispas.
 * - Las citas son breves y están comprobadas en su fuente original (libro o charla).
 * - Los párrafos (body) son un BORRADOR: reescríbelos con tu voz y tu experiencia.
 * - La etiqueta (tag) decide el adorno del árbol: leer → libro, escuchar → campana,
 *   pensar → bombilla, pausar → copo de nieve.
 */
type Spark = {
  tag: SparkTag;
  title: string;
  quote?: string;
  author: string;
  work: string;
  body: string;
  link?: { label: string; url: string };
};

const SPARKS: Spark[] = [
  {
    tag: 'leer',
    title: 'Diseñar es conversar',
    quote: 'Design is really an act of communication, which means having a deep understanding of the person with whom the designer is communicating.',
    author: 'Don Norman',
    work: 'The Design of Everyday Things (ed. revisada, 2013)',
    body: 'Fue el libro que me hizo mirar las puertas, los grifos y los formularios con otros ojos. Desde entonces, cuando algo no funciona, me pregunto qué le está diciendo el diseño a la persona y si lo entiende.',
    link: { label: 'Ver el libro', url: 'https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things' },
  },
  {
    tag: 'pensar',
    title: 'Menos, pero mejor',
    quote: 'Weniger, aber besser.',
    author: 'Dieter Rams',
    work: 'Lema y título de su libro (1995)',
    body: 'Tres palabras que uso como filtro antes de añadir cualquier cosa a una pantalla. Casi siempre lo que más mejora un diseño es lo que decido quitar.',
    link: { label: 'Sus diez principios', url: 'https://www.vitsoe.com/gb/about/good-design' },
  },
  {
    tag: 'leer',
    title: 'No me hagas pensar',
    author: 'Steve Krug',
    work: "Don't Make Me Think (2000)",
    body: 'Un libro corto, con humor y sin teoría innecesaria. Me enseñó que si alguien tiene que pararse a pensar cómo funciona algo, el problema es mío, no suyo.',
    link: { label: 'Ver el libro', url: 'https://sensible.com/dont-make-me-think/' },
  },
  {
    tag: 'escuchar',
    title: 'Empezar por el porqué',
    quote: "People don't buy what you do; they buy why you do it.",
    author: 'Simon Sinek',
    work: 'How great leaders inspire action, TEDx Puget Sound (2009)',
    body: 'La vuelvo a ver cada vez que tengo que defender un proyecto. Explicar primero el porqué cambia por completo cómo escuchan los demás.',
    link: { label: 'Ver la charla', url: 'https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action' },
  },
  {
    tag: 'pausar',
    title: 'Tu única vida',
    quote: 'Tell me, what is it you plan to do with your one wild and precious life?',
    author: 'Mary Oliver',
    work: 'The Summer Day (1990)',
    body: 'Una pregunta que no tiene nada que ver con el trabajo y lo tiene que ver todo. La guardo para los días en que solo hago cosas urgentes.',
    link: { label: 'Sobre Mary Oliver', url: 'https://en.wikipedia.org/wiki/Mary_Oliver' },
  },
  {
    tag: 'pensar',
    title: 'Todos diseñamos',
    quote: 'Everyone designs who devises courses of action aimed at changing existing situations into preferred ones.',
    author: 'Herbert A. Simon',
    work: 'The Sciences of the Artificial (1969)',
    body: 'Me gusta porque saca el diseño de la pantalla: diseña quien organiza una reunión, un proceso o un equipo. Me ayuda a trabajar mejor con quien no se llama a sí mismo diseñador.',
    link: { label: 'Ver el libro', url: 'https://en.wikipedia.org/wiki/The_Sciences_of_the_Artificial' },
  },
  {
    tag: 'escuchar',
    title: 'La creatividad también se educa',
    author: 'Ken Robinson',
    work: 'Do schools kill creativity?, TED (2006)',
    body: 'Con humor y mucha verdad, recuerda que equivocarse es parte de crear. Me devuelve las ganas de probar cosas aunque no salgan a la primera.',
    link: { label: 'Ver la charla', url: 'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity' },
  },
  {
    tag: 'pensar',
    title: 'Quitar hasta que no sobre nada',
    quote: 'Il semble que la perfection soit atteinte non quand il n’y a plus rien à ajouter, mais quand il n’y a plus rien à retrancher.',
    author: 'Antoine de Saint-Exupéry',
    work: 'Terre des hommes (1939)',
    body: 'Escrita por un aviador pensando en aviones, y vale igual para una interfaz o un texto. Me la repito cada vez que un diseño empieza a llenarse.',
    link: { label: 'Ver la obra', url: 'https://fr.wikipedia.org/wiki/Terre_des_hommes' },
  },
  {
    tag: 'leer',
    title: 'Copiar como un artista',
    author: 'Austin Kleon',
    work: 'Steal Like an Artist (2012)',
    body: 'Un libro pequeño que se lee en una tarde y me quitó la presión de ser original a toda costa. Inspirarse en otros, con honestidad, es como aprende todo el mundo.',
    link: { label: 'Ver el libro', url: 'https://austinkleon.com/steal/' },
  },
  {
    tag: 'pausar',
    title: 'Trabajo profundo',
    author: 'Cal Newport',
    work: 'Deep Work (2016)',
    body: 'Me hizo ver cuántas horas pasaba saltando entre notificaciones. Desde entonces reservo bloques sin interrupciones para lo que de verdad importa.',
    link: { label: 'Ver el libro', url: 'https://calnewport.com/deep-work-rules-for-focused-success-in-a-distracted-world/' },
  },
  {
    tag: 'escuchar',
    title: 'Responsables de lo que hacemos',
    author: 'Mike Monteiro',
    work: 'How Designers Destroyed the World, Webstock (2013)',
    body: 'Una charla incómoda en el mejor sentido. Me recordó que detrás de cada decisión de diseño hay personas reales y que decir que no también es parte del oficio.',
    link: { label: 'Ver la charla', url: 'https://vimeo.com/68470326' },
  },
  {
    tag: 'leer',
    title: 'Investigar lo justo',
    author: 'Erika Hall',
    work: 'Just Enough Research (2013)',
    body: 'Desmonta la idea de que investigar con usuarios es caro y lento. Con pocas preguntas bien hechas se evitan muchos meses de trabajo en la dirección equivocada.',
    link: { label: 'Ver el libro', url: 'https://abookapart.com/products/just-enough-research' },
  },
  {
    tag: 'pausar',
    title: 'Cuatro mil semanas',
    author: 'Oliver Burkeman',
    work: 'Four Thousand Weeks (2021)',
    body: 'Una vida media dura unas cuatro mil semanas. Este libro me ayudó a dejar de intentar hacerlo todo y a elegir mejor en qué gasto el tiempo.',
    link: { label: 'Ver el libro', url: 'https://www.oliverburkeman.com/books' },
  },
  {
    tag: 'escuchar',
    title: 'Conversaciones sobre diseño',
    author: 'Debbie Millman',
    work: 'Design Matters (pódcast, desde 2005)',
    body: 'Cientos de entrevistas a personas creativas sobre cómo llegaron hasta donde están. Escucharlas me recuerda que casi nadie tenía el camino claro al principio.',
    link: { label: 'Escuchar el pódcast', url: 'https://www.designmattersmedia.com/' },
  },
  {
    tag: 'pensar',
    title: 'Dar sentido al lío',
    author: 'Abby Covert',
    work: 'How to Make Sense of Any Mess (2014)',
    body: 'La arquitectura de la información explicada para cualquiera. Me ayudó a ordenar no solo menús y webs, sino también proyectos y conversaciones confusas.',
    link: { label: 'Ver el libro', url: 'https://abbycovert.com/make-sense/' },
  },
  {
    tag: 'escuchar',
    title: 'El valor de ser vulnerable',
    author: 'Brené Brown',
    work: 'Listening to shame, TED (2012)',
    body: 'Enseñar un diseño a medias da miedo. Esta charla me ayudó a entender que mostrar el trabajo antes de que esté perfecto es justo lo que lo mejora.',
    link: { label: 'Ver la charla', url: 'https://www.ted.com/talks/brene_brown_listening_to_shame' },
  },
  {
    tag: 'pausar',
    title: 'Cómo no hacer nada',
    author: 'Jenny Odell',
    work: 'How to Do Nothing (2019)',
    body: 'Una invitación a recuperar la atención: mirar pájaros, pasear, no producir. Muchas de mis mejores ideas llegan precisamente cuando dejo de buscarlas.',
    link: { label: 'Sobre Jenny Odell', url: 'https://www.jennyodell.com/' },
  },
  {
    tag: 'leer',
    title: 'Diseñar el vacío',
    author: 'Kenya Hara',
    work: 'Designing Design (2007)',
    body: 'El director de arte de Muji habla del vacío como algo que se diseña. Me cambió la forma de ver los espacios en blanco: no sobran, sostienen todo lo demás.',
    link: { label: 'Ver el libro', url: 'https://www.lars-mueller-publishers.com/designing-design' },
  },
  {
    tag: 'pensar',
    title: 'El problema correcto',
    quote: 'A brilliant solution to the wrong problem can be worse than no solution at all: solve the correct problem.',
    author: 'Don Norman',
    work: 'The Design of Everyday Things (ed. revisada, 2013)',
    body: 'Vuelvo a Norman porque esta frase me ha ahorrado mucho trabajo. Antes de abrir Figma, me obligo a escribir en una línea qué problema estamos resolviendo.',
    link: { label: 'Ver el libro', url: 'https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things' },
  },
  {
    tag: 'leer',
    title: 'El elemento',
    author: 'Ken Robinson',
    work: 'El elemento (2009)',
    body: 'Habla de ese punto en el que se juntan lo que te gusta y lo que se te da bien. Me ayudó a entender por qué disfruto tanto entre el diseño y el código.',
    link: { label: 'Sobre Ken Robinson', url: 'https://www.sirkenrobinson.com/' },
  },
  {
    tag: 'leer',
    title: 'Diseño responsable',
    author: 'Mike Monteiro',
    work: 'Ruined by Design (2019)',
    body: 'Si la charla del día 11 me removió, el libro va más allá. No es cómodo, pero creo que todo el que diseña productos digitales debería leerlo una vez.',
    link: { label: 'Sobre Mike Monteiro', url: 'https://www.muledesign.com/' },
  },
  {
    tag: 'pausar',
    title: 'Pararse a mirar',
    author: 'Dieter Rams',
    work: 'Rams, documental de Gary Hustwit (2018)',
    body: 'Ver a Rams cuidar su jardín japonés con la misma calma con la que diseñaba me hizo entender que la serenidad también se trabaja. Ideal para una tarde tranquila.',
    link: { label: 'Ver el documental', url: 'https://www.hustwit.com/rams' },
  },
  {
    tag: 'pensar',
    title: 'Hecho por personas',
    author: 'Don Norman',
    work: 'Design for a Better World (2023)',
    body: 'Norman, con más de ochenta años, propone diseñar para la humanidad y el planeta, no solo para el usuario. Un buen recordatorio para cerrar el año pensando en a quién servimos.',
    link: { label: 'Ver el libro', url: 'https://mitpress.mit.edu/9780262047951/design-for-a-better-world/' },
  },
  {
    tag: 'pausar',
    title: 'Gracias por llegar hasta aquí',
    author: '',
    work: '',
    body: 'Veinticuatro días, veinticuatro chispas. Si alguna te ha encendido algo, ya ha merecido la pena. Desconecta, descansa y que el año que viene esté lleno de buenas ideas.',
  },
];

export const DAYS: Day[] = SPARKS.map((s, i) => ({
  day: i + 1,
  tag: s.tag,
  title: s.title,
  content: { kind: 'chispa', quote: s.quote, author: s.author, work: s.work, body: s.body, link: s.link },
}));
