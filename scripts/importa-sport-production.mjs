/**
 * Crea in Sanity le BOZZE della sezione Sport Production:
 *  - la scheda principale "Sport Production 125" (Campionati)
 *  - una pagina per ogni stagione dal 1986 al 1993 (Stagioni dei campionati)
 * Carica anche le foto scelte dalla cartella "Foto Sport Production" sul Desktop.
 *
 * Non sovrascrive e non cancella niente: se una scheda esiste già, la salta.
 *
 * Uso:  node --env-file=.env.local scripts/importa-sport-production.mjs
 *       (se la cartella foto è altrove:  ... importa-sport-production.mjs "D:\percorso\Foto Sport Production")
 * Poi:  Studio > La mia carriera > Campionati e Stagioni > controlla e premi Publish.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_WRITE_TOKEN;
if (!projectId || !dataset || !token) {
  console.error("Mancano delle variabili in .env.local.");
  process.exit(1);
}
const client = createClient({ projectId, dataset, token, apiVersion: "2025-01-01", useCdn: false });
const k = () => randomUUID().slice(0, 12);

const CARTELLA = process.argv[2] || path.join(os.homedir(), "Desktop", "Foto Sport Production");
if (!fs.existsSync(CARTELLA)) {
  console.error(`Cartella foto non trovata: ${CARTELLA}`);
  process.exit(1);
}

// ---------- caricamento foto (ogni file viene caricato una sola volta) ----------
const caricate = new Map();
async function foto(file, alt, didascalia) {
  if (!file) return undefined;
  const percorso = path.join(CARTELLA, file);
  if (!fs.existsSync(percorso)) {
    console.log(`  ! Foto non trovata, la salto: ${file}`);
    return undefined;
  }
  if (!caricate.has(file)) {
    const asset = await client.assets.upload("image", fs.createReadStream(percorso), { filename: path.basename(file) });
    caricate.set(file, asset._id);
    console.log(`  foto caricata: ${file}`);
  }
  const img = { _type: "image", asset: { _type: "reference", _ref: caricate.get(file) }, alt };
  if (didascalia) img.didascalia = didascalia;
  return img;
}

async function sezioni(lista) {
  const out = [];
  for (const s of lista) {
    const o = { _key: k(), _type: "sezione", titolo: s.titolo, testo: s.testo };
    if (s.foto) o.foto = await foto(...s.foto);
    out.push(o);
  }
  return out;
}

async function galleria(lista = []) {
  const out = [];
  for (const g of lista) {
    const f = await foto(...g);
    if (f) out.push({ ...f, _key: k() });
  }
  return out;
}

const esiste = async (id) => (await client.fetch(`count(*[_id in [$id, "drafts." + $id]])`, { id })) > 0;

// =====================================================================
// SCHEDA PRINCIPALE
// =====================================================================
const CAMPIONATO_ID = "campionato-sport-production";

const HUB = {
  nome: "Sport Production 125",
  slug: "sport-production",
  sottotitolo: "Il campionato italiano delle 125 stradali",
  periodo: "1986–1993",
  ordine: 2,
  categorie: ["sport-production"],
  riassunto:
    "La Sport Production 125 era il campionato italiano per le 125 stradali di serie: nato nel 1986, è stato la scuola da cui sono usciti Biaggi, Cecchinello, Locatelli e Valentino Rossi. Storia, regolamenti, moto e albo d'oro, stagione per stagione.",
  foto: ["extrema-1050x700.jpg", "Partenza di una gara Sport Production 125 al Mugello", "La griglia di una gara Sport Production al Mugello"],
  sezioni: [
    {
      titolo: "Come nasce",
      foto: ["1986/SP_86_Jesi_Serafino_Foti.jpg", "Serafino Foti con la Honda NS 125 F a Jesi nel 1986", "Serafino Foti, primo campione della 125 Sport Production (Jesi, 1986)"],
      testo:
        "Nel 1986 la Federazione Motociclistica Italiana apre la classe 125 nel Campionato Italiano Sport Production. L'idea è far correre in pista le 125 stradali che i ragazzi comprano in concessionaria, con pochissime modifiche e costi alla portata di tutti.\n\nSono gli anni d'oro delle ottavo di litro italiane: ogni stagione Aprilia, Cagiva, Gilera e Honda presentano modelli nuovi, con telai sempre più efficaci e motori due tempi sempre più vicini alle moto da Gran Premio. In pochi anni la 125 diventa la classe più affollata e seguita, tanto da mettere in ombra le cilindrate più grandi.\n\nQuello che doveva essere un campionato per amatori diventa in fretta una vera scuola per professionisti.",
    },
    {
      titolo: "La formula: selettive e finali",
      foto: ["1989/Misano_08_10_1989-801x580.jpg", "Gruppo di 125 Sport Production alla finale di Misano 1989", "Misano, 8 ottobre 1989: la seconda finale"],
      testo:
        "Con l'aumento degli iscritti la Federazione divide l'Italia in zone. I migliori di ogni zona si qualificano per le finali nazionali, che assegnano il titolo.\n\n- 1986-1987: campionato unico, su un calendario di 11 prove\n- 1988: due zone, A (centro-nord) e B (centro-sud), con batterie il sabato e finale la domenica\n- 1989: nascono le classi Under 21 e Over 21\n- 1990: tre zone, più un campionato regionale siciliano che manda i primi due in finale\n- 1991-1993: quattro zone, A, B, C e D\n\nLe finali si corrono su tre gare senza scarti: basta un errore, o una gara sotto la pioggia, per perdere un campionato.",
    },
    {
      titolo: "Il regolamento, anno per anno",
      testo:
        "- 1986: moto di serie; si possono togliere fari, frecce, specchietti e cavalletti, cambiare la taratura della forcella e i rapporti finali\n- 1987: nessuna modifica ammessa, chi sgarra è squalificato senza appello\n- 1988: via libera all'ammortizzatore posteriore regolabile, scarico ancora di serie\n- 1989: ammesso uno scarico speciale\n- 1990: scarico libero entro 98 dB/A a 6.500 giri, lucidatura dei condotti e mono posteriore libero\n- 1991: gruppo termico lavorabile con grezzi e pistoni originali, luci del cilindro libere, carburatore obbligatorio Dell'Orto PHBH 28, filtro aria eliminabile, niente carbonio e kevlar\n- 1992: peso minimo di 115 kg per tutte le 125\n- 1993: rapporto di compressione uguale per tutti, 13,5:1\n\nLe verifiche tecniche erano severissime: in alcune gare venivano squalificati quasi tutti i primi arrivati, per cilindri non conformi, miscelatore staccato, filtro aria mancante o peso irregolare.",
    },
    {
      titolo: "Le moto",
      foto: ["1987/SP_87_Gabriele_Debbia.jpg", "Gabriele Debbia con la Honda NS 125 R nel 1987", "Gabriele Debbia con la Honda NS 125 R (1987)"],
      testo:
        "- Honda: NS 125 F, NS 125 R, NSR 125 F senza carena, NSR 125 R\n- Aprilia: AF1 Project 108, AF1 Sintesi, AF1 Futura, RS 125 Extrema\n- Cagiva: Aletta Oro, Freccia C9, C10R e C12R, Mito\n- Gilera: KZ, KK, MX1, SP01, SP02, Crono, GFR\n- Yamaha: TZR 125\n- Laverda: GS Lesmo (solo nel 1986)\n\nHonda domina i primi anni, Aprilia e Gilera si prendono la scena a fine anni '80, poi dal 1992 la sfida diventa Aprilia contro Cagiva Mito.",
    },
    {
      titolo: "I campioni nati in Sport Production",
      foto: ["1990/Max_Biaggi-896x580.jpg", "Max Biaggi con l'Aprilia del Team Libianchi nella Sport Production 1990", "Max Biaggi, campione Under 21 nel 1990"],
      testo:
        "- Max Biaggi: campione Under 21 nel 1990 con sei vittorie su sette gare, poi quattro titoli mondiali 250 e due in Superbike\n- Lucio Cecchinello: vicecampione Under 21 nel 1990, vincitore di Gran Premi e poi fondatore del team LCR in MotoGP\n- Stefano Perugini: campione Under 21 nel 1992 al primo anno di gare, poi vincitore di Gran Premi nella 125\n- Roberto Locatelli: campione Under 21 nel 1993, campione del mondo 125 nel 2000\n- Valentino Rossi: debutta in Sport Production nel 1993 con la Cagiva Mito\n- Vittoriano Guareschi: protagonista dal 1988 al 1992, poi pilota nel Mondiale e collaudatore Ducati in MotoGP",
    },
  ],
  esperienza:
    "Ho corso la Sport Production 125 nella classe Under 21, sempre con la Gilera.\n\nNel 1990, al debutto, il mio miglior risultato nelle selettive è stato un sesto posto a Varano.\n\nNel 1991, con la Gilera ufficiale, sono arrivato secondo nella prima selettiva della zona B. Nelle finali ho chiuso quarto a Vallelunga e sesto a Misano, poi a Monza sono caduto: ottavo in campionato, primo dei piloti Gilera. Nello stesso anno ho vinto il Trofeo Gilera.\n\nNel 1992 ho corso ancora la 125 Under 21 con la Gilera ufficiale, in sella alla Crono.",
  fotoEsperienza: ["1992/Caliumi_Cristian_Misano_92_ Gilera_Crono.JPG", "Cristian Caliumi con la Gilera Crono ufficiale a Misano nel 1992", "Cristian Caliumi con la Gilera Crono, Misano 1992"],
  alboDoro: [
    { anno: 1986, moto: "Honda NS 125 F", pilota: "Serafino Foti" },
    { anno: 1987, moto: "Honda NS 125 F / Aprilia AF1 Project 108", pilota: "Silvano Levantini" },
    { anno: 1988, moto: "Gilera MX1", pilota: "Gimmi Bosio" },
    { anno: 1989, moto: "Aprilia AF1 Sintesi", pilota: "Davide Bulega (Under 21)" },
    { anno: 1989, moto: "Honda NSR / Gilera SP01", pilota: "Gallinelli, Bosio e Stefanelli a pari merito (Over 21)" },
    { anno: 1990, moto: "Aprilia AF1", pilota: "Max Biaggi (Under 21)" },
    { anno: 1990, moto: "Aprilia AF1 Futura", pilota: "Paolo Aicardi (Over 21)" },
    { anno: 1991, moto: "Honda NSR 125 R", pilota: "Fabio Colombo (Under 21)" },
    { anno: 1991, moto: "Aprilia AF1 Futura", pilota: "Massimiliano Gervasio (Over 21)" },
    { anno: 1992, moto: "Aprilia AF1 Futura", pilota: "Stefano Perugini (Under 21)" },
    { anno: 1992, moto: "Cagiva Mito", pilota: "Roberto Bellei (Over 21)" },
    { anno: 1993, moto: "Aprilia RS 125 Extrema", pilota: "Roberto Locatelli (Under 21)" },
    { anno: 1993, moto: "Aprilia RS 125 Extrema", pilota: "Giacomo Guidotti (Over 21)" },
  ],
  moto: ["moto-gilera-sp01-125-1990", "moto-gilera-sp02-125-1990", "moto-gilera-crono-125-1991"],
};

// =====================================================================
// STAGIONI
// =====================================================================
const STAGIONI = [
  // ------------------------------------------------------------- 1986
  {
    anno: 1986,
    sottotitolo: "La prima stagione della classe 125",
    riassunto:
      "La prima stagione della 125 Sport Production: moto rigorosamente di serie e Honda NS-F quasi da sole in griglia. Vince il titolo il diciassettenne torinese Serafino Foti.",
    foto: ["1986/SP_86_Jesi_Serafino_Foti.jpg", "Serafino Foti con la Honda NS 125 F nella Sport Production 1986", "Serafino Foti, campione 1986"],
    campioni: [{ classe: "125 (classe unica)", pilota: "Serafino Foti", moto: "Honda NS 125 F" }],
    sezioni: [
      {
        titolo: "Un monomarca Honda, o quasi",
        testo:
          "Nel primo anno la Honda NS 125 F è praticamente l'unica protagonista: molti piloti arrivano dal trofeo monomarca Honda e in griglia le altre marche si contano sulle dita di una mano. Aprilia aspetta ancora la sua AF1, Cagiva schiera l'Aletta Oro, l'unica in grado di dare fastidio alle Honda, e Gilera porta la nuovissima KZ solo nelle ultime gare. C'è anche la Laverda GS Lesmo, ma la casa di Breganze è ormai in crisi.\n\nLe gare sono organizzate dai motoclub con la supervisione della FMI. Le moto devono restare di serie: si possono togliere fari, frecce, specchietti e cavalletti, cambiare taratura della forcella e rapporti finali, niente di più. Nella stessa giornata si può correre in due classi, anche con moto diverse.",
      },
      {
        titolo: "Le gare",
        foto: ["1986/SP_86_Mugello_Toschi.jpg", "Gruppo di Honda NS 125 F e Cagiva Aletta Oro al Mugello nel 1986", "Mugello 1986: Toschi in mezzo al gruppo"],
        testo:
          "- Magione, 23 marzo: 18 Honda al via, una sola Cagiva e una Laverda. Vince Valerio Vivarelli davanti a Monti e Foti\n- Cassino, 13 aprile: ancora Vivarelli. Baldassarre Monti è secondo, stavolta con la Cagiva, Foti terzo dopo due cadute\n- Varano, 27 aprile: freddo e pioggia. Monti comanda quasi tutta la gara e fa il giro più veloce, poi scivola: vince Donghi su Foti e Capriolo\n- Vallelunga, 11 maggio: Foti non ha mai corso su questa pista, ma fa il record in 1'02\"46 e vince davanti a Pennese e Vivarelli\n- Magione, 18 maggio: altra vittoria di Foti, davanti a Pennese e Garagnani\n- Jesi, 1 giugno: Palazzini taglia il traguardo per primo ma viene squalificato. Vince Foti, davanti a Levantini e Toschi con la Cagiva\n- Magione, 22 giugno: vince Luciano Garagnani, Foti è secondo con il giro più veloce\n- Misano, 11 luglio: Foti batte Pennese in un bel duello e si prende il titolo con due gare di anticipo. Debuttano due Gilera KZ, entrambe ritirate\n- Vallelunga, 21 settembre: per la prima volta tre marche possono vincere. Toschi (Cagiva) fa il giro veloce, ma vince ancora Foti. Simonetti con la Gilera cade all'ultima curva\n- Mugello, 12 ottobre: vince Garagnani con la NS-F. Foti, passato alla Gilera KZ, chiude secondo davanti a Simonetti, anche lui su KZ",
      },
      {
        titolo: "I protagonisti",
        testo:
          "Serafino Foti vince il primo titolo della 125 Sport Production. Oltre a lui si mettono in luce Garagnani, Levantini, Monti, Pennese, Toschi e Vivarelli: diversi di loro saranno protagonisti anche negli anni seguenti.",
      },
    ],
  },
  // ------------------------------------------------------------- 1987
  {
    anno: 1987,
    sottotitolo: "Arrivano Aprilia, Cagiva e Gilera",
    riassunto:
      "Nel 1987 Aprilia, Cagiva e Gilera schierano i modelli nuovi. Honda vince più gare di tutti, ma il titolo va a Silvano Levantini, che a metà stagione passa dalla Honda all'Aprilia AF1 Project 108.",
    foto: ["1987/SP_87_Gabriele_Debbia.jpg", "Gabriele Debbia con la Honda NS 125 R nella Sport Production 1987", "Gabriele Debbia con la Honda NS-R, due vittorie nel 1987"],
    campioni: [{ classe: "125 (classe unica)", pilota: "Silvano Levantini", moto: "Honda NS 125 F / Aprilia AF1 Project 108" }],
    sezioni: [
      {
        titolo: "La stagione",
        foto: ["1987/SP_87_Monti_Levantini.jpg", "Baldassarre Monti e Silvano Levantini sotto la bandiera a scacchi nel 1987", "Monti e Levantini all'arrivo"],
        testo:
          "La seconda stagione è molto più combattuta. Honda schiera la NS-F e la nuova NS-R carenata, che ha lo stesso motore, e vince 6 gare su 11. La Cagiva Freccia C9 ne vince 3, l'Aprilia AF1 Project 108 e la Gilera KZ una a testa.\n\nIl regolamento non cambia: moto di serie, e chi sgarra viene squalificato senza appello.\n\nSilvano Levantini vince solo due gare, a Misano con la Honda e a Cassino con l'Aprilia, ma è sempre lì davanti e guida la classifica dall'inizio alla fine. Aldo Simonetti è vicecampione, terzo e quarto chiudono Venturi e Ancona con la Gilera.",
      },
      {
        titolo: "Le gare",
        testo:
          "- Magione, 12 aprile: Monti vince con l'Aletta Oro ma viene squalificato, come Levantini secondo. La vittoria va a Toschi, sempre su Aletta Oro, davanti a Venturi (KZ) e Simonetti\n- Varano, 26 aprile: tripletta Honda con Debbia, Levantini e Simonetti. Di Maria porta per la prima volta in gara l'Aprilia AF1 Project 108 ed è quarto\n- Misano, 2 maggio: dopo il duello con Debbia, che cade, vince Levantini davanti a Venturi (Gilera) e Romagnoli\n- Cassino, 7 maggio: Levantini vince di nuovo, ora con l'Aprilia curata dal team Motauto. Secondo Ancona con la KZ, terzo Sebastiano Zerbo\n- Misano, 31 maggio: vince Ancona con la Gilera KZ, Levantini secondo allunga in classifica\n- Vallelunga, 7 giugno: Debbia con la NS-R batte Levantini. Torna Monti con la nuova Freccia C9, settimo\n- Magione, 21 giugno: prima vittoria della Freccia C9 con Monti, che fa anche il giro più veloce. Dietro di lui le Gilera di Venturi, Cagnetti e Ancona\n- Mugello, 28 giugno: Di Maria riporta la Honda al successo, davanti a Simonetti e Monti con le Cagiva. Levantini quarto\n- Misano, 15 agosto: Levantini cade alla curva del Tramonto e resta fuori dai punti. Vince Simonetti con la C9 su Venturi e Debbia\n- Vallelunga, 13 settembre: Di Noia arriva primo ma è squalificato per un condotto di alimentazione irregolare. Vince Monti con la C9, Levantini è secondo e campione",
      },
    ],
  },
  // ------------------------------------------------------------- 1988
  {
    anno: 1988,
    sottotitolo: "Le selettive per zone e il titolo alla Gilera",
    riassunto:
      "Nel 1988 arrivano le selettive per zone, moto nuove come Aprilia AF1 Sintesi, Gilera MX1 e Honda NSR-F e verifiche tecniche durissime. Vince Gimmi Bosio con la Gilera MX1, campione anche nel Trofeo Gilera.",
    foto: ["1988/SP-88_Mugello_Duranti.jpg", "Gruppo di 125 Sport Production alla finale del Mugello nel 1988", "Mugello, 25 settembre 1988: la finale che assegna il titolo"],
    campioni: [{ classe: "125 (classe unica)", pilota: "Gimmi Bosio", moto: "Gilera MX1" }],
    sezioni: [
      {
        titolo: "Le novità",
        testo:
          "Il 1988 consacra la Sport Production: le case puntano forte sul campionato e il pubblico apprezza una formula in cui chi ha una 125 e sa guidarla può correre per un titolo italiano.\n\nLe novità sono tante: Aprilia AF1 Sintesi, Gilera MX1 e Honda NSR-F senza carena, scelta da molti piloti per la sua maneggevolezza. Entrano in gara a stagione iniziata, accanto ad AF1 Project 108, KZ, KK e NS. Cagiva porta la Freccia C10R, Yamaha la TZR, ancora senza risultati.\n\nI piloti vengono divisi in due zone, A per il centro-nord e B per il centro-sud. Il sabato si corrono tre batterie di qualificazione, la domenica la finale; i migliori accedono alle tre finali nazionali. Il regolamento ammette l'ammortizzatore posteriore regolabile, ma lo scarico deve restare di serie.",
      },
      {
        titolo: "Le selettive della zona A",
        foto: ["1988/SP-88_4-selettiva-nord.jpg", "Quarta selettiva zona A della Sport Production 1988 a Misano", "Misano, 15 giugno 1988: quarta selettiva della zona A"],
        testo:
          "- Monza, 17 aprile: Baldassarre Monti prende il comando con la Cagiva Freccia e non lo lascia più. Secondo Gallinelli\n- Varano, 25 aprile: pioggia battente e otto ritirati. Guareschi vince ma viene squalificato per l'impianto di raffreddamento: successo a Stefanelli con la Honda, davanti a Giusti con l'Aprilia\n- Varano, 15 maggio: Monti vince in solitaria, dietro Stefanelli e Tomasini lottano fino in fondo\n- Misano, 15 giugno: debutta la Honda NSR-F, ma vince ancora Monti con la C10R. Tre Honda alle sue spalle in meno di un secondo, quinto Vittoriano Guareschi",
      },
      {
        titolo: "Le selettive della zona B",
        testo:
          "- Magione, 20 marzo: tutte le Aprilia vengono escluse alla prova del rumore e i piloti protestano sedendosi in pista. Di Maria vince ma viene squalificato, come Cagnetti, trovato senza filtro aria. La vittoria va a Mazzaggio con la Gilera MX1 davanti a Conforti, che rimonta dopo una caduta con un semimanubrio rotto\n- Vallelunga, 15 maggio: tante cadute sul bagnato. Levantini vince al debutto della NSR-F, davanti a Conforti\n- Magione, 19 giugno: vince Venturi con la Gilera KZ, davanti a Di Maria con la Yamaha e a Fiorillo. Dal Trofeo Gilera arriva Gimmi Bosio con la MX1, ma cade",
      },
      {
        titolo: "Le finali",
        foto: ["1988/SP-88_Pellizzon-2-826x580.jpg", "Claudio Pellizzon con l'Aprilia AF1 Sintesi nel 1988", "Claudio Pellizzon con l'Aprilia AF1 Sintesi"],
        testo:
          "- Misano, 28 agosto: tutti i primi sei arrivati vengono squalificati. Le Honda di Stefanelli, Levantini e Fiorillo hanno cilindri non conformi, la Cagiva di Monti l'impianto elettrico, le Aprilia di Pellizzon e Bastogi cilindri e scarichi irregolari\n- Vallelunga, 18 settembre: Simonetti vince ma viene squalificato. Il successo va a Gimmi Bosio con la Gilera MX1, dopo un duello con Levantini, secondo con i freni in difficoltà. Terzo Fiorillo\n- Mugello, 25 settembre: Pellizzon porta l'Aprilia Sintesi alla prima vittoria, davanti a Levantini e Simonetti. A Bosio basta il quarto posto per il titolo\n\nTra i giovani che si mettono in luce ci sono Paolo Aicardi, Ivan Incardona, Massimiliano Gervasio, Vittoriano Guareschi e Marco Duranti.",
      },
    ],
    galleria: [
      ["1988/proj-108-1.jpg", "Aprilia AF1 Project 108 in gara nella Sport Production 1988", "Aprilia AF1 Project 108 in gara nel 1988"],
      ["1988/Mugello_03_07_1988.jpg", "Pilota con la Honda alla selettiva del Mugello nel 1988", "Mugello, 3 luglio 1988"],
    ],
  },
  // ------------------------------------------------------------- 1989
  {
    anno: 1989,
    sottotitolo: "Nascono le classi Under 21 e Over 21",
    riassunto:
      "Nel 1989 la Sport Production si divide in Under 21 e Over 21. Davide Bulega vince la Under 21 con l'Aprilia AF1 Sintesi, mentre la Over 21 finisce con tre piloti a pari punti. In griglia c'è anche un giovane Max Biaggi.",
    foto: ["1989/Pellizzon_Bosio_partenza-879x580.jpg", "Claudio Pellizzon e Gimmi Bosio in griglia di partenza nel 1989", "Pellizzon e Bosio in griglia: la grande rivalità della Over 21 1989"],
    campioni: [
      { classe: "125 Under 21", pilota: "Davide Bulega", moto: "Aprilia AF1 Sintesi" },
      { classe: "125 Over 21", pilota: "Giorgio Gallinelli, Gimmi Bosio e Flavio Stefanelli (pari merito)", moto: "Honda NSR / Gilera SP01" },
    ],
    sezioni: [
      {
        titolo: "Le novità",
        foto: ["1989/SP_89_Bosio.jpg", "Gimmi Bosio con la Gilera senza carena nella Sport Production 1989", "Gimmi Bosio con la Gilera senza carena preparata da Peter Dürr"],
        testo:
          "La grande novità sono le due classi, Under 21 e Over 21. Restano le selettive nelle zone A e B, e il regolamento ora permette uno scarico speciale.\n\nAprilia porta la AF1 Sintesi '89, Gilera la SP01 accanto alla MX1, Honda la NSR-R carenata. La Cagiva Freccia C12R è al suo ultimo anno e non è più competitiva.\n\nHonda è l'unica casa con un'assistenza ufficiale completa. Per i piloti con licenza costruisce una serie speciale di NSR-R, si dice circa 200 pezzi, assemblate a mano e con carburatore da 32 mm, scarico, centralina e mono regolabile. Aprilia segue il suo collaudatore Claudio Pellizzon, mentre Gilera affida a Peter Dürr le moto di Gimmi Bosio: per alleggerirle, il tecnico tedesco toglie la carena.",
      },
      {
        titolo: "Le selettive",
        foto: ["1989/Varano_21_5_1989-825x580.jpg", "Gara della Sport Production 125 a Varano il 21 maggio 1989", "Varano, 21 maggio 1989"],
        testo:
          "Zona A, Under 21: a Varano Lucio Cecchinello domina finché non cade, e vincono le Aprilia Sintesi con Bentivogli; nella seconda gara di Varano vince Andrea Giusti; a Monza la spunta Cecchinello in volata su Giusti, Rosai e Meregalli.\n\nZona A, Over 21: è il duello tra Gimmi Bosio, con la Gilera senza carena, e Claudio Pellizzon. A Varano vince Bosio per un decimo, nella seconda gara di Varano Pellizzon, poi a Monza ancora Pellizzon.\n\nZona B, Under 21: dominano le Honda NSR di Pisanelli, Fiorillo e Conforti. A Pergusa Fiorillo e Pisanelli vengono squalificati e sul podio sale anche un certo Max Biaggi, con la Honda.\n\nZona B, Over 21: Eloi Chiariotti vince a Magione con l'Aprilia. A Pergusa vengono squalificati 17 piloti su 23, molti per il peso; Marco Duranti con la Honda vince a Magione e a Vallelunga.",
      },
      {
        titolo: "Le finali Under 21",
        foto: ["1989/Bulega-SP89-Aprilia.jpg", "Davide Bulega con l'Aprilia AF1 Sintesi, campione Under 21 1989", "Davide Bulega e la sua Aprilia AF1 Sintesi"],
        testo:
          "- Vallelunga, 24 settembre: Giampaolo Liverani vince con la Honda NSR dopo essere stato in testa dall'inizio. Giusti cade mentre lo insegue, Fiorillo rimonta fino al secondo posto con il giro più veloce\n- Misano, 8 ottobre: prima vittoria di Gianluigi Scalvini con la NSR, davanti a Davide Bulega e Giusti con le Aprilia\n- Monza, 22 ottobre: il titolo sembra una sfida tra Scalvini e Fiorillo, ma all'ultimo giro Scalvini e Cecchinello cadono. Bulega vince la volata con la Sintesi e si prende gara e campionato. Secondo Enrico Repetti",
      },
      {
        titolo: "Le finali Over 21",
        testo:
          "- Vallelunga, 24 settembre: vince Flavio Stefanelli con la Honda. Fiorin arriva secondo dopo una grande rimonta ma viene squalificato per il termostato mancante: secondo Pellizzon, terzo Bosio\n- Misano, 8 ottobre: Gallinelli vince davanti a Stefanelli, Bosio e Chiariotti, tutti in meno di un secondo\n- Monza, 22 ottobre: Bosio vince con i primi otto racchiusi in meno di un secondo\n\nA fine gara Bosio, Stefanelli e Gallinelli sono a pari punti. Con il totale dei tempi il titolo andrebbe a Stefanelli, ma poi il cilindro della Gilera di Bosio viene trovato irregolare e il campionato passa a Gallinelli. Gilera fa ricorso e mesi dopo Bosio viene reintegrato. Alla fine la Federazione premia tutti e tre a pari merito.",
      },
    ],
    galleria: [
      ["1989/SP_89_Vallelunga_Duranti.jpg", "Honda NSR 125 nella Sport Production 1989 a Vallelunga", "Honda NSR a Vallelunga, 1989"],
      ["1989/Misano_08_10_1989-801x580.jpg", "Gruppo di 125 alla finale di Misano 1989", "Misano, 8 ottobre 1989"],
    ],
  },
  // ------------------------------------------------------------- 1990
  {
    anno: 1990,
    sottotitolo: "L'anno di Max Biaggi",
    riassunto:
      "Il 1990 è l'anno di Max Biaggi: con l'Aprilia del Team Libianchi vince sei gare su sette e la Under 21, davanti a Lucio Cecchinello. Nella Over 21 vince Paolo Aicardi con l'Aprilia Futura.",
    foto: ["1990/Max_Biaggi-896x580.jpg", "Max Biaggi con l'Aprilia nella Sport Production 125 Under 21 del 1990", "Max Biaggi con l'Aprilia del Team Libianchi"],
    campioni: [
      { classe: "125 Under 21", pilota: "Max Biaggi", moto: "Aprilia AF1 Sintesi / Futura" },
      { classe: "125 Over 21", pilota: "Paolo Aicardi", moto: "Aprilia AF1 Futura" },
    ],
    sezioni: [
      {
        titolo: "Le novità",
        foto: ["1990/SP_90_C12.jpg", "Cagiva Freccia C12 nella Sport Production 1990", "La Cagiva Freccia C12, ormai in difficoltà nel 1990"],
        testo:
          "Il regolamento libera lo scarico, con un limite di rumore di 98 dB/A a 6.500 giri, e permette di lucidare i condotti del cilindro e di cambiare il mono posteriore. Gli iscritti aumentano e le zone diventano tre; in più un campionato regionale siciliano manda i primi due alle finali.\n\nLe moto da battere sono l'Aprilia, con la nuova Futura data ai clienti a stagione iniziata, e la Honda NSR-R. La Gilera SP02 è competitiva ma poco diffusa, la Cagiva C12 non regge il confronto: la Mito arriverà l'anno dopo.",
      },
      {
        titolo: "Under 21: le selettive",
        testo:
          "- Zona A: vince Vittoriano Guareschi con la Honda, con due vittorie. Repetti è secondo grazie a tre terzi posti, terzo Colombo\n- Zona B: quattro gare, quattro vincitori diversi. Paolo Bentivogli (Aprilia) chiude primo davanti a Lucio Cecchinello (Honda), protagonisti di tanti duelli. Vincono una gara anche Christian Bani e Cristian Senatore\n- Zona C: Max Biaggi vince quattro gare su quattro, con le Aprilia preparate da Maurizio Vitali per il Team Libianchi, quasi sempre con più di quindici secondi di vantaggio. Sul podio con lui Luca Conti (Gilera), Innamorati e Gervasio",
      },
      {
        titolo: "Under 21: le finali",
        testo:
          "- Vallelunga: Biaggi se ne va da solo. Luca Conti chiude secondo a nove secondi, battendo in volata Gervasio\n- Monza: dieci piloti in due secondi sul traguardo. Vince Fabio Colombo davanti a Bani e Cecchinello, Conti quarto passa in testa alla classifica\n- Misano: Biaggi e Cecchinello lottano fianco a fianco per tutta la gara e staccano tutti. Vince Biaggi per pochi decimi, terzo Bentivogli. Conti chiude quinto e scende al terzo posto in campionato\n\nClassifica finale: Biaggi davanti a Cecchinello, Conti, Colombo e Guareschi. Aprilia vince tutte e tre le finali.",
      },
      {
        titolo: "Over 21",
        foto: ["1990/Misano_1_7_1990_Vanni _Righi.jpg", "Vanni Righi in gara a Misano il 1 luglio 1990", "Misano, 1 luglio 1990: Vanni Righi"],
        testo:
          "Nelle selettive vincono la zona Claudio Pellizzon (Aprilia), Gelsomino Papa (Honda) e Riccardo Ascone (Gilera), che è primo senza vincere nemmeno una gara.\n\n- Vallelunga: al terzo giro cade Bulega e Bastianini, che lo investe, si rompe la clavicola. All'ultimo giro Aicardi passa Ascone e vince\n- Monza: Bulega cade di nuovo. Natale Viscardi vince con la Gilera, battendo in volata Pellizzon\n- Misano: vince Mark, ma ad Aicardi basta il secondo posto per il titolo. Pellizzon chiude vicecampione, Ascone terzo",
      },
    ],
    esperienza:
      "Il 1990 è stato il mio debutto in Sport Production, nella 125 Under 21 con la Gilera. Nelle selettive il mio miglior risultato è stato un sesto posto a Varano.",
    galleria: [["1990/Magione_03_06_1990.jpg", "Honda NSR 125 a Magione nella Sport Production 1990", "Magione, 3 giugno 1990"]],
  },
  // ------------------------------------------------------------- 1991
  {
    anno: 1991,
    sottotitolo: "Tre finali in quindici giorni",
    riassunto:
      "Nel 1991 il titolo si decide in tre finali in quindici giorni, due sotto la pioggia. Fabio Colombo (Honda) vince la Under 21, Massimiliano Gervasio (Aprilia) la Over 21 dopo sei vittorie su sette gare.",
    foto: ["1991/SP_91_Finale_1-995x580.jpg", "Partenza della prima finale della Sport Production 1991", "La partenza di una finale 1991"],
    campioni: [
      { classe: "125 Under 21", pilota: "Fabio Colombo", moto: "Honda NSR 125 R" },
      { classe: "125 Over 21", pilota: "Massimiliano Gervasio", moto: "Aprilia AF1 Futura" },
    ],
    sezioni: [
      {
        titolo: "Le novità",
        testo:
          "Le zone diventano quattro:\n\n- Zona A: Piemonte, Liguria, Lombardia, Valle d'Aosta, Trentino, Friuli Venezia Giulia\n- Zona B: Veneto, Emilia Romagna, Toscana, Marche\n- Zona C: Lazio, Umbria, Abruzzo, Molise, Campania, Puglia, Basilicata\n- Zona D: Calabria, Sicilia, Sardegna\n\nNasce anche un campionato femminile su sette prove. Il regolamento si apre: si può lavorare il gruppo termico mantenendo grezzi e pistoni originali, cambiare il rapporto di compressione e la forma delle luci del cilindro. Il carburatore deve essere il Dell'Orto PHBH 28, il filtro aria si può togliere, carbonio e kevlar sono vietati.\n\nLe finali si corrono a Vallelunga (15 settembre), Misano (22 settembre) e Monza (29 settembre), senza scarti. Le case schierano moto ufficiali già nelle selettive e la Cagiva si avvicina alle rivali.",
      },
      {
        titolo: "Under 21: le selettive",
        foto: ["1991/SP_91_10_Marzo.jpg", "Gara della prima selettiva zona B a Misano il 10 marzo 1991", "Misano, 10 marzo 1991: la prima selettiva della zona B"],
        testo:
          "- Zona A: domina Vittoriano Guareschi con la Honda NSR, davanti a Fabio Colombo e a Pellisier con la Cagiva\n- Zona B: tutte le gare si corrono a Misano e le Honda le vincono tutte. Bellone e Tassano chiudono a pari punti. Cristian Caliumi porta la Gilera al secondo posto nella gara d'esordio\n- Zona C: Massimiliano D'Agnano (Honda) vince due gare, una a Magione rimontando dall'ultima posizione. In classifica però vince Alessandro De Carli con l'Aprilia del Team Libianchi\n- Zona D: domina Sebastiano Zerbo con la Cagiva",
      },
      {
        titolo: "Under 21: le finali",
        testo:
          "- Vallelunga, sotto la pioggia: Guareschi si rompe la caviglia in prova e salta tutte le finali, Bellone cade al primo giro. Vince a sorpresa Paolo Tessari con la Honda, davanti a Colombo e a Zerbo, partito dall'ultima fila. Quarto Caliumi con la Gilera\n- Misano: la gara viene interrotta per una caduta di gruppo. Alla ripartenza vince Roberto Bellei (Aprilia) per somma dei tempi, davanti a Bellone e Colombo. Sesto Caliumi\n- Monza, di nuovo pioggia: sei piloti arrivano in volata. Vince Pellisier con la Cagiva su Bellone. Lopez è terzo ma viene squalificato per intagli irregolari alle gomme. Colombo è quinto e vince il titolo. Caliumi cade\n\nClassifica finale: Colombo, Bellone, Bellei, Pellisier, Tessari. Caliumi è ottavo, primo dei piloti Gilera.",
      },
      {
        titolo: "Over 21",
        foto: ["1991/SP_91_Gervasio_a-896x580.jpg", "Massimiliano Gervasio con l'Aprilia del Team Libianchi nel 1991", "Massimiliano Gervasio, campione Over 21 1991"],
        testo:
          "Nelle selettive vincono la zona Davide Bulega con la Cagiva ufficiale, Bentivogli (Aprilia), Gervasio con l'Aprilia del Team Libianchi e Zappalà con la Gilera ufficiale. Bulega, Gervasio e Zappalà vincono tutte le gare della loro zona.\n\n- Vallelunga, sotto la pioggia: Gervasio domina, chi prova a stargli dietro cade, compresi Guidotti e Bulega. Secondo Capriolo con la Honda\n- Misano: primi otto in due secondi, Gervasio batte ancora Capriolo in volata\n- Monza: Gervasio sbaglia sul bagnato ed è solo nono. Vince Bulega davanti a Bentivogli. Capriolo arriva quarto dietro al compagno di squadra Lentini e chiude a pari punti con Gervasio: il titolo va a Gervasio per il maggior numero di vittorie",
      },
    ],
    esperienza:
      "Nel 1991 ho corso la 125 Under 21 con la Gilera ufficiale. Alla prima selettiva della zona B sono arrivato secondo. Nelle finali sono stato quarto a Vallelunga sotto la pioggia e sesto a Misano, poi a Monza sono caduto. Ho chiuso il campionato all'ottavo posto, primo dei piloti Gilera. Nello stesso anno ho vinto il Trofeo Gilera.",
    galleria: [
      ["1991/SP_91_Fabio_Colombo_a.jpg", "Fabio Colombo con la Honda NSR 125 R, campione Under 21 1991", "Fabio Colombo, campione Under 21 1991"],
      ["1991/SP_91_Davide_Bulega.jpg", "Davide Bulega con la Cagiva ufficiale nel 1991", "Davide Bulega con la Cagiva ufficiale"],
    ],
  },
  // ------------------------------------------------------------- 1992
  {
    anno: 1992,
    sottotitolo: "Aprilia contro Cagiva Mito",
    riassunto:
      "Nel 1992 gli iscritti sono più che mai. Stefano Perugini, diciottenne al primo anno di gare, vince la Under 21 con l'Aprilia del team Comi Moto; Roberto Bellei vince la Over 21 con la Cagiva Mito preparata da Lusuardi.",
    foto: ["1992/SP_92_Finale_1-770x511.jpg", "Gruppo di 125 Sport Production in una finale del 1992", "Una finale della Sport Production 1992"],
    campioni: [
      { classe: "125 Under 21", pilota: "Stefano Perugini", moto: "Aprilia AF1 Futura" },
      { classe: "125 Over 21", pilota: "Roberto Bellei", moto: "Cagiva Mito" },
    ],
    sezioni: [
      {
        titolo: "Le novità",
        foto: ["1992/SP_92_Spataro-770x514.jpg", "Aprilia Futura Sport Pro nella Sport Production 1992", "L'Aprilia Futura Sport Pro del 1992"],
        testo:
          "Il peso minimo in ordine di marcia diventa 115 kg per tutte le 125. Restano le quattro zone e alle tre finali si qualificano 44 piloti.\n\nVengono omologate moto nuove: Aprilia Futura GE e GR (Sport Pro), Cagiva Mito Racing, Gilera SP/E (Crono) e Honda NSR RM SP. Aprilia e Cagiva sono le moto da battere, mentre Honda e Gilera schierano modelli ormai al limite dello sviluppo. Debutta anche la Yamaha TZR SP, che però non convince.",
      },
      {
        titolo: "Under 21: le selettive",
        foto: ["1992/SP_92_Lopez_Magione.jpg", "Vittorio Lopez con l'Aprilia a Magione nel 1992", "Vittorio Lopez a Magione"],
        testo:
          "- Zona A: Vittoriano Guareschi (Honda) domina con tre vittorie e un secondo posto, solo Cucchiarini (Aprilia) gli tiene testa\n- Zona B: quattro vincitori diversi. In classifica è primo Mandro con l'Aprilia del team Gabrielli, davanti a Ottobre con la Cagiva. Alessio Palmeri vince con la Honda al ritorno della Sport Production al Mugello\n- Zona C: Vittorio Lopez vince le prime tre gare con l'Aprilia della Comi Moto, poi cade all'ultima a Binetto, dove vince il compagno Stefano Perugini. Il primo posto in classifica va a Rino Cerrone (Honda)\n- Zona D: Sebastiano Zerbo vince tutte e tre le gare con la Cagiva del team Munda Motors",
      },
      {
        titolo: "Under 21: le finali",
        foto: ["1992/Perugini_SP92.jpg", "Stefano Perugini con l'Aprilia nella Sport Production 1992", "Stefano Perugini, campione Under 21 1992"],
        testo:
          "- Misano: Palmeri, passato alla Cagiva ufficiale di Lusuardi, fa il record in prova e vince. Lopez arriva secondo ma viene squalificato per il peso della moto, il secondo posto va a Salvatori. Alla prima curva una caduta di gruppo elimina Zerbo, Blaso, Ottobre e Cucchiarini\n- Vallelunga: Perugini resta calmo in testa e vince quando il compagno Lopez grippa. Guareschi è secondo per meno di due decimi, terzo Zerbo\n- Monza: la solita volata. Vince Giuliano Rovelli con la Cagiva davanti a Zerbo e Perugini, che con il terzo posto è campione. Lopez rallenta sul traguardo per aiutare il compagno\n\nZerbo e Rovelli portano la Cagiva sul podio del campionato, Aldo Brenna è il migliore con la Gilera.",
      },
      {
        titolo: "Over 21",
        foto: ["1992/SP_92_Bellei_Pellizzon-770x497.jpg", "Roberto Bellei con la Cagiva Mito davanti a Claudio Pellizzon nel 1992", "Roberto Bellei e Claudio Pellizzon"],
        testo:
          "Nelle selettive Bulega vince tutte le gare della zona A. In zona B Bellei vince due gare con la Cagiva del team Lusuardi, ma in classifica primeggiano Pellizzon e Guidotti. In zona C D'Agnano vince le prime due gare, poi si infortuna in un incidente stradale e la zona va a Levantini. In zona D vince Antonio Messina con la Cagiva.\n\n- Misano: Bellei domina con la Mito. D'Agnano, Guidotti e Pellizzon vengono squalificati: secondo Chiello con la Honda, terzo Mauro Bianchi partito dai box\n- Vallelunga: Silvano Levantini vince dopo una bella lotta con Guidotti e Bellei\n- Monza: vince Gallinelli in volata, Bellei è secondo e campione. Levantini quinto è vicecampione",
      },
    ],
    esperienza: "Nel 1992 ho corso ancora la 125 Under 21 con la Gilera ufficiale, questa volta in sella alla Crono.",
    fotoEsperienza: ["1992/Caliumi_Cristian_Misano_92_ Gilera_Crono.JPG", "Cristian Caliumi con la Gilera Crono ufficiale a Misano nel 1992", "Cristian Caliumi con la Gilera Crono, Misano 1992"],
    galleria: [
      ["1992/SP_92_Guareschi_a-770x548.jpg", "Vittoriano Guareschi con la Honda NSR nel 1992", "Vittoriano Guareschi con la Honda"],
      ["1992/SP_92_Levantini-770x541.jpg", "Silvano Levantini con la Honda nel 1992", "Silvano Levantini, vicecampione Over 21"],
      ["1992/Zerbo_SP92-770x481.jpg", "Sebastiano Zerbo con la Cagiva Mito nel 1992", "Sebastiano Zerbo con la Cagiva"],
      ["1992/TZR-SP92-770x507.jpg", "Yamaha TZR SP nella Sport Production 1992", "La Yamaha TZR SP, al debutto nel 1992"],
    ],
  },
  // ------------------------------------------------------------- 1993
  {
    anno: 1993,
    sottotitolo: "Locatelli, Guidotti e l'esordio di Valentino Rossi",
    riassunto:
      "Nel 1993 la sfida è tra Aprilia RS 125 Extrema e Cagiva Mito. Roberto Locatelli vince la Under 21, Giacomo Guidotti la Over 21 per 15 centesimi all'ultima gara. È anche l'anno del debutto di Valentino Rossi.",
    foto: ["1993/Locatelli_Sp93.jpg", "Roberto Locatelli con l'Aprilia RS 125 Extrema nel 1993", "Roberto Locatelli, campione Under 21 1993"],
    campioni: [
      { classe: "125 Under 21", pilota: "Roberto Locatelli", moto: "Aprilia RS 125 Extrema" },
      { classe: "125 Over 21", pilota: "Giacomo Guidotti", moto: "Aprilia RS 125 Extrema" },
    ],
    sezioni: [
      {
        titolo: "La stagione",
        foto: ["1993/Campionato-SP93.png", "Calendario delle gare selettive e delle finali della Sport Production 1993", "Il calendario 1993: selettive, finali e campionato femminile"],
        testo:
          "La formula resta quella del 1992: quattro zone, quattro selettive per zona e le finali sui circuiti più importanti d'Italia. La grande novità tecnica è il rapporto di compressione uguale per tutti, 13,5:1. Il campionato è così seguito che Motosprint racconta non solo le finali ma anche le selettive.\n\nIn pista è un duello tra Aprilia RS 125 Extrema e Cagiva Mito. Honda con la nuova NSR SP e Gilera con la GFR raccolgono qualche piazzamento, la Yamaha TZR va forte solo con Repetti, una volta secondo in una selettiva.",
      },
      {
        titolo: "I campioni",
        foto: ["1993/SP_93_Ottobre-770x608.jpg", "Massimo Ottobre con l'Aprilia nella Sport Production 1993", "Massimo Ottobre, battuto per 15 centesimi"],
        testo:
          "Roberto Locatelli vince tutte le selettive della zona A e poi il titolo Under 21 con l'Aprilia RS Extrema. Nel 2000 diventerà campione del mondo della 125.\n\nNella Over 21 Giacomo Guidotti vince la finale di Monza e chiude l'ultima, a Misano, davanti a Massimo Ottobre per soli 15 centesimi. Finiscono a pari punti, 50 a testa, e il titolo va a Guidotti.\n\nIl 1993 è anche l'anno del debutto in Sport Production di Valentino Rossi, con la Cagiva Mito.",
      },
    ],
  },
];

// =====================================================================
// CARICAMENTO
// =====================================================================
if (await esiste(CAMPIONATO_ID)) {
  console.log(`Già presente, salto: ${HUB.nome}`);
} else {
  console.log(`Preparo: ${HUB.nome}`);
  const { slug, foto: f, sezioni: sz, fotoEsperienza: fe, alboDoro, moto, ...dati } = HUB;
  await client.create({
    _id: `drafts.${CAMPIONATO_ID}`,
    _type: "campionato",
    ...dati,
    slug: { _type: "slug", current: slug },
    foto: await foto(...f),
    sezioni: await sezioni(sz),
    fotoEsperienza: await foto(...fe),
    alboDoro: alboDoro.map((a) => ({ _key: k(), _type: "vincitore", ...a })),
    moto: moto.map((ref) => ({ _key: k(), _type: "reference", _ref: ref, _weak: true })),
  });
  console.log(`Bozza creata: ${HUB.nome}`);
}

for (const s of STAGIONI) {
  const id = `stagione-sport-production-${s.anno}`;
  const titolo = `Sport Production ${s.anno}`;
  if (await esiste(id)) {
    console.log(`Già presente, salto: ${titolo}`);
    continue;
  }
  console.log(`Preparo: ${titolo}`);
  const doc = {
    _id: `drafts.${id}`,
    _type: "stagioneCampionato",
    campionato: { _type: "reference", _ref: CAMPIONATO_ID, _weak: true },
    anno: s.anno,
    titolo,
    sottotitolo: s.sottotitolo,
    riassunto: s.riassunto,
    foto: await foto(...s.foto),
    campioni: s.campioni.map((c) => ({ _key: k(), _type: "campione", ...c })),
    sezioni: await sezioni(s.sezioni),
    galleria: await galleria(s.galleria),
  };
  if (s.esperienza) doc.esperienza = s.esperienza;
  if (s.fotoEsperienza) doc.fotoEsperienza = await foto(...s.fotoEsperienza);
  await client.create(doc);
  console.log(`Bozza creata: ${titolo}`);
}

console.log(
  '\nFATTO. Apri lo Studio > La mia carriera:\n 1) "Campionati e classifiche" > Sport Production 125 > Publish\n 2) "Stagioni dei campionati" > ogni anno > Publish'
);
