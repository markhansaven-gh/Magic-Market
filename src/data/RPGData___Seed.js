import RPGData from './RPGData__Main.js';
import Character from './RPGData_Character.js';
import Ability from './RPGData_Ability.js';
import Shop from './RPGData_Shop.js';
import shopArt from '../assets/artwork/shop.webp';
import forgeArt from '../assets/artwork/forge.webp';
import fireballArt from '../assets/artwork/fireball.webp';
import iceSpikeArt from '../assets/artwork/ice-spike.webp';
import slashArt from '../assets/artwork/slash.webp';
import shootArt from '../assets/artwork/shoot.webp';
import archerPortrait from '../assets/artwork/archer.webp';
import magePortrait from '../assets/artwork/mage.webp';

export default function SeedRPGData() {
  RPGData.playerMoney = 10000;
  RPGData.abilities = [
    new Ability('Slash', 10, {
      school: 'Swordsmanship',
      description: 'Strike a foe with a swift, sweeping cut of your blade.',
      artwork: slashArt,
    }),
    new Ability('Fireball', 15, {
      school: 'Fire magic',
      description: 'Hurl a blazing orb of flame at your target.',
      artwork: fireballArt,
    }),
    new Ability('Shoot', 12, {
      school: 'Archery',
      description: 'Loose a swift, precise arrow at a distant foe.',
      artwork: shootArt,
    }),
    new Ability('Ice Spike', 18, {
      school: 'Frost magic',
      description: 'Conjure a piercing shard of ice to strike a foe.',
      artwork: iceSpikeArt,
    }),
  ];

  RPGData.characters = [
    new Character('Archer', ['Shoot', 'Slash'], {
      specialty: 'Ranged specialist',
      portrait: archerPortrait,
    }),
    new Character('Mage', ['Fireball', 'Ice Spike'], {
      specialty: 'Elemental caster',
      portrait: magePortrait,
    }),
  ];

  const magicShop = new Shop("Craig's Magic Shop",
    'Choose a spell from my shelves, traveler. I’ll teach you how to wield it.',
    [], { label: 'Magic Shop', specialty: 'Spell merchant', artwork: shopArt });
  magicShop.addAbility('Fireball', 50);
  magicShop.addAbility('Ice Spike', 40);

  const blacksmith = new Shop('Mr. Magoo’s Blacksmith Shop',
    'A keen edge and a steady hand, traveler. Come sharpen your skills at the forge.',
    [], { label: 'Blacksmith', specialty: 'Combat trainer', artwork: forgeArt });
  blacksmith.addAbility('Slash', 30);
  blacksmith.addAbility('Shoot', 25);

  RPGData.shops = [magicShop, blacksmith];
  return RPGData;
}
