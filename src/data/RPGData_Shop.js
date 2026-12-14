class Shop {
  constructor(name, shopOwnerQuote, abilities = [], { label, specialty, artwork } = {}) {
    this.name = name;
    this.shopOwnerQuote = shopOwnerQuote;
    this.abilities = abilities;
    this.label = label ?? name;
    this.specialty = specialty;
    this.artwork = artwork;
  }

  addAbility(name, cost) {
    this.abilities.push({ name, cost });
  }
}

export default Shop;
