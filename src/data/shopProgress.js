const SAVE_KEY = 'learnabilities.shop.progress.v1';

function readSave(initial, data) {
  let raw;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return { progress: initial, saved: false };
  }

  const fallback = { progress: initial, saved: true };
  try {
    const saved = JSON.parse(raw);
    if (!saved || !Number.isSafeInteger(saved.gold) || saved.gold < 0 || !saved.known) {
      return fallback;
    }

    const names = new Set(data.abilities.map(ability => ability.name));
    const known = {};
    for (const [character, startingAbilities] of Object.entries(initial.known)) {
      const learned = saved.known[character];
      if (!Array.isArray(learned)) return fallback;
      known[character] = [...new Set([...startingAbilities, ...learned.filter(name => names.has(name))])];
    }
    const progress = {
      gold: saved.gold,
      known,
      character: Object.hasOwn(known, saved.character) ? saved.character : initial.character,
      shop: data.shops.some(({ name }) => name === saved.shop) ? saved.shop : initial.shop,
    };
    return { progress, saved: true };
  } catch {
    return fallback;
  }
}

function writeSave(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function purchaseAbility(progress, offer) {
  const { character, gold, known } = progress;
  if (!offer || !Number.isSafeInteger(offer.cost) || offer.cost < 0 ||
      gold < offer.cost || known[character].includes(offer.name)) {
    return progress;
  }

  return {
    ...progress,
    gold: gold - offer.cost,
    known: { ...known, [character]: [...known[character], offer.name] },
  };
}

export function createShopProgress(data) {
  const initial = {
    gold: data.playerMoney,
    known: Object.fromEntries(data.characters.map(c => [c.name, [...c.abilityNames]])),
    shop: data.shops[0].name,
    character: data.characters[0].name,
  };
  const listeners = new Set();
  let snapshot;

  function publish(progress, saved) {
    snapshot = { progress, saved };
    data.playerMoney = progress.gold;
    for (const character of data.characters) {
      character.abilityNames = [...progress.known[character.name]];
    }
    for (const notify of listeners) notify();
  }

  const restored = readSave(initial, data);
  publish(restored.progress, restored.saved);

  function syncFromStorage(event) {
    if (event.key !== SAVE_KEY && event.key !== null) return;
    const latest = readSave(initial, data);
    // Each tab keeps the merchant and character its player is looking at.
    const { shop, character } = snapshot.progress;
    publish({ ...latest.progress, shop, character }, latest.saved);
  }

  function subscribe(notify) {
    if (listeners.size === 0) window.addEventListener('storage', syncFromStorage);
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
      if (listeners.size === 0) window.removeEventListener('storage', syncFromStorage);
    };
  }

  async function update(change) {
    function commit() {
      const view = snapshot.progress;
      const latest = snapshot.saved ? readSave(initial, data) : null;
      const balance = latest?.saved ? latest.progress : view;
      const current = { ...balance, shop: view.shop, character: view.character };
      const next = change(current);
      publish(next, writeSave(next));
      return next !== current;
    }

    // Serialize read/check/write across shop tabs sharing the same purse.
    try {
      if (navigator.locks) return await navigator.locks.request(SAVE_KEY, commit);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
    }
    return commit();
  }

  return { getSnapshot: () => snapshot, subscribe, update };
}
