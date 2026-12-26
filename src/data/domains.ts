import { DomainInfo } from '../types';

export const DOMAINS: DomainInfo[] = [
  {
    id: 'niti',
    sanskrit: 'नीतिः',
    title: 'Niti',
    subtitle: 'Ethics & Practical Conduct',
    description: 'Timeless counsel on discernment, restraint, perseverance, and navigating everyday human affairs.',
    motto: 'नीतिः सर्वार्थसाधिनी',
  },
  {
    id: 'vidya',
    sanskrit: 'विद्या',
    title: 'Vidya',
    subtitle: 'Learning & Eloquence',
    description: 'Verses celebrating scholarship, humility in learning, discernment, and the imperishable wealth of knowledge.',
    motto: 'विद्या धनं सर्वधनप्रधानम्',
  },
  {
    id: 'dharma',
    sanskrit: 'धर्मः',
    title: 'Dharma',
    subtitle: 'Righteousness & Truth',
    description: 'Core reflections on truth, non-violence, moral courage, hospitality, and the discipline of duty.',
    motto: 'सत्यमेव जयते',
  },
  {
    id: 'maitri',
    sanskrit: 'मैत्री',
    title: 'Maitri & Sajjana',
    subtitle: 'Friendship & Noble Character',
    description: 'Portraits of steadfast friends, selfless generosity, and the quiet resilience of virtuous people.',
    motto: 'उदारचरितानां तु वसुधैव कुटुम्बकम्',
  },
  {
    id: 'durjana',
    sanskrit: 'दुर्जनः',
    title: 'Durjana & Society',
    subtitle: 'Folly, Envy & Human Nature',
    description: 'Sharp observations on bad company, arrogance, hypocrisy, and the social perils of greed.',
    motto: 'संसर्गजा दोषगुणा भवन्ति',
  },
  {
    id: 'kala',
    sanskrit: 'कालः दैवम्',
    title: 'Kala & Daiva',
    subtitle: 'Time, Destiny & Fortune',
    description: 'Meditations on impermanence, the turning wheel of fortune, and meeting change with poise.',
    motto: 'कालः क्रीडति गच्छत्यायुः',
  },
  {
    id: 'prakriti',
    sanskrit: 'प्रकृतिः',
    title: 'Prakriti',
    subtitle: 'Nature & Metaphor',
    description: 'Lyrical observations drawing moral insight from trees, rivers, clouds, lotus blossoms, and the seasons.',
    motto: 'परोपकाराय सतां विभूतयः',
  },
  {
    id: 'vairagya',
    sanskrit: 'वैराग्यम्',
    title: 'Vairagya & Shanti',
    subtitle: 'Equanimity & Inner Peace',
    description: 'Contemplative verses on contentment, freedom from craving, and the quiet steadiness of mind.',
    motto: 'सन्तोषः परमो लाभः',
  },
  {
    id: 'rajaniti',
    sanskrit: 'उद्यमः',
    title: 'Udyama & Leadership',
    subtitle: 'Effort, Valor & Governance',
    description: 'Maxims on decisive action, self-reliance, steady leadership, and turning vision into accomplishment.',
    motto: 'उद्यमेन हि सिध्यन्ति कार्याणि',
  },
  {
    id: 'hasya',
    sanskrit: 'हास्यम्',
    title: 'Hasya & Wit',
    subtitle: 'Irony & Clever Epigrams',
    description: 'Lighthearted satirical verses playfully observing human quirks, misers, poets, and worldly customs.',
    motto: 'सुभाषितरसः स्वादुः',
  },
];

export const DOMAIN_MAP = Object.fromEntries(DOMAINS.map((d) => [d.id, d])) as Record<
  DomainInfo['id'],
  DomainInfo
>;
