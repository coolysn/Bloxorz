/*
 Bloxorzi lahendaja – laiuti otsing (BFS), lihtsustatud versioon

 Kaardi tähised:
   .  tühjus (kukud alla)
   #  tavaline plaat
   o  oranž (habras) plaat – püsti seista EI tohi
   S  algus (plokk seisab püsti)
   G  auk – sinna peab jõudma PÜSTI

 Seis = ploki kaks poolt: [r1, c1, r2, c2]
   - kui (r1,c1) == (r2,c2), siis plokk seisab püsti
   - muidu lamab; väiksem koordinaat on alati ees

 Mäng on graaf: tipp = seis, serv = üks käik.
 BFS uurib seisud kauguse järjekorras, seega leiab alati lühima tee.
*/

// Suund -> [rea muutus, veeru muutus]. Rida kasvab alla, veerg paremale.
const SUUNAD = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };

// Teeb tekstikaardist 2D massiivi kaart[rida][veerg] ning leiab alguse ja augu.
function loeKaart(tekst) {
  const read = tekst.trim().split("\n");                       // eemalda tühjad read ja jaga ridadeks
  const laius = Math.max(...read.map(r => r.length));
  const kaart = read.map(r => r.padEnd(laius, ".").split(""));  // lühemad read täidetakse tühjusega
  let algus, eesmark;
  kaart.forEach((rida, r) => rida.forEach((ch, c) => {
    if (ch === "S") algus = [r, c, r, c];     // alguses seisab plokk püsti
    if (ch === "G") eesmark = [r, c, r, c];   // siht: plokk püsti augu peal (sama kuju kui seis)
  }));
  return { kaart, algus, eesmark };
}

// Arvutab, kuhu plokk ühe käiguga veereb. Reegleid ei kontrolli – seda teeb lubatud().
function liigu([r1, c1, r2, c2], suund) {
  const [dr, dc] = SUUNAD[suund];
  let a, b;
  if (r1 === r2 && c1 === c2) {
    // 1) püsti -> pikali: plokk katab ruudud 1 ja 2 sammu kaugusel
    a = [r1 + dr, c1 + dc];
    b = [r1 + 2 * dr, c1 + 2 * dc];
  } else if ((r1 === r2 && dr === 0) || (c1 === c2 && dc === 0)) {
    // 2) pikali, veereb pikkupidi -> tõuseb püsti selle otsa taha, mis on suunas eespool
    a = b = dr + dc > 0 ? [r2 + dr, c2 + dc] : [r1 + dr, c1 + dc];
  } else {
    // 3) pikali, veereb külgsuunas -> jääb pikali, mõlemad pooled nihkuvad 1 võrra
    a = [r1 + dr, c1 + dc];
    b = [r2 + dr, c2 + dc];
  }
  // väiksem koordinaat ette, et samal seisul oleks ainult üks kirjapilt
  if (a[0] > b[0] || a[1] > b[1]) [a, b] = [b, a];
  return [...a, ...b];
}

// Kas seis on reeglite järgi lubatud?
function lubatud(kaart, [r1, c1, r2, c2]) {
  const ruut = (r, c) => kaart[r]?.[c] ?? ".";                     // laualt väljas = tühjus
  if (ruut(r1, c1) === "." || ruut(r2, c2) === ".") return false;  // kukub alla
  if (r1 === r2 && c1 === c2 && ruut(r1, c1) === "o") return false; // habras plaat murdub
  return true;
}

// Laiuti otsing (BFS). Tagastab lühima käikude jada (nt "RDDR") või null, kui lahendust pole.
function lahenda(kaart, algus, eesmark) {
  // tee: seis -> käigud, millega sinna jõuti. Ühtlasi külastatud seisude hulk.
  const tee = new Map([[algus.join(), ""]]);
  const jarjekord = [algus];                    // FIFO-järjekord: uued lõppu, töödeldav eest

  while (jarjekord.length > 0) {
    const seis = jarjekord.shift();             // võta järjekorra eest järgmine seis
    if (seis.join() === eesmark.join()) {
      return tee.get(seis.join());              // siht leitud – tee on kohe olemas
    }
    for (const k of "UDLR") {                   // proovi kõiki 4 suunda
      const uus = liigu(seis, k);
      // lisa ainult uued ja lubatud seisud – nii ei käi otsing ringiratast
      if (!tee.has(uus.join()) && lubatud(kaart, uus)) {
        tee.set(uus.join(), tee.get(seis.join()) + k);   // tee siia = eelmise tee + see käik
        jarjekord.push(uus);
      }
    }
  }
  return null;   // järjekord tühi: kõik kättesaadavad seisud vaadatud, lahendust pole
}

// ---------- Testkaardid ----------
const TASEMED = {
  // Originaalmängu 1. tase – teadaolev lühim lahendus on 7 käiku
  "Tase 1": `
###.......
#S####....
#########.
.#########
.....##G##
......###.`,
  // Oranžid plaadid: tuleb ületada pikali
  "Oranž koridor": "Soo#ooG",
  // Tühjus mõlemal pool – lahendust pole
  "Võimatu": "S#.#G",
};

// Lahenda kõik testkaardid ja prindi tulemus
for (const [nimi, tekst] of Object.entries(TASEMED)) {
  const { kaart, algus, eesmark } = loeKaart(tekst);
  const tulemus = lahenda(kaart, algus, eesmark);
  if (tulemus === null) console.log(`${nimi}: lahendust pole`);
  else console.log(`${nimi}: ${tulemus.length} käiku: ${tulemus}`);
}