const sourcePhoto = (file, crop, background = '#050505') => ({
  file: `${file}.jpg`, src: `${import.meta.env.BASE_URL}images/originals/${file}.jpg`,
  width: 1080, height: 2400, crop, background,
});

export const originalPhotos = {
  'floor-paint': sourcePhoto('374296', [345, 910, 730, 590], '#164c7b'),
  'coloured-sand': sourcePhoto('374300', [0, 1260, 445, 475], '#d7d3ca'),
  'washed-stone': sourcePhoto('374308', [12, 1230, 320, 435], '#c8bd9e'),
  'floor-resin': sourcePhoto('374302', [10, 1120, 1060, 560], '#b4b1a2'),
  primer: sourcePhoto('374320', [115, 900, 925, 800]),
  floorpoxy: sourcePhoto('374315', [45, 740, 990, 520]),
  topcoat: sourcePhoto('374314', [55, 740, 965, 505]),
  primerpoxy: sourcePhoto('374313', [40, 740, 1000, 530]),
  countertop: sourcePhoto('374319', [120, 850, 930, 800]),
  pigments: sourcePhoto('374317', [100, 700, 900, 750], '#fff'),
  'liquid-pigment': sourcePhoto('374316', [200, 730, 660, 450], '#292b2a'),
  'casting-kit': sourcePhoto('374322', [0, 280, 1080, 700], '#111d1b'),
};

for (const [name, photo] of Object.entries(originalPhotos)) {
  photo.restoredSrc = `${import.meta.env.BASE_URL}images/restored-products/${name}.jpg`;
}

const image = name => originalPhotos[name].src;

export const products = [
  { id: 'epoxy-floor-paint', name: 'Epoxy Floor Paint', category: 'Floor coatings', image: image('floor-paint'), subtitle: 'A clean finish for hardworking spaces.', description: 'Explore epoxy floor coating for garages, workshops, warehouses and other concrete spaces. Tell us about the surface and how it will be used so we can discuss a suitable system.', options: ['Floor coating systems', 'Colour options on enquiry', 'Residential and commercial projects'], prompt: 'Epoxy Floor Paint' },
  { id: 'coloured-sand', name: 'Epoxy Coloured Sand', category: 'Floor coatings', image: image('coloured-sand'), subtitle: 'Subtle texture. A seamless impression.', description: 'Coloured sand self-levelling flooring brings fine-grained texture and colour into a continuous surface. Explore a direction for your home or commercial space.', options: ['Coloured sand self-levelling floor paint', 'Epoxy sand topcoat options', 'Colour selection on enquiry'], prompt: 'Epoxy Coloured Sand Self-Levelling Flooring' },
  { id: 'washed-stone', name: 'Resin Washed Stone', category: 'Stone finishes', image: image('washed-stone'), subtitle: 'Natural character, underfoot.', description: 'Explore a textured stone direction for outdoor spaces, pathways, steps and pool surrounds. Ask us about the right resin and aggregate system for your project.', options: ['Resin washed stone', 'Quartz carpet systems', 'Beige, black and granite colour directions'], prompt: 'Resin Washed Stone / Quartz Carpet' },
  { id: 'floor-resin', name: 'Floor Epoxy Resin', category: 'Resins & primers', image: image('floor-resin'), subtitle: 'Make room for something individual.', description: 'Explore two-part floor epoxy resin and decorative colour effects, from restrained tones to flowing marble-inspired finishes. Share a reference image to help us understand your vision.', options: ['Part A and Part B floor resin systems', 'Clear resin options', 'Decorative and metallic finish enquiries'], prompt: 'Floor Epoxy Resin' },
  { id: 'floor-primer', name: 'Floor Epoxy Primer', category: 'Resins & primers', image: image('primer'), subtitle: 'Start with the right foundation.', description: 'A considered floor system starts with the substrate. Enquire about floor epoxy primers and preparation products for the coating you have in mind.', options: ['Two-part floor epoxy primer', 'Primerpoxy — Stage 1', 'Substrate and system selection advice'], prompt: 'Floor Epoxy Primer / Primerpoxy Stage 1' },
  { id: 'floorpoxy', name: 'Floorpoxy System', category: 'Floor coatings', image: image('floorpoxy'), subtitle: 'A finish, considered in layers.', description: 'The supplied range includes Primerpoxy, Floorpoxy and top coat stages. Speak to us about the components required for your particular application.', options: ['Primerpoxy — Stage 1', 'Floorpoxy — Stage 2', 'Floorpoxy Top Coat — Stage 3'], prompt: 'Floorpoxy System (Stages 1, 2 and 3)' },
  { id: 'countertop', name: 'Countertop Epoxy', category: 'Resins & primers', image: image('countertop'), subtitle: 'Bring a fresh perspective to your counters.', description: 'Explore two-part countertop epoxy for a decorative surface project. Send photographs and dimensions so we can discuss the finish and product options.', options: ['Part A and Part B countertop epoxy', 'Kitchen and decorative surface enquiries', 'Finish and colour discussions'], prompt: 'Countertop Epoxy' },
  { id: 'pigments', name: 'Epoxy Pigments', category: 'Pigments & colour', image: image('pigments'), subtitle: 'Find the colour that makes it yours.', description: 'Build a colour direction with powder and liquid pigments for epoxy projects. Ask us about the current palette and compatibility with your chosen resin.', options: ['Powder pigments — 22-colour advertised range', 'Liquid pigments — 200+ advertised colours', 'Current colours and stock confirmed on enquiry'], prompt: 'Epoxy Powder / Liquid Pigments' },
  { id: 'casting-kit', name: 'Casting Resin & Project Kits', category: 'Resins & primers', image: image('casting-kit'), subtitle: 'Small details. Personal creations.', description: 'Explore casting epoxy, pigments and project accessories for decorative resin work. Tell us what you want to make so we can discuss a suitable resin and kit.', options: ['Casting epoxy resin systems', 'Decorative resin and wood projects', 'Kit contents confirmed with your enquiry'], prompt: 'Casting Epoxy Resin / Project Kits' },
];

for (const product of products) {
  product.photo = Object.values(originalPhotos).find(photo => photo.src === product.image);
  product.gallery = product.id === 'floorpoxy'
    ? [originalPhotos.floorpoxy, originalPhotos.primerpoxy, originalPhotos.topcoat]
    : product.id === 'pigments'
      ? [originalPhotos.pigments, originalPhotos['liquid-pigment']]
      : [product.photo];
}

export const enquiryUrl = (name) => `https://wa.me/26774978644?text=${encodeURIComponent(`Hello UV Consortium, I would like to enquire about ${name}. Please advise on the available options and a quotation for my project.`)}`;
