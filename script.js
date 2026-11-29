let sviProizvodi = [];
// Korpu čuvamo u localStorage da se ne izgubi kad se pređe na drugu stranicu
let korpa = JSON.parse(localStorage.getItem('rasadnik_korpa')) || [];
let trenutnaKategorija = 'sve';

document.addEventListener('DOMContentLoaded', () => {
    osveziKorpuUI();
    ucitajPodatke();
});

async function ucitajPodatke() {
    try {
        const odgovor = await fetch('ruze.json');
        if (!odgovor.ok) throw new Error('Ne mogu da učitam ruze.json');
        const podaci = await odgovor.json();

        // Popunjavanje podataka o prodavnici na svim stranicama
        if (podaci.prodavnica) {
            const logoEl = document.querySelector('.logo');
            if (logoEl) logoEl.textContent = `🌹 ${podaci.prodavnica.naziv}`;

            const footerEl = document.querySelector('footer');
            if (footerEl) {
                footerEl.innerHTML = `
                    <p><strong>${podaci.prodavnica.naziv}</strong> • ${podaci.prodavnica.adresa}</p>
                    <p>📞 ${podaci.prodavnica.telefon} | ✉️ ${podaci.prodavnica.email}</p>
                `;
            }
        }

        sviProizvodi = podaci.proizvodi;

        // Proveravamo da li smo na početnoj stranici ili na stranici proizvoda
        if (document.getElementById('lista-ruza')) {
            document.title = `${podaci.prodavnica.naziv} | Online Shop`;
            generisiFiltere(podaci.kategorije);
            prikaziProizvode(sviProizvodi, 'lista-ruza');
        } else if (document.getElementById('detalji-proizvoda')) {
            ucitajStranicuProizvoda(podaci.prodavnica);
        }

    } catch (greska) {
        console.error(greska);
    }
}

function generisiFiltere(kategorije) {
    const filterKontejner = document.getElementById('kategorije-filter');
    if (!filterKontejner) return;

    const pretragaHTML = `
        <div style="width: 100%; max-width: 400px; margin: 0 auto 1rem auto;">
            <input type="text" id="pretraga-input" placeholder="🔍 Pretraži sortu (npr. Andjela, Don Juan...)" 
                   style="width: 100%; padding: 0.7rem 1rem; border-radius: 25px; border: 1px solid #ccc; font-size: 0.95rem; outline: none;">
        </div>
    `;

    let dugmiciHTML = `<button class="filter-btn aktivno" data-kategorija="sve">Sve ruže (${sviProizvodi.length})</button>`;
    kategorije.forEach(kat => {
        dugmiciHTML += `<button class="filter-btn" data-kategorija="${kat.id}">${kat.naziv}</button>`;
    });

    filterKontejner.innerHTML = pretragaHTML + `<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.6rem; width:100%;">${dugmiciHTML}</div>`;

    const dugmici = filterKontejner.querySelectorAll('.filter-btn');
    dugmici.forEach(dugme => {
        dugme.addEventListener('click', () => {
            dugmici.forEach(d => d.classList.remove('aktivno'));
            dugme.classList.add('aktivno');
            trenutnaKategorija = dugme.getAttribute('data-kategorija');
            filtrirajIPrikazi();
        });
    });

    document.getElementById('pretraga-input').addEventListener('input', filtrirajIPrikazi);
}

function filtrirajIPrikazi() {
    const pojam = document.getElementById('pretraga-input')?.value.toLowerCase().trim() || '';
    const filtrirani = sviProizvodi.filter(proizvod => {
        const poklapaKategoriju = (trenutnaKategorija === 'sve') || (proizvod.kategorija === trenutnaKategorija);
        const poklapaPretragu = proizvod.naziv.toLowerCase().includes(pojam);
        return poklapaKategoriju && poklapaPretragu;
    });
    prikaziProizvode(filtrirani, 'lista-ruza');
}

