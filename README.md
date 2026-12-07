# PC Shop: showroom 3D de componente

Magazin de componente PC construit ca o galerie monocromă noaptea: fiecare piesă e un model 3D care se rotește pe un platan, în nișa ei luminată cald de sus. Când alegi una, camera intră în nișă, produsul vine în față, se întoarce cu fața spre tine și îl poți roti trăgând cu mouse-ul sau cu degetul.

- **React 19 + Vite**, rute cu React Router (`/`, `/produs/:id`, `/pachete`, `/pachet/:id`, `/comanda`, `/credite`).
- **React Three Fiber + drei + postprocessing**: o singură scenă 3D rămâne montată între pagini, iar ruta decide unde merge camera.
- **68 de piese de la 21 de mărci**. Piesele din aceeași serie folosesc modelul seriei, cu inscripția lor (RTX 4090 pe muchia unui Strix, 2TB pe eticheta unui SN850X, Z790 pe chipsetul unui Tomahawk). Modelele, procedurale, în `src/three/parts/`, construit în milimetri după dimensiunile reale:
  - plăci video Palit GameRock, ASUS ROG Strix, MSI Gaming X Trio, Sapphire NITRO+ și Gigabyte Aero, fiecare cu forma, numărul de ventilatoare, backplate-ul și luminile modelului real;
  - procesoare Ryzen 9000/7000 (AM5), Core 14th gen (LGA1700) și Threadripper 7970X, cu gravura laser și pad-urile aurii;
  - plăci de bază ROG Strix Z690-A, MAG B650 Tomahawk și X670E AORUS Master; memorii Vengeance RGB, Trident Z5 RGB și Fury Beast; SSD-uri 980 PRO, SN850X și T700;
  - răcire Noctua NH-U14S, DeepCool AK620 și ARCTIC Liquid Freezer III 360; surse be quiet!, Corsair și Seasonic; carcase Lian Li O11, Fractal North (lemn de nuc) și NZXT H9 Flow.
  - Materialele sunt PBR, iar texturile (PCB, etichete, gravuri) se desenează pe canvas. Nu se descarcă niciun model; reflexiile vin dintr-un studio de lumini `Lightformer`.
- **Performanță**: pe perete stau 8 piese deodată (câte una din fiecare categorie); restul vin cu „Arată încă 8”, căutare sau filtre. Camera de pachete se montează doar când intri în ea, iar miniaturile 3D se randează doar când apar pe ecran.
- **Bara cu mărci** din stânga filtrează peretele după firmă.
- **Căutare** în bara de sus (`/` sau Ctrl+K): filtrează peretele pe loc, fără diacritice, și arată primele rezultate cu miniatura 3D, marca și prețul.
- **Filtre**: categorie, marcă, ordine (preț, stoc), favorite. Nișele alunecă la noile locuri; peretele se derulează cu rotița sau cu degetul.
- **Pagina produsului** spune mare ce piesă e și de la cine, are stocul real, favorite și piesele compatibile (socket, tip de memorie).
- **Miniaturi 3D**: o a doua scenă, în afara ecranului, fotografiază fiecare model o singură dată pentru căutare, coș și liste.
- **Pachete** de piese compatibile, cu 5% reducere, expuse în a doua cameră; o piesă din listă iese în față la hover. Intră în coș ca o singură linie.
- **Framer Motion** pentru panouri, prețuri animate, coș și notificări; **Zustand** pentru coș și favorite, salvate în localStorage.
- Se poate folosi din tastatură: săgeți pe perete, Enter deschide, Esc înapoi. Cu `prefers-reduced-motion`, rotirile se opresc.

## Pornire

```bash
npm install
npm run dev     # http://localhost:5180
npm run build
```

## Structura scenei

| Fișier | Rol |
| --- | --- |
| `src/three/Experience.jsx` | Canvas, studio de lumini, cameră, rotirea prin tragere |
| `src/three/Wall.jsx`, `Bundles.jsx` | peretele cu nișe și camera de pachete |
| `src/three/Niche.jsx` | nișa, platanul și `Spinner` (rotire, hover, detaliu) |
| `src/three/parts/kit.js` | materiale, texturi canvas, geometrii comune |
| `src/three/parts/*.jsx` | câte un model pe tip de componentă; `index.jsx` leagă produsele de modele |

## Fotografiile

Miniaturile din coș și din comandă sunt fotografii din Wikimedia Commons (licențe CC BY / CC BY-SA; autorii pe pagina `/credite` și în `src/data/credits.json`). `scripts/photos.mjs` le aduce pe fundal alb și scrie proporțiile în `src/data/photos.json`.

Versiunea veche (HTML/CSS/JS) e păstrată în `legacy/`.

## Design

Monocrom: negru, griuri și puțin alb. Nișe de grafit cu lumină albă de sus, interfața în sticlă fumurie neutră, albul rezervat pentru ce se apasă și ce e ales. Geist pentru tot textul, fără etichete sub 12 px; etichetele de pe rafturi sunt desenate la rezoluție mare și se micșorează ca să încapă, nu se strivesc. Regulile sunt rezumate la începutul `src/styles.css`. Textele au trecut prin [unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, CC BY 4.0).
