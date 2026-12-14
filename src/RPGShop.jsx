import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Anvil, ArrowRight, BookOpen, BowArrow, Check, ChevronDown, CircleCheck,
  Feather, Flame, Gem, ScrollText, Snowflake, Sparkle, Sparkles, Sword,
  WandSparkles, X,
} from 'lucide-react';
import { purchaseAbility } from './data/shopProgress.js';
import './RPGShop.css';

const number = new Intl.NumberFormat('en-US');
const schoolIcons = {
  'Fire magic': Flame,
  'Frost magic': Snowflake,
  Archery: BowArrow,
  Swordsmanship: Sword,
};

function Gold({ amount }) {
  return (
    <span className="gold">
      <span className="coin" aria-hidden="true"><i /></span>
      <strong>{number.format(amount)}</strong>
      <span className="gold-unit">gold</span>
    </span>
  );
}

function MarketHeader({ shops, currentShop, gold, onShopChange }) {
  return (
    <header className="market-header">
      <div className="page-width header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><Sparkle /></span>
          <span>Magic Market</span>
        </div>
        <nav className="merchant-nav" aria-label="Merchants">
          {shops.map((shop, index) => {
            const Icon = index === 0 ? WandSparkles : Anvil;
            return (
              <button key={shop.name} type="button"
                aria-pressed={shop.name === currentShop.name}
                onClick={() => onShopChange(shop.name)}>
                <Icon size={16} aria-hidden="true" />{shop.label}
              </button>
            );
          })}
        </nav>
        <div className="wallet" aria-label={`Gold balance, ${number.format(gold)} gold`}>
          <Gold amount={gold} />
        </div>
      </div>
    </header>
  );
}

function MerchantHero({ shop }) {
  return (
    <section className="merchant-hero" aria-labelledby="shop-title">
      <img className="hero-art" src={shop.artwork} alt="" fetchPriority="high" />
      <div className="hero-shade" />
      <div className="hero-copy">
        <div className="merchant-specialty">
          <span className="eyebrow-rule" /><Sparkles size={15} aria-hidden="true" />{shop.specialty}
        </div>
        <h1 id="shop-title">{shop.name}</h1>
        <p className="merchant-quote">“{shop.shopOwnerQuote}”</p>
      </div>
      <i className="hero-corner corner-tl" aria-hidden="true" />
      <i className="hero-corner corner-br" aria-hidden="true" />
    </section>
  );
}

function AbilityCard({ ability, learned, gold, onSelect }) {
  const Icon = schoolIcons[ability.school] ?? Sparkles;
  const affordable = gold >= ability.cost;
  const label = learned ? 'Learned' : affordable ? 'Learn ability' : 'Need more gold';
  return (
    <article className="ability-card" data-school={ability.school}>
      <div className="card-art"><img src={ability.artwork} alt="" /></div>
      <div className="card-copy">
        <div className="school-label"><Icon size={15} aria-hidden="true" />{ability.school}</div>
        <h3>{ability.name}</h3>
        <p>{ability.description}</p>
      </div>
      <div className="card-actions">
        <Gold amount={ability.cost} />
        <button type="button" className="learn-button" disabled={learned || !affordable}
          aria-label={`${ability.name}, ${label}`} onClick={() => onSelect(ability)}>
          {label}{learned ? <Check size={16} /> : affordable && <ArrowRight size={15} />}
        </button>
      </div>
    </article>
  );
}

function CharacterGrimoire({ character, characters, known, abilities, onChange }) {
  return (
    <aside className="grimoire" aria-labelledby="grimoire-title">
      <div className="section-heading">
        <BookOpen aria-hidden="true" /><h2 id="grimoire-title">Your grimoire</h2>
      </div>
      <div className="character-panel">
        <div className="character-selector">
          <img className="portrait" src={character.portrait} alt="" />
          <div className="character-details" aria-hidden="true">
            <span className="small-label">Active character</span>
            <strong>{character.name}</strong>
            <span className="specialty">{character.specialty}</span>
          </div>
          <ChevronDown className="character-chevron" size={17} aria-hidden="true" />
          <select aria-label="Active character" value={character.name}
            onChange={event => onChange(event.target.value)}>
            {characters.map(item => <option key={item.name}>{item.name}</option>)}
          </select>
        </div>
        <div className="learned-content">
          <div className="learned-heading"><h3>Learned abilities</h3><span>{known.length}</span></div>
          <ul className="learned-list" aria-label="Learned abilities">
            {known.map(name => {
              const ability = abilities.get(name);
              const Icon = schoolIcons[ability?.school] ?? Sparkles;
              return (
                <li key={name} data-school={ability?.school}>
                  <span className="ability-icon"><Icon size={20} aria-hidden="true" /></span>
                  <span className="learned-name"><strong>{name}</strong><small>{ability?.school}</small></span>
                  <Check className="learned-check" size={15} aria-label="Learned" />
                </li>
              );
            })}
          </ul>
          {known.length === 0 && <p className="empty-state">Abilities you learn will appear here.</p>}
        </div>
      </div>
    </aside>
  );
}

