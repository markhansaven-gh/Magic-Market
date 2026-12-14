class Character {
  constructor(name, abilityNames = [], { specialty, portrait } = {}) {
    this.name = name;
    this.abilityNames = abilityNames;
    this.specialty = specialty;
    this.portrait = portrait;
  }

  addAbility(name) {
    if (!this.abilityNames.includes(name)) this.abilityNames.push(name);
  }
}

export default Character;
