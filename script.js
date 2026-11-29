let sviProizvodi = [];
let korpa = JSON.parse(localStorage.getItem('rasadnik_korpa')) || [];
let trenutnaKategorija = 'sve';

document.addEventListener('DOMContentLoaded', () => {
    osveziKorpuUI();
    ucitajPodatke();
});

async function ucitajPodatke() {
    try {
        const odgovor = await fetch('ruze.json');
        if (!odgovor.ok) {
            throw new Error('Ne mogu da ucitam ruze.json');
        }
        const podaci = await odgovor.json();

                if (podaci.prodavnica) {
            const logoEl = document.querySelector('.logo');
            if (logoEl) {
                logoEl.innerHTML = '';
                const logoImg = document.createElement('img');
                logoImg.src = 'logo-rasadnik-vojinovic.jpg';
                logoImg.alt = podaci.prodavnica.naziv;
                logoImg.style.cssText = 'height: 45px; width: auto; display: block;';
                logoImg.onerror = function() {
                    logoEl.textContent = '🌹 ' + podaci.prodavnica.naziv;
                };
                logoEl.appendChild(logoImg);
            }


            const footerEl = document.querySelector('footer');
            if (footerEl) {
                footerEl.innerHTML = '';
                const p1 = document.createElement('p');
                const strong = document.createElement('strong');
                strong.textContent = podaci.prodavnica.naziv;
                p1.appendChild(strong);
                p1.append(' • ' + podaci.prodavnica.adresa);

                const p2 = document.createElement('p');
                p2.textContent = '📞 ' + podaci.prodavnica.telefon + ' | ✉️ ' + podaci.prodavnica.email;

                footerEl.appendChild(p1);
                footerEl.appendChild(p2);
            }
        }

        sviProizvodi = podaci.proizvodi;

        if (document.getElementById('lista-ruza')) {
            document.title = podaci.prodavnica.naziv + ' | Online Shop';
            generisiFiltere(podaci.kategorije);
            prikaziProizvode(sviProizvodi, 'lista-ruza');
        } else if (document.getElementById('detalji-proizvoda')) {
            ucitajStranicuProizvoda(podaci.prodavnica);
        }

    } catch (greska) {
        console.error(greska);
        const kontejner = document.getElementById('lista-ruza') || document.getElementById('detalji-proizvoda');
        if (kontejner) {
            kontejner.textContent = 'Greska pri ucitavanju podataka: ' + greska.message;
        }
    }
}

function generisiFiltere(kategorije) {
    const filterKontejner = document.getElementById('kategorije-filter');
    if (!filterKontejner) return;
    filterKontejner.innerHTML = '';

    const pretragaWrap = document.createElement('div');
    pretragaWrap.style.cssText = 'width: 100%; max-width: 400px; margin: 0 auto 1rem auto;';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'pretraga-input';
    input.placeholder = '🔍 Pretraži sortu (npr. Andjela, Don Juan...)';
    input.style.cssText = 'width: 100%; padding: 0.7rem 1rem; border-radius: 25px; border: 1px solid #ccc; font-size: 0.95rem; outline: none;';
    input.addEventListener('input', filtrirajIPrikazi);

    pretragaWrap.appendChild(input);
    filterKontejner.appendChild(pretragaWrap);

    const dugmiciWrap = document.createElement('div');
    dugmiciWrap.style.cssText = 'display:flex; flex-wrap:wrap; justify-content:center; gap:0.6rem; width:100%;';

    const sveDugme = document.createElement('button');
    sveDugme.className = 'filter-btn aktivno';
    sveDugme.setAttribute('data-kategorija', 'sve');
    sveDugme.textContent = 'Sve ruže (' + sviProizvodi.length + ')';
    dugmiciWrap.appendChild(sveDugme);

    kategorije.forEach(kat => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.setAttribute('data-kategorija', kat.id);
        btn.textContent = kat.naziv;
        dugmiciWrap.appendChild(btn);
    });

    filterKontejner.appendChild(dugmiciWrap);

    const sviDugmici = dugmiciWrap.querySelectorAll('.filter-btn');
    sviDugmici.forEach(dugme => {
        dugme.addEventListener('click', () => {
            sviDugmici.forEach(d => d.classList.remove('aktivno'));
            dugme.classList.add('aktivno');
            trenutnaKategorija = dugme.getAttribute('data-kategorija');
            filtrirajIPrikazi();
        });
    });
}

function filtrirajIPrikazi() {
    const input = document.getElementById('pretraga-input');
    const pojam = input ? input.value.toLowerCase().trim() : '';

    const filtrirani = sviProizvodi.filter(proizvod => {
        const poklapaKategoriju = (trenutnaKategorija === 'sve') || (proizvod.kategorija === trenutnaKategorija);
        const poklapaPretragu = proizvod.naziv.toLowerCase().includes(pojam);
        return poklapaKategoriju && poklapaPretragu;
    });

    prikaziProizvode(filtrirani, 'lista-ruza');
}

