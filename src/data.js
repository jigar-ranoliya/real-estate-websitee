// Everything a client would edit lives here. All project facts below are SAMPLE DATA.
export const BRAND = {
  name: 'Ranoliya',
  email: 'hello@example.com',      // replace with the real enquiry inbox
  phone: '+91 00000 00000',
  address: 'Studio address, City',
  // POST endpoint for the enquiry form (Formspree, your API, CRM webhook...).
  // While empty, the form opens the visitor's email app with everything filled in.
  enquiryEndpoint: '',
};
export const PROJECTS = [
  { key: 'villa', name: 'Aangan House', type: 'Private garden villa', line: 'One home wrapped around its trees, with a timber-screened upper floor and a pool along the lawn.',
    facts: [['Residences', '1 of 12 villas'], ['Bedrooms', '4 + study'], ['Built area', '6,400 sq ft'], ['Status', 'Show home ready']] },
  { key: 'tower', name: 'Canopy Tower', type: 'High-rise residences', line: 'Thirteen floors that shift as they climb, so every balcony gets its own strip of sky and planting.',
    facts: [['Residences', '48'], ['Bedrooms', '3 and 4'], ['Built area', 'From 2,150 sq ft'], ['Status', 'Under construction']] },
  { key: 'courtyard', name: 'Courtyard Nine', type: 'Low-rise cluster homes', line: 'Nine houses facing a shared water court. Terracotta roofs, arched verandahs, no through traffic.',
    facts: [['Residences', '9'], ['Bedrooms', '2 to 4'], ['Built area', 'From 1,800 sq ft'], ['Status', 'Final homes']] },
  { key: 'terraces', name: 'Stepwell Terraces', type: 'Stepped garden apartments', line: 'Six setback levels borrowed from the stepwell. The roof of one home is the garden of the next.',
    facts: [['Residences', '32'], ['Bedrooms', '2 and 3'], ['Built area', 'From 1,450 sq ft'], ['Status', 'Pre-launch']] },
];
export const LAYERS = [
  { name: 'The land', text: 'Existing trees are surveyed first. The house, pool and paths are then drawn around their roots.' },
  { name: 'The ground floor', text: 'Arches shade the dining room from the west. Living and kitchen open fully to the terrace.' },
  { name: 'The private floor', text: 'Three bedrooms sit behind a timber screen that filters the sun and keeps the street out.' },
  { name: 'The roof', text: 'A deep overhang, two skylights, solar panels and a planted bed that cools the rooms below.' },
];
export const ROOMS = [
  { name: 'Living room', size: '6.6 × 4.6 m', text: 'Opens to the terrace on two sides.', at: [5.6, 1, -0.6] },
  { name: 'Dining', size: '7.6 × 2.9 m', text: 'Behind the arches, shaded all afternoon.', at: [-5, 1, -1.1] },
  { name: 'Kitchen', size: '5.2 × 3.1 m', text: 'An island facing the garden, with a full working wall.', at: [6, 1.2, -4.9] },
  { name: 'Guest suite', size: '5.6 × 4.2 m', text: 'A ground-floor bedroom, so no one has to climb.', at: [-5.9, 1, -5] },
  { name: 'Pool', size: '12.6 × 2.9 m', text: 'A lap length, set along the lawn edge.', at: [6.2, 0.3, 8.1] },
];
export const STEPS = [
  { name: 'Discover', text: 'Tell us how you live. We shortlist the homes and plots that suit it.' },
  { name: 'Visit', text: 'Walk the site with the architect, at the hour you would normally be home.' },
  { name: 'Personalise', text: 'Choose finishes and adjust the plan before anything is built.' },
  { name: 'Move in', text: 'Collect the keys, then a dedicated manager for the first year.' },
];
