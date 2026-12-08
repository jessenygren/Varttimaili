import { Beer, Flame, Home, Moon, Utensils, Zap } from 'lucide-react';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';
import { RivalAvatar } from '../art/RivalAvatar';
import { LocationShell } from './LocationShell';

export function KilpiainenScreen() {
  const { tx, lang } = useI18n();
  const fiilis = useGameStore((s) => s.fiilis);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const lastRumor = useGameStore((s) => s.lastRumor);
  const activeSideBet = useGameStore((s) => s.activeSideBet);
  const useSauna = useGameStore((s) => s.useSauna);
  const grillWithCrew = useGameStore((s) => s.grillWithCrew);
  const grabColdBeer = useGameStore((s) => s.grabColdBeer);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const setLocation = useGameStore((s) => s.setLocation);

  return (
    <LocationShell
      title={tx('Kilpiäisten terassi', 'Kilpiäinen Terrace')}
      subtitle={tx(
        'Kilpiäinen • Luhtitalon pikkupihan terassi — Sauna, kaasugrilli ja kaverit',
        'Kilpiäinen • Courtyard terrace — Sauna, gas grill, and friends'
      )}
      accentColor="#f59e0b"
      sceneImage="/scenes/kilpiainen.jpg"
    >
      {/* Atmospheric terrace status banner */}
      <div className="comic-card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-amber-950/60 via-[#1c2333] to-orange-950/40 p-4">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-amber-400 px-2.5 py-0.5 text-xs font-black text-slate-950">
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Kilpiäisten terassi', 'Kilpiäinen Terrace')}
          </div>
          <h2 className="mt-2 font-comic text-2xl tracking-wide text-amber-300">
            {tx(
              'Kaasugrilli kuumana ja kaverit pikkupihan terassilla!',
              'Gas grill fired up and friends hanging out on the terrace!'
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-200 sm:text-sm">
            {tx(
              'Luhtitalon alemman kerroksen terassilla nollataan kisastressi, paistetaan makkaraa kaasugrillillä ja kuullaan tuoreimmat huhut Vesivehmaan ajoista. Jos otat olutta, rattiin ei ole asiaa ennen seuraavaa aamua!',
              'Unwind from race stress on the courtyard terrace, grill sausages, and hear the latest rumors from Vesivehmaa. If you grab a beer, you won’t be allowed behind the wheel until morning!'
            )}
          </p>
        </div>

        <div className="comic-panel flex flex-col items-end gap-1 px-4 py-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {tx('Kuskin Fokus', 'Driver Focus')}
          </span>
          <span className="font-mono text-2xl font-black text-amber-400">{fiilis} %</span>
        </div>
      </div>

      {/* Alcohol driving ban notice */}
      {drivingBanAlcohol && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-red-950/80 p-4">
          <div className="flex items-center gap-3">
            <Beer className="h-7 w-7 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              <div className="font-black text-red-200">
                {tx('Ajo-esto (Otit olutta)!', 'Driving Ban (You had a beer)!')}
              </div>
              <p className="text-xs text-red-100/90">
                {tx(
                  'Et voi ajaa Vesivehmaalle ennen kuin nukut yön yli. Yöunet vaihtavat päivän ja päivittävät radan sään.',
                  'You cannot drive to Vesivehmaa until you sleep overnight. Sleeping advances the day and refreshes the track weather.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            <span>{tx('Nuku yö yli', 'Sleep Overnight')}</span>
          </button>
        </div>
      )}

      {/* Action Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400">
              <Flame className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-comic text-xl tracking-wide text-white">
                Sauna
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {tx(
                'Kovat löylyt palauttavat kuskin Fokuksen täyteen 100 %:iin ja pitävät reaktioajan sekä vaihdot terävinä.',
                'A hot sauna session restores Driver Focus to 100% and keeps your reaction times and shifts razor-sharp.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => useSauna()}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Heitä löylyä (Ilmainen • ⏱ +1 jakso)', 'Hit the Sauna (Free • ⏱ +1 period)')}
          </button>
        </div>

        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center gap-2 text-orange-400">
              <Utensils className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-comic text-xl tracking-wide text-white">
                {tx('Kaasugrilli kuumaksi (Makkaraa & pihviä)', 'Fire Up the Grill (Sausages & Steak)')}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {tx(
                'Rentoudu ystävien kanssa pikkupihan terassilla. Kuulet paikallisia viritysvinkkejä ja saatat napata kaveriporukasta rahapanoshaasteen Vesivehmaalle!',
                'Relax with friends on the terrace. Pick up local tuning tips and maybe even land a cash side-bet challenge for Vesivehmaa!'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => grillWithCrew()}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-orange-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-orange-300"
          >
            {tx('Paista makkarat (+14 % Fokus • ⏱ +1 jakso)', 'Grill with Crew (+14% Focus • ⏱ +1 period)')}
          </button>
        </div>

        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center gap-2 text-yellow-400">
              <Beer className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-comic text-xl tracking-wide text-white">
                {tx('Ota kylmä olut', 'Grab a Cold Beer')}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {lang === 'en' ? (
                <>
                  Boosts Focus (+22%), but applies a{' '}
                  <strong className="text-red-300">Driving Ban</strong> — you cannot drive until
                  you sleep overnight.
                </>
              ) : (
                <>
                  Nostaa Fokusta (+22 %), mutta asettaa{' '}
                  <strong className="text-red-300">Ajo-eston</strong> — et pääse rattiin ennen
                  kuin nukut yön yli.
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => grabColdBeer()}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-yellow-300"
          >
            {tx('Avaa huurteinen (+22 % Fokus • ⏱ +1 jakso)', 'Crack a Cold One (+22% Focus • ⏱ +1 period)')}
          </button>
        </div>

        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400">
              <Moon className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-comic text-xl tracking-wide text-white">
                {tx('Nuku yö yli', 'Sleep Overnight')}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {tx(
                'Siirtää kelloa seuraavaan päivään, poistaa mahdollisen ajo-eston ja arpoo uuden sään Vesivehmaan lentokentälle.',
                'Advances to the next morning, clears any driving ban, and rolls fresh weather for Vesivehmaa Airfield.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
          >
            {tx('Nuku seuraavaan päivään', 'Sleep Until Tomorrow')}
          </button>
        </div>
      </div>

      {/* Rumor speech bubble */}
      {lastRumor && (
        <div className="comic-card bg-slate-900 p-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-400">
            {tx('Terassihuhut & Vinkit', 'Terrace Rumors & Tips')}
          </div>
          <p className="mt-1.5 text-sm font-medium italic text-slate-100">&ldquo;{lastRumor}&rdquo;</p>
        </div>
      )}

      {/* Unlocked Side-Bet Card with Challenger Avatar */}
      {activeSideBet && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-amber-950/60 p-4">
          <div className="flex items-center gap-3">
            <RivalAvatar
              archetype={activeSideBet.avatar ?? 'lippalakki_takapiiska'}
              bg={activeSideBet.avatarBg ?? '#f59e0b'}
              seed={activeSideBet.rivalName}
              size={52}
            />
            <div>
              <div className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-amber-400">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Avoin kaverihaaste Vesivehmaalle!', 'Open Side-Bet Challenge at Vesivehmaa!')}
              </div>
              <div className="mt-0.5 text-sm font-black text-white">
                {activeSideBet.rivalName} ({activeSideBet.carName}) — {tx('Panos', 'Stake')}{' '}
                <span className="text-emerald-400">{activeSideBet.stake} €</span>
              </div>
              <p className="text-xs italic text-amber-200/90">{activeSideBet.taunt}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocation('vesivehmaa')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Siirry Vesivehmaalle →', 'Head to Vesivehmaa →')}
          </button>
        </div>
      )}
    </LocationShell>
  );
}