function prikaziProizvode(lista, kontejnerId) {
    const kontejner = document.getElementById(kontejnerId);
    if (!kontejner) return;
    kontejner.innerHTML = '';

    if (lista.length === 0) {
        const prazno = document.createElement('p');
        prazno.style.cssText = 'text-align:center; grid-column: 1/-1; color:#666;';
        prazno.textContent = 'Nema pronađenih ruža.';
        kontejner.appendChild(prazno);
        return;
    }

    lista.forEach(ruza => {
        const kartica = document.createElement('div');
        kartica.className = 'kartica';

        const linkSlika = document.createElement('a');
        linkSlika.href = 'proizvod.html?id=' + ruza.id;
        linkSlika.style.cssText = 'text-decoration: none; color: inherit;';

        const img = document.createElement('img');
        img.src = ruza.slika;
        img.alt = ruza.naziv;
        img.loading = 'lazy';
        img.onerror = function() {
            this.src = 'https://placeholder.com';
        };
        linkSlika.appendChild(img);
        kartica.appendChild(linkSlika);

        const info = document.createElement('div');
        info.className = 'kartica-info';

        const katOznaka = document.createElement('span');
        katOznaka.className = 'kategorija-oznaka';
        katOznaka.textContent = ruza.kategorijaNaziv;
        info.appendChild(katOznaka);

        const linkNaslov = document.createElement('a');
        linkNaslov.href = 'proizvod.html?id=' + ruza.id;
        linkNaslov.style.cssText = 'text-decoration: none; color: inherit;';
        const h3 = document.createElement('h3');
        h3.textContent = ruza.naziv;
        linkNaslov.appendChild(h3);
        info.appendChild(linkNaslov);

        const podnaslov = document.createElement('p');
        podnaslov.style.cssText = 'font-size: 0.85rem; color: #777;';
        podnaslov.textContent = 'Klikni za detalje i opcije';
        info.appendChild(podnaslov);

        const cenaAkcija = document.createElement('div');
        cenaAkcija.className = 'cena-akcija';

        const cena = document.createElement('span');
        cena.className = 'cena';
        cena.textContent = ruza.cena + ' ' + ruza.valuta;

        const btnDodaj = document.createElement('button');
        btnDodaj.className = 'dodaj-btn';
        btnDodaj.textContent = '+ Dodaj';
        btnDodaj.onclick = () => dodajUKorpu(ruza.id, 1);

        cenaAkcija.appendChild(cena);
        cenaAkcija.appendChild(btnDodaj);
        info.appendChild(cenaAkcija);

        kartica.appendChild(info);
        kontejner.appendChild(kartica);
    });
}