// Prikaz kartica (klik na sliku ili naziv vodi na proizvod.html?id=...)
function prikaziProizvode(lista, kontejnerId) {
    const kontejner = document.getElementById(kontejnerId);
    if (!kontejner) return;

    if (lista.length === 0) {
        kontejner.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color:#666;">Nema pronađenih ruža.</p>';
        return;
    }

    kontejner.innerHTML = lista.map(ruza => `
        <div class="kartica">
            <a href="proizvod.html?id=${ruza.id}" style="text-decoration: none; color: inherit;">
                <img src="${ruza.slika}" alt="${ruza.naziv}" loading="lazy" onerror="this.src='https://placeholder.com'">
            </a>
            <div class="kartica-info">
                <span class="kategorija-oznaka">${ruza.kategorijaNaziv}</span>
                <a href="proizvod.html?id=${ruza.id}" style="text-decoration: none; color: inherit;">
                    <h3>${ruza.naziv}</h3>
                </a>
                <p style="font-size: 0.85rem; color: #777;">Klikni za detalje i opcije</p>
                <div class="cena-akcija">
                    <span class="cena">${ruza.cena} ${ruza.valuta}</span>
                    <button class="dodaj-btn" onclick="dodajUKorpu(${ruza.id}, 1)">+ Dodaj</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Logika za stranicu pojedinačnog proizvoda (proizvod.html)
function ucitajStranicuProizvoda(prodavnica) {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const ruza = sviProizvodi.find(p => p.id === id);

    const kontejner = document.getElementById('detalji-proizvoda');
    if (!ruza) {
        kontejner.innerHTML = '<p>Tražena ruža nije pronađena. <a href="index.html">Vrati se na početnu</a>.</p>';
        return;
    }

    document.title = `${ruza.naziv} (${ruza.kategorijaNaziv}) | ${prodavnica.naziv}`;

    kontejner.innerHTML = `
        <div class="detalji-slika">
            <img src="${ruza.slika}" alt="${ruza.naziv}" onerror="this.src='https://placeholder.com'">
        </div>
        <div class="detalji-info">
            <span class="kategorija-oznaka">${ruza.kategorijaNaziv}</span>
            <h1>${ruza.naziv}</h1>
            <div class="detalji-cena">${ruza.cena} ${ruza.valuta} <small style="font-size:0.9rem; color:#666; font-weight:normal;">/ komad</small></div>
            
            <div class="opcije-kutija">
                <div class="opcije-red">
                    <label for="tip-pakovanja"><strong>Pakovanje:</strong></label>
                    <select id="tip-pakovanja" style="padding: 0.5rem; border-radius: 6px; border: 1px solid #ccc; flex-grow:1;">
                        <option value="Goli koren (jesen/proleće)">Sadnica golog korena (standard)</option>
                        <option value="Saksija (kontejnerska)">Kontejnerska sadnica u saksiji</option>
                    </select>
                </div>

                <div class="opcije-red">
                    <label><strong>Količina:</strong></label>
                    <div class="kolicina-kontrola">
                        <button type="button" onclick="promeniInputKolicinu(-1)">-</button>
                        <input type="number" id="odabrana-kolicina" value="1" min="1" max="500">
                        <button type="button" onclick="promeniInputKolicinu(1)">+</button>
                    </div>
                </div>

                <button class="veliko-dodaj-btn" onclick="dodajSaStraniceProizvoda(${ruza.id})">
                    🛒 Dodaj u korpu
                </button>
            </div>

            <div class="specifikacije">
                <p><strong>Šifra artikla:</strong> #RV-${ruza.id}</p>
                <p><strong>Kategorija:</strong> ${ruza.kategorijaNaziv}</p>
                <p><strong>Dostupnost:</strong> Na stanju (slanje kurirskom službom)</p>
                <p><strong>Brza porudžbina telefonom:</strong> <a href="tel:${prodavnica.telefon}" style="color:#b52b45; font-weight:bold;">${prodavnica.telefon}</a></p>
                <p style="margin-top:0.8rem;"><a href="${ruza.originalLink}" target="_blank" style="color: #666; font-size: 0.85rem;">Pogledaj originalni opis na rasadnikvojinovic.com ↗</a></p>
            </div>
        </div>
    `;

    // Prikaz 4 slične ruže iz iste kategorije
    const slicne = sviProizvodi
        .filter(p => p.kategorija === ruza.kategorija && p.id !== ruza.id)
        .slice(0, 4);
    prikaziProizvode(slicne, 'slicne-ruze');
}

function promeniInputKolicinu(promena) {
    const input = document.getElementById('odabrana-kolicina');
    if (!input) return;
    let nova = parseInt(input.value) + promena;
    if (nova < 1) nova = 1;
    input.value = nova;
}

function dodajSaStraniceProizvoda(id) {
    const kolicina = parseInt(document.getElementById('odabrana-kolicina').value) || 1;
    const pakovanje = document.getElementById('tip-pakovanja').value;
    dodajUKorpu(id, kolicina, pakovanje);
    prikaziKorpu();
}

// Logika za korpu (sa čuvanjem u localStorage)
function sacuvajKorpu() {
    localStorage.setItem('rasadnik_korpa', JSON.stringify(korpa));
}

function dodajUKorpu(id, kolicina = 1, pakovanje = 'Goli koren (jesen/proleće)') {
    const proizvod = sviProizvodi.find(p => p.id === id);
    if (!proizvod) return;

    const postojeci = korpa.find(item => item.id === id && item.pakovanje === pakovanje);
    if (postojeci) {
        postojeci.kolicina += kolicina;
    } else {
        korpa.push({ ...proizvod, kolicina, pakovanje });
    }
    sacuvajKorpu();
    osveziKorpuUI();
}

function promeniKolicinu(index, promena) {
    if (!korpa[index]) return;
    korpa[index].kolicina += promena;
    if (korpa[index].kolicina <= 0) {
        korpa.splice(index, 1);
    }
    sacuvajKorpu();
    osveziKorpuUI();
}

function osveziKorpuUI() {
    const ukupnoKomada = korpa.reduce((zbir, item) => zbir + item.kolicina, 0);
    const brojEl = document.getElementById('broj-u-korpi');
    if (brojEl) brojEl.textContent = ukupnoKomada;

    const listaEl = document.getElementById('stavke-korpe');
    const ukupnaCenaEl = document.getElementById('ukupna-cena');
    if (!listaEl || !ukupnaCenaEl) return;

    if (korpa.length === 0) {
listaEl.innerHTML = 'Vaša korpa je prazna.';
ukupnaCenaEl.textContent = '0';
return;
}
let ukupnoNovca = 0;
listaEl.innerHTML = korpa.map((item, index) => {
const stavkaUkupno = item.cena * item.kolicina;
ukupnoNovca += stavkaUkupno;
return `
`;
}).join('');
ukupnaCenaEl.textContent = ukupnoNovca;
}
function prikaziKorpu() {
osveziKorpuUI();
document.getElementById('korpa-modal').classList.remove('skriveno');
}
function zatvoriKorpu() {
document.getElementById('korpa-modal').classList.add('skriveno');
}
function zavrsiKupovinu() {
if (korpa.length === 0) {
alert('Korpa je prazna!');
return;
}
const ukupno = document.getElementById('ukupna-cena').textContent;
alert(Hvala na porudžbini! Ukupan iznos za plaćanje: ${ukupno} RSD.\n(Test porudžbina));
korpa = [];
sacuvajKorpu();
osveziKorpuUI();
zatvoriKorpu();
}