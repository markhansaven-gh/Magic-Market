class Ability {
  constructor(name, attackPower, { school, description, artwork } = {}) {
    this.name = name;
    this.attackPower = attackPower;
    this.school = school;
    this.description = description;
    this.artwork = artwork;
  }
}

export default Ability;