function PurchaseDialog({ ability, character, gold, learned, onCancel, onConfirm }) {
  const ref = useRef(null);
  const canPurchase = !learned && gold >= ability.cost;
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function dismiss() {
    ref.current.close();
    onCancel();
  }

  return (
    <dialog className="purchase-dialog" ref={ref} aria-labelledby="purchase-title"
      aria-describedby="purchase-description"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="dialog-inner" data-school={ability.school}>
        <div className="dialog-art">
          <img src={ability.artwork} alt="" />
          <button type="button" className="close-dialog" onClick={dismiss} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="dialog-body">
          <div className="school-label"><BookOpen size={15} aria-hidden="true" />{ability.school}</div>
          <h2 id="purchase-title">Learn {ability.name}?</h2>
          <p id="purchase-description">{learned ? `${character.name} already knows this ability.` :
            gold < ability.cost ? 'You need more gold to learn this ability.' :
              `Add this ability to ${character.name}’s grimoire.`}</p>
          <dl className="purchase-details">
            <div><dt>Attack power</dt><dd>{ability.attackPower}</dd></div>
            <div><dt>Price</dt><dd><Gold amount={ability.cost} /></dd></div>
            {canPurchase && <div><dt>Gold after purchase</dt><dd><Gold amount={gold - ability.cost} /></dd></div>}
          </dl>
          <div className="dialog-actions">
            <button type="button" className="cancel-button" onClick={dismiss} autoFocus>Cancel</button>
            <button type="button" className="learn-button" onClick={onConfirm} disabled={!canPurchase}>Confirm purchase<ArrowRight size={16} /></button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function RPGShop({ RPGData, progressStore }) {
  const { progress, saved } = useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot);
  const [selectedAbility, setSelectedAbility] = useState(null);
  const [notice, setNotice] = useState('');
  const catalogHeading = useRef(null);
  const shop = RPGData.shops.find(item => item.name === progress.shop);
  const character = RPGData.characters.find(item => item.name === progress.character);
  const known = progress.known[character.name];
  const definitions = new Map(RPGData.abilities.map(item => [item.name, item]));

  useEffect(() => {
    document.title = `${shop.name} · Magic Market`;
  }, [shop]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function changeSelection(field, value) {
    progressStore.update(current => ({ ...current, [field]: value }));
    setNotice('');
  }

  async function confirmPurchase() {
    const purchased = await progressStore.update(current => purchaseAbility(current, selectedAbility));
    if (purchased) setNotice(`${character.name} learned ${selectedAbility.name}.`);
    setSelectedAbility(null);
    requestAnimationFrame(() => catalogHeading.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="app-shell">
      <a href="#shop-main" className="skip-link">Skip to shop</a>
      <MarketHeader shops={RPGData.shops} currentShop={shop} gold={progress.gold}
        onShopChange={name => changeSelection('shop', name)} />
      <main className="page-width shop-main" id="shop-main">
        <MerchantHero shop={shop} />
        <div className="market-layout">
          <section className="catalog" aria-labelledby="catalog-title">
            <div className="section-heading">
              <ScrollText aria-hidden="true" /><h2 id="catalog-title" ref={catalogHeading} tabIndex="-1">Abilities for sale</h2>
              <span className="catalog-rule" aria-hidden="true" />
              <span className="catalog-count">{shop.abilities.length} {shop.abilities.length === 1 ? 'ability' : 'abilities'}</span>
            </div>
            <div className="ability-grid">
              {shop.abilities.map(offer => (
                <AbilityCard key={offer.name} ability={{ ...definitions.get(offer.name), ...offer }}
                  learned={known.includes(offer.name)} gold={progress.gold} onSelect={setSelectedAbility} />
              ))}
              {shop.abilities.length === 0 && <p className="empty-state">This merchant has no abilities for sale.</p>}
            </div>
          </section>
          <CharacterGrimoire character={character} characters={RPGData.characters}
            known={known} abilities={definitions} onChange={name => changeSelection('character', name)} />
        </div>
      </main>
      <footer className="page-width market-footer">
        <span><Feather size={14} aria-hidden="true" />{saved ? 'Progress saved in this browser' : 'Progress kept for this session'}</span>
        <div className="footer-ornament" aria-hidden="true"><i /><Gem size={13} /><i /></div>
      </footer>
      <div className="notification-area" role="status">
        {notice && <div className="notice"><CircleCheck size={18} aria-hidden="true" />{notice}</div>}
      </div>
      {selectedAbility && <PurchaseDialog ability={selectedAbility} character={character} gold={progress.gold}
        learned={known.includes(selectedAbility.name)} onCancel={() => setSelectedAbility(null)} onConfirm={confirmPurchase} />}
    </div>
  );
}