function ucitajStranicuProizvoda(prodavnica) {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const ruza = sviProizvodi.find(p => p.id === id);

    const kontejner = document.getElementById('detalji-proizvoda');
    if (!kontejner) return;
    kontejner.innerHTML = '';

    if (!ruza) {
        const p = document.createElement('p');
        p.textContent = 'Tražena ruža nije pronađena. ';
        const a = document.createElement('a');
        a.href = 'index.html';
        a.textContent = 'Vrati se na početnu';
        p.appendChild(a);
        kontejner.appendChild(p);
        return;
    }

    document.title = ruza.naziv + ' (' + ruza.kategorijaNaziv + ') | ' + prodavnica.naziv;

    const slikaDiv = document.createElement('div');
    slikaDiv.className = 'detalji-slika';
    const img = document.createElement('img');
    img.src = ruza.slika;
    img.alt = ruza.naziv;
    img.onerror = function() {
        this.src = 'https://placeholder.com';
    };
    slikaDiv.appendChild(img);
    kontejner.appendChild(slikaDiv);

    const infoDiv = document.createElement('div');
    infoDiv.className = 'detalji-info';

    const katSpan = document.createElement('span');
    katSpan.className = 'kategorija-oznaka';
    katSpan.textContent = ruza.kategorijaNaziv;
    infoDiv.appendChild(katSpan);

    const h1 = document.createElement('h1');
    h1.textContent = ruza.naziv;
    infoDiv.appendChild(h1);

    const cenaDiv = document.createElement('div');
    cenaDiv.className = 'detalji-cena';
    cenaDiv.textContent = ruza.cena + ' ' + ruza.valuta + ' ';
    const smallCena = document.createElement('small');
    smallCena.style.cssText = 'font-size:0.9rem; color:#666; font-weight:normal;';
    smallCena.textContent = '/ komad';
    cenaDiv.appendChild(smallCena);
    infoDiv.appendChild(cenaDiv);

    const opcijeKutija = document.createElement('div');
    opcijeKutija.className = 'opcije-kutija';

    const red1 = document.createElement('div');
    red1.className = 'opcije-red';
    const lbl1 = document.createElement('label');
    lbl1.innerHTML = 'Pakovanje:';
    lbl1.style.fontWeight = 'bold';

    const select = document.createElement('select');
    select.id = 'tip-pakovanja';
    select.style.cssText = 'padding: 0.5rem; border-radius: 6px; border: 1px solid #ccc; flex-grow:1;';

    const opt1 = document.createElement('option');
    opt1.value = 'Goli koren (jesen/proleće)';
    opt1.textContent = 'Sadnica golog korena (standard)';
    const opt2 = document.createElement('option');
    opt2.value = 'Saksija (kontejnerska)';
    opt2.textContent = 'Kontejnerska sadnica u saksiji';
    select.appendChild(opt1);
    select.appendChild(opt2);

    red1.appendChild(lbl1);
    red1.appendChild(select);
	opcijeKutija.appendChild(red1);
	const red2 = document.createElement('div');
	red2.className = 'opcije-red';
	const lbl2 = document.createElement('label');
	lbl2.textContent = 'Količina:';
	lbl2.style.fontWeight = 'bold';
	const kolKontrola = document.createElement('div');
	kolKontrola.className = 'kolicina-kontrola';
	const btnMinus = document.createElement('button');
	btnMinus.type = 'button';
	btnMinus.textContent = '-';
	btnMinus.onclick = () => promeniInputKolicinu(-1);
	const inputKol = document.createElement('input');
	inputKol.type = 'number';
	inputKol.id = 'odabrana-kolicina';
	inputKol.value = '1';
	inputKol.min = '1';
	inputKol.max = '500';
	const btnPlus = document.createElement('button');
	btnPlus.type = 'button';
	btnPlus.textContent = '+';
	btnPlus.onclick = () => promeniInputKolicinu(1);
	kolKontrola.appendChild(btnMinus);
	kolKontrola.appendChild(inputKol);
	kolKontrola.appendChild(btnPlus);
	red2.appendChild(lbl2);
	red2.appendChild(kolKontrola);
	opcijeKutija.appendChild(red2);
	const velikoBtn = document.createElement('button');
	velikoBtn.className = 'veliko-dodaj-btn';
	velikoBtn.textContent = '🛒 Dodaj u korpu';
	velikoBtn.onclick = () => dodajSaStraniceProizvoda(ruza.id);
	opcijeKutija.appendChild(velikoBtn);
	infoDiv.appendChild(opcijeKutija);
	const specDiv = document.createElement('div');
	specDiv.className = 'specifikacije';
	const stavkeSpec = [
	'Šifra artikla: #RV-' + ruza.id,
	'Kategorija: ' + ruza.kategorijaNaziv,
	'Dostupnost: Na stanju (slanje kurirskom službom)',
	'Telefon za naručivanje: ' + prodavnica.telefon
	];
	stavkeSpec.forEach(tekst => {
	const p = document.createElement('p');
	p.textContent = tekst;
	specDiv.appendChild(p);
	});
	const pLink = document.createElement('p');
	pLink.style.marginTop = '0.8rem';
	const origLink = document.createElement('a');
	origLink.href = ruza.originalLink;
	origLink.target = '_blank';
	origLink.style.cssText = 'color: #666; font-size: 0.85rem;';
	origLink.textContent = 'Pogledaj originalni opis na rasadnikvojinovic.com ↗';
	pLink.appendChild(origLink);
	specDiv.appendChild(pLink);
	infoDiv.appendChild(specDiv);
	kontejner.appendChild(infoDiv);
	const slicne = sviProizvodi
	.filter(p => p.kategorija === ruza.kategorija && p.id !== ruza.id)
	.slice(0, 4);
	prikaziProizvode(slicne, 'slicne-ruze');
	}
	function promeniInputKolicinu(promena) {
	const input = document.getElementById('odabrana-kolicina');
	if (!input) return;
	let nova = parseInt(input.value) + promena;
	if (nova < 1 || isNaN(nova)) nova = 1;
	input.value = nova;
	}
	function dodajSaStraniceProizvoda(id) {
	const input = document.getElementById('odabrana-kolicina');
	const select = document.getElementById('tip-pakovanja');
	const kolicina = input ? (parseInt(input.value) || 1) : 1;
	const pakovanje = select ? select.value : 'Goli koren (jesen/proleće)';
	dodajUKorpu(id, kolicina, pakovanje);
	prikaziKorpu();
	}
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
	listaEl.innerHTML = '';
	if (korpa.length === 0) {
	const li = document.createElement('li');
	li.style.cssText = 'justify-content:center; color:#888;';
	li.textContent = 'Vaša korpa je prazna.';
	listaEl.appendChild(li);
	ukupnaCenaEl.textContent = '0';
	return;
	}
	let ukupnoNovca = 0;
	korpa.forEach((item, index) => {
	const stavkaUkupno = item.cena * item.kolicina;
	ukupnoNovca += stavkaUkupno;
	const li = document.createElement('li');
	li.style.alignItems = 'center';
	const levo = document.createElement('div');
	const naslov = document.createElement('strong');
	naslov.textContent = item.naziv;
	levo.appendChild(naslov);
	levo.appendChild(document.createElement('br'));
	const pak = document.createElement('small');
	pak.style.color = '#666';
	pak.textContent = item.pakovanje;
	levo.appendChild(pak);
	levo.appendChild(document.createElement('br'));
	const cenaKom = document.createElement('small');
	cenaKom.textContent = item.cena + ' RSD x ' + item.kolicina;
	levo.appendChild(cenaKom);
	const desno = document.createElement('div');
	desno.style.cssText = 'display:flex; align-items:center; gap:8px;';
	const btnMinus = document.createElement('button');
	btnMinus.textContent = '-';
	btnMinus.style.cssText = 'padding:2px 8px; cursor:pointer;';
	btnMinus.onclick = () => promeniKolicinu(index, -1);
	const spanKol = document.createElement('span');
	spanKol.textContent = item.kolicina;
	const btnPlus = document.createElement('button');
	btnPlus.textContent = '+';
	btnPlus.style.cssText = 'padding:2px 8px; cursor:pointer;';
	btnPlus.onclick = () => promeniKolicinu(index, 1);
	desno.appendChild(btnMinus);
	desno.appendChild(spanKol);
	desno.appendChild(btnPlus);
	li.appendChild(levo);
	li.appendChild(desno);
	listaEl.appendChild(li);
	});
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
	alert('Hvala na porudžbini! Ukupan iznos za plaćanje: ' + ukupno + ' RSD.\n(Test porudžbina)');
	korpa = [];
	sacuvajKorpu();
	osveziKorpuUI();
	zatvoriKorpu();
	}
	function nastaviKupovinu() {
    zatvoriKorpu();
    if (window.location.pathname.includes('proizvod.html')) {
        window.location.href = 'index.html';
		}
	}
	
	document.addEventListener('DOMContentLoaded', () => {
    pokreniHeroAnimacije();
    pokreniScrollAnimacije();
});

