let sviProizvodi = [];
let korpa = [];
let trenutnaKategorija = 'sve';

// Učitavanje podataka iz ruze.json čim se stranica otvori
document.addEventListener('DOMContentLoaded', () => {
    ucitajPodatke();
});

async function ucitajPodatke() {
    try {
        const odgovor = await fetch('ruze.json');
        if (!odgovor.ok) {
            throw new Error('Ne mogu da učitam ruze.json');
        }
        const podaci = await odgovor.json();

        // Popunjavanje podataka o prodavnici
        if (podaci.prodavnica) {
            document.title = `${podaci.prodavnica.naziv} | Online Shop`;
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

        // Generisanje dugmića za kategorije direktno iz JSON-a + polje za pretragu
        generisiFiltere(podaci.kategorije);

        // Čuvanje i prikaz proizvoda
        sviProizvodi = podaci.proizvodi;
        prikaziProizvode(sviProizvodi);

    } catch (greska) {
        console.error(greska);
        document.getElementById('lista-ruza').innerHTML = `
            <p style="color: red; text-align: center; grid-column: 1/-1;">
                Greška pri učitavanju <strong>ruze.json</strong> fajla. 
                (Napomena: Ako otvaraš sajt direktno dvoklikom na index.html bez servera ili GitHub Pages-a, browser blokira učitavanje JSON-a iz bezbednosnih razloga).
            </p>
        `;
    }
}

function generisiFiltere(kategorije) {
    const filterKontejner = document.getElementById('kategorije-filter');
    if (!filterKontejner) return;

    // Dodajemo i polje za brzu pretragu iznad dugmića
    const pretragaHTML = `
        <div style="width: 100%; max-width: 400px; margin: 0 auto 1rem auto;">
            <input type="text" id="pretraga-input" placeholder="🔍 Pretraži sortu (npr. Andjela, Don Juan...)" 
                   style="width: 100%; padding: 0.7rem 1rem; border-radius: 25px; border: 1px solid #ccc; font-size: 0.95rem; outline: none;">
        </div>
    `;

    let dugmiciHTML = `<button class="filter-btn aktivno" data-kategorija="sve">Sve ruže (${sviProizvodi.length || 85})</button>`;
    
    kategorije.forEach(kat => {
        dugmiciHTML += `<button class="filter-btn" data-kategorija="${kat.id}">${kat.naziv}</button>`;
    });

    filterKontejner.innerHTML = pretragaHTML + `<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.6rem; width:100%;">${dugmiciHTML}</div>`;

    // Klik na kategorije
    const dugmici = filterKontejner.querySelectorAll('.filter-btn');
    dugmici.forEach(dugme => {
        dugme.addEventListener('click', () => {
            dugmici.forEach(d => d.classList.remove('aktivno'));
            dugme.classList.add('aktivno');
            trenutnaKategorija = dugme.getAttribute('data-kategorija');
            filtrirajIPrikazi();
        });
    });

    // Kucanje u pretrazi
    const pretragaInput = document.getElementById('pretraga-input');
    pretragaInput.addEventListener('input', () => {
        filtrirajIPrikazi();
    });
}

function filtrirajIPrikazi() {
    const pojam = document.getElementById('pretraga-input')?.value.toLowerCase().trim() || '';

    const filtrirani = sviProizvodi.filter(proizvod => {
        const poklapaKategoriju = (trenutnaKategorija === 'sve') || (proizvod.kategorija === trenutnaKategorija);
        const poklapaPretragu = proizvod.naziv.toLowerCase().includes(pojam);
        return poklapaKategoriju && poklapaPretragu;
    });

    prikaziProizvode(filtrirani);
}

function prikaziProizvode(lista) {
    const kontejner = document.getElementById('lista-ruza');
    if (lista.length === 0) {
        kontejner.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color:#666;">Nema pronađenih ruža za ovaj kriterijum.</p>';
        return;
    }

    kontejner.innerHTML = lista.map(ruza => `
        <div class="kartica">
            <img src="${ruza.slika}" alt="${ruza.naziv}" loading="lazy" onerror="this.src='https://placeholder.com'">
            <div class="kartica-info">
                <span class="kategorija-oznaka">${ruza.kategorijaNaziv}</span>
                <h3>${ruza.naziv}</h3>
                <p><a href="${ruza.originalLink}" target="_blank" style="color: #888; text-decoration: none; font-size: 0.8rem;">Detaljnije na sajtu ↗</a></p>
                <div class="cena-akcija">
                    <span class="cena">${ruza.cena} ${ruza.valuta}</span>
                    <button class="dodaj-btn" onclick="dodajUKorpu(${ruza.id})">+ Dodaj</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Logika za korpu
function dodajUKorpu(id) {
    const proizvod = sviProizvodi.find(p => p.id === id);
    if (!proizvod) return;

    const postojeci = korpa.find(item => item.id === id);
    if (postojeci) {
        postojeci.kolicina += 1;
    } else {
        korpa.push({ ...proizvod, kolicina: 1 });
    }
    osveziKorpuUI();
}

function promeniKolicinu(id, promena) {
    const stavka = korpa.find(item => item.id === id);
    if (!stavka) return;

    stavka.kolicina += promena;
    if (stavka.kolicina <= 0) {
        korpa = korpa.filter(item => item.id !== id);
    }
    osveziKorpuUI();
}

function osveziKorpuUI() {
    const ukupnoKomada = korpa.reduce((zbir, item) => zbir + item.kolicina, 0);
    document.getElementById('broj-u-korpi').textContent = ukupnoKomada;

    const listaEl = document.getElementById('stavke-korpe');
    const ukupnaCenaEl = document.getElementById('ukupna-cena');

    if (korpa.length === 0) {
        listaEl.innerHTML = '<li style="justify-content:center; color:#888;">Vaša korpa je prazna.</li>';
        ukupnaCenaEl.textContent = '0';
        return;
    }

    let ukupnoNovca = 0;
    listaEl.innerHTML = korpa.map(item => {
        const stavkaUkupno = item.cena * item.kolicina;
        ukupnoNovca += stavkaUkupno;
        return `
            <li style="align-items: center;">
                <div>
                    <strong>${item.naziv}</strong><br>
                    <small>${item.cena} RSD x ${item.kolicina}</small>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <button onclick="promeniKolicinu(${item.id}, -1)" style="padding:2px 8px; cursor:pointer;">-</button>
                    <span>${item.kolicina}</span>
                    <button onclick="promeniKolicinu(${item.id}, 1)" style="padding:2px 8px; cursor:pointer;">+</button>
                </div>
            </li>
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
    alert(`Hvala na porudžbini! Ukupan iznos za plaćanje: ${ukupno} RSD.\n(Ovo je test porudžbina)`);
    korpa = [];
    osveziKorpuUI();
    zatvoriKorpu();
}
