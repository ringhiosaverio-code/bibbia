import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Compass, LifeBuoy, Phone } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Section, SourceBadge } from '@/components/ui/primitives';
import { CRISIS_INFO } from '@/services/assistant';
import { useTitle } from '@/lib/hooks';
import { VERSES, STORIES, PSALMS, PRAYERS, MOMENTS, THEMES, PATHS } from '@/content';
import { VIDEOS } from '@/content/videoIndex';
import { CHARACTERS } from '@/content/characters';

function Block({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <Section title={title} className="scroll-mt-20">
      <div id={id} className="card reading scroll-mt-20 space-y-3 p-5 text-[0.95rem]">
        {children}
      </div>
    </Section>
  );
}

export function AboutPage() {
  useTitle('Informazioni');
  return (
    <>
      <TopBar title="Informazioni e fonti" back="/profilo" />
      <Page>
        <h1 className="title-display text-[1.8rem] leading-tight">La Parola – Ogni giorno con Dio</h1>
        <p className="reading mt-2">
          Un'app per leggere la Bibbia ogni giorno, trovare una parola per ciò che si vive e imparare a pregare. Funziona sul tuo dispositivo, anche offline, senza account e senza pubblicità.
        </p>
        <p className="mt-3 text-sm text-muted">
          Contenuti: {MOMENTS.length} momenti · {STORIES.length} storie · {VIDEOS.length} cartoni · {CHARACTERS.length} personaggi · {PSALMS.length} salmi spiegati · {PRAYERS.length} preghiere · {THEMES.length} temi · {PATHS.length} percorsi · {VERSES.length} versetti spiegati.
        </p>

        <Block id="bibbia" title="Il testo biblico">
          <p>
            Il testo è quello de <strong>La Sacra Bibbia, versione Riveduta</strong> di Giovanni Luzzi (Società Biblica Britannica e Forestiera, 1924/1925), di <strong>pubblico dominio</strong>. La
            fonte digitale è il progetto BibleGet I/O (archivio «Luzzi-Riveduta»), derivato da LaParola.net. I 31.094 versetti sono stati convertiti senza modifiche al testo.
          </p>
          <p>Caratteristiche da conoscere:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>È un italiano di inizio Novecento: il nome di Dio è reso con «l'Eterno»; alcune forme sono antiche («piè», «meco», «figliuolo»).</li>
            <li>I titoletti dei paragrafi sono redazionali (non fanno parte del testo biblico) e si possono nascondere.</li>
            <li>
              La numerazione dei versetti segue in genere quella usata dalle Bibbie protestanti; in alcuni punti può differire di un versetto da altre edizioni italiane (per esempio in Giona i capitoli
              seguono la numerazione ebraica: il «grande pesce» è a Giona 2:1).
            </li>
            <li>Le soprascritte dei Salmi («Salmo di Davide») sono mostrate a parte, prima del versetto 1.</li>
          </ul>
          <p>
            Traduzioni più recenti (CEI 2008, Nuova Riveduta, Nuova Diodati) sono protette da diritti d'autore e non sono incluse. L'architettura permette di aggiungerle in futuro con le licenze
            necessarie.
          </p>
        </Block>

        <Block title="Come sono scritti i contenuti">
          <p>Ogni testo è etichettato, così sai sempre che cosa stai leggendo:</p>
          <div className="flex flex-wrap gap-2">
            <SourceBadge kind="bibbia" />
            <SourceBadge kind="parafrasi" />
            <SourceBadge kind="riflessione" />
            <SourceBadge kind="preghiera" />
          </div>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Testo biblico:</strong> le citazioni non sono mai scritte a mano. I contenuti contengono solo riferimenti (es. Isaia 41:10) e il testo viene preso dalla Riveduta. Un controllo
              automatico, a ogni compilazione dell'app, blocca qualsiasi riferimento inesistente.
            </li>
            <li>
              <strong>Racconti in parafrasi:</strong> le storie bibliche sono raccontate con parole nostre, fedeli al testo, senza aggiungere miracoli o dialoghi che la Bibbia non riporta. Le frasi tra
              virgolette sono citazioni della Riveduta o sono indicate come discorso indiretto.
            </li>
            <li>
              <strong>Riflessioni:</strong> spiegazioni, contesti, applicazioni e incoraggiamenti sono interpretazioni scritte per l'app, in linea con una lettura cristiana condivisa, non parole della
              Scrittura.
            </li>
            <li>
              <strong>Preghiere originali:</strong> sono scritte per l'app e non vengono mai presentate come testi biblici.
            </li>
            <li>
              <strong>Cartoni animati:</strong> le {VIDEOS.length} storie da guardare sono cartoni in 3D realizzati apposta per La Parola: personaggi, luoghi, luci, musica e doppiaggio sono originali e le voci
              sono sintetiche (non sono persone reali). I personaggi parlano solo con le parole della Riveduta; la voce narrante racconta il filo della storia. Volti, abiti e ambienti sono
              un'interpretazione artistica: la Bibbia quasi mai li descrive. In ogni cartone il riferimento compare sullo schermo, e il video si può scaricare o inviare su WhatsApp.
            </li>
          </ul>
          <p>Ogni contenuto è verificabile: tocca un riferimento per aprire il passo nella Bibbia e leggerlo nel suo contesto.</p>
        </Block>

        <Block title="Parla con la Parola">
          <p>
            L'assistente non è Dio, non è Gesù e non è un sacerdote. È un motore che funziona sul dispositivo: riconosce il tema di ciò che scrivi e ti propone versetti, storie e preghiere già presenti
            nell'app. Ciò che scrivi non viene inviato a nessun server e non viene salvato.
          </p>
          <p>Non sostituisce il medico, lo psicologo o un accompagnatore spirituale. Se stai vivendo un momento molto difficile, parla con una persona di fiducia.</p>
        </Block>

        <Section id="aiuto" title="Se hai bisogno di aiuto">
          <div className="card border-rose/40 p-5">
            <div className="mb-3 flex items-center gap-2 text-rose">
              <LifeBuoy className="size-5" />
              <p className="font-semibold">Numeri utili in Italia</p>
            </div>
            <ul className="space-y-2">
              {CRISIS_INFO.contacts.map((c) => (
                <li key={c.number}>
                  <a href={`tel:${c.number}`} className="flex items-center gap-3 rounded-2xl bg-card-2 px-4 py-3">
                    <Phone className="size-4 shrink-0 text-rose" />
                    <span>
                      <span className="block font-semibold">
                        {c.label} · {c.number}
                      </span>
                      <span className="block text-xs text-muted">{c.note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Block title="Privacy">
          <p>
            Non ci sono account, pubblicità o sistemi di tracciamento. Preferiti, diario, note, evidenziazioni e progressi restano nella memoria del browser di questo dispositivo: se cancelli i dati del
            browser li perdi, per questo puoi esportare un backup dalle Impostazioni.
          </p>
          <p>L'unico collegamento esterno è la ricerca di video su YouTube, che si apre solo se la scegli tu, in una nuova finestra.</p>
        </Block>

        <Block title="Crediti e licenze">
          <ul className="list-disc space-y-1 pl-5">
            <li>Testo biblico: Riveduta (G. Luzzi, 1924/1925), pubblico dominio.</li>
            <li>Caratteri: Plus Jakarta Sans e Newsreader (SIL Open Font License), inclusi nell'app.</li>
            <li>Icone: Lucide (licenza ISC).</li>
            <li>Cartoni e ritratti: motore 3D, scenografie, abiti e animazioni originali; i corpi partono da modelli di pubblico dominio (CC0). Icone e disegni dell'app: SVG originali.</li>
            <li>Musiche originali; rumori d'ambiente dei cartoni da registrazioni di pubblico dominio (Freesound, licenza CC0), con l'elenco completo nel codice del progetto.</li>
            <li>
              Voci registrate (sintetiche, generate in anticipo e senza servizi a pagamento): Chatterbox multilingue di Resemble AI (licenza MIT) per i cartoni, con il timbro di una voce
              sintetica Kokoro «Sara» (licenza Apache 2.0); Kokoro «Sara» per le altre letture (storie, preghiere, salmi e versetti del giorno).
            </li>
            <li>Calendario liturgico: date calcolate secondo il rito romano (Pasqua gregoriana).</li>
          </ul>
        </Block>

        <p className="mt-8 text-center text-xs text-muted">Versione {__APP_VERSION__}</p>
      </Page>
    </>
  );
}

export function NotFoundPage() {
  useTitle('Pagina non trovata');
  return (
    <>
      <TopBar title="La Parola" />
      <Page>
        <div className="card mt-10 p-8 text-center">
          <Compass className="mx-auto size-10 text-accent" />
          <h1 className="title-display mt-3 text-2xl">Pagina non trovata</h1>
          <p className="mt-2 text-sm text-muted">Il collegamento potrebbe essere errato. Torna alla Home o cerca ciò che ti serve.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link to="/" className="btn-primary">
              Home
            </Link>
            <Link to="/cerca" className="btn-ghost">
              Cerca
            </Link>
          </div>
        </div>
      </Page>
    </>
  );
}