function pokreniHeroAnimacije() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // 1. Generisanje lebdećih ruža i latica u hero sekciji
    const simboli = ['🌹', '🌸', '🌺', '🍃'];
    const brojElemenata = 14;

    for (let i = 0; i < brojElemenata; i++) {
        const el = document.createElement('span');
        el.className = 'lebdeca-ruza';
        el.textContent = simboli[i % simboli.length];

        const levo = Math.random() * 95;
        const velicina = 18 + Math.random() * 22;
        const trajanje = 7 + Math.random() * 8;
        const kasnjenje = -(Math.random() * 10);

        el.style.left = levo + '%';
        el.style.bottom = '-40px';
        el.style.fontSize = velicina + 'px';
        el.style.animationDuration = trajanje + 's';
        el.style.animationDelay = kasnjenje + 's';

        hero.appendChild(el);
    }

    // 2. Blagi parallax efekat na pomeranje miša
    hero.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 15;
        const naslov = hero.querySelector('h1');
        if (naslov) {
            naslov.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
        }
    });

    // 3. Pokretna traka (Marquee) odmah ispod hero sekcije
    const traka = document.createElement('div');
    traka.className = 'marquee-traka';

    const sadrzaj = document.createElement('div');
    sadrzaj.className = 'marquee-sadrzaj';
    const tekst = '🌹 RASADNIK VOJINOVIĆ  •  PREKO 85 SORTI RUŽA  •  ČAJEVKE  •  PENJAČICE  •  STABLAŠICE  •  POLIJANTE  •  POLEGUŠE  •  SLANJE KURIRSKOM SLUŽBOM  •  ';
    sadrzaj.textContent = tekst + tekst;

    traka.appendChild(sadrzaj);
    hero.parentNode.insertBefore(traka, hero.nextSibling);
}

	function pokreniScrollAnimacije() {
		const observer = new IntersectionObserver((entries) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					entry.target.classList.add('vidljiva');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.1 });

		// Pratimo kada se učitaju kartice iz JSON-a
		const proveriKartice = setInterval(() => {
			const kartice = document.querySelectorAll('.kartica:not(.vidljiva)');
			if (kartice.length > 0) {
				kartice.forEach((k, index) => {
					k.style.transitionDelay = (index % 4) * 0.08 + 's';
					observer.observe(k);
				});
			}
		}, 300);

		setTimeout(() => clearInterval(proveriKartice), 10000);
	}
