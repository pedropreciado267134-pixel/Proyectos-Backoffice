(() => {
  "use strict";
  const ESPACIO_SVG = "http://www.w3.org/2000/svg";
  const COLORES = {
    k: "#1b1b2b", h: "#5a3a22", s: "#f2b98b", e: "#1b1b2b", b: "#3a6ea5", w: "#f6f1dc",
    p: "#2c3e6b", g: "#4fbf6b", G: "#2f8f4e", t: "#7a4a2a", r: "#d9473a", R: "#ff8a7a",
    y: "#ffcf4a", Y: "#fff0a0", L: "#8a8fa3", a: "#d9473a", d: "#d9a441", c: "#cfe3ff", u: "#3a6ea5"
  };
  const DIBUJOS = {
    hero: [
      ".....kkkkkk.....", "....khhhhhhk....", "...khhhhhhhhk...", "...khhhhhhhhk...",
      "...khsssssshk...", "...ksessssesk...", "...kssssssssk...", "....kssssssk....",
      ".....kkkkkk.....", "...kbbbbbbbbk...", "..kbbbwbbwbbbk..", "..kbbbbbbbbbbk..",
      "..ksbbbbbbbbsk..", "...kppppppppk...", "...kppkkkkppk...", "...kggk..kggk..."
    ],
    cartridge: [
      "................", "..kkkkkkkkkkkk..", "..kLLLLLLLLLLk..", "..kLkkkkkkkkLk..",
      "..kLkaaaaaakLk..", "..kLkaaaaaakLk..", "..kLkaaaaaakLk..", "..kLkkkkkkkkLk..",
      "..kLLLLLLLLLLk..", "..kLLLLLLLLLLk..", "..kLLLLLLLLLLk..", "..kLLkkkkkkLLk..",
      "..kkkkkkkkkkkk..", "....kdkdkdkdk...", "....kdkdkdkdk...", "................"
    ],
    floppy: [
      "................", "..kkkkkkkkkkkk..", "..kuwwwwwwwuuk..", "..kuwkkkkkwuuk..",
      "..kuwwwwwwwuuk..", "..kuuuuuuuuuuk..", "..kuuuuuuuuuuk..", "..kuuuuuuuuuuk..",
      "..kukkkkkkkkuk..", "..kukwwwwwwkuk..", "..kukwwwwwwkuk..", "..kukwwrrwwkuk..",
      "..kukwwwwwwkuk..", "..kukwwwwwwkuk..", "..kkkkkkkkkkkk..", "................"
    ],
    cloud: [
      ".....wwww.......", "...wwwwwwww.....", "..wwwwwwwwwww...", ".wwwwwwwwwwwwww.",
      "wwwwwwwwwwwwwwww", "cccccccccccccccc", ".cccccccccccccc.", "................"
    ],
    tree: [
      ".....kkkkkk.....", "...kkgggggGkk...", "..kgggggggggGk..", ".kgggGgggggggGk.",
      ".kgggggggGggggk.", ".kgggGggggggggk.", "..kgggggggGgggk.",
      "..kkggggggggkk..", "....kkkggkkk....", "......kttk......", "......kttk......",
      "......kttk......", ".....kttttk.....", ".....kkkkkk....."
    ],
    heart: [".rr..rr.", "rRrrrrrr", "rrrrrrrr", "rrrrrrrr", ".rrrrrr.", "..rrrr..", "...rr...", "........"],
    coin: ["..kkkk..", ".kyyyyk.", "kyyYyyyk", "kyyYyyyk", "kyyYyyyk", "kyyyyyyk", ".kyyyyk.", "..kkkk.."]
  };

  function crearTrazados(nombre, paleta) {
    const filas = DIBUJOS[nombre], trazadosPorColor = {};
    filas.forEach((fila, coordenadaY) => {
      let coordenadaX = 0;
      while (coordenadaX < fila.length) {
        const caracter = fila[coordenadaX];
        if (caracter === ".") { coordenadaX++; continue; }
        let ancho = 1;
        while (fila[coordenadaX + ancho] === caracter) ancho++;
        (trazadosPorColor[caracter] = trazadosPorColor[caracter] || []).push(`M${coordenadaX} ${coordenadaY}h${ancho}v1h-${ancho}z`);
        coordenadaX += ancho;
      }
    });
    return Object.entries(trazadosPorColor).map(([caracter, trazados]) => ({
      color: (paleta && paleta[caracter]) || COLORES[caracter] || "#f0f",
      trazado: trazados.join("")
    }));
  }

  function crearGrupo(nombre, posicionX, posicionY, paleta, clase) {
    const grupo = document.createElementNS(ESPACIO_SVG, "g");
    grupo.setAttribute("transform", `translate(${posicionX} ${posicionY})`);
    if (clase) grupo.setAttribute("class", clase);
    crearTrazados(nombre, paleta).forEach(({ color, trazado }) => {
      const trazo = document.createElementNS(ESPACIO_SVG, "path");
      trazo.setAttribute("fill", color);
      trazo.setAttribute("d", trazado);
      grupo.append(trazo);
    });
    return grupo;
  }

  function crearSprite(nombre, paleta) {
    const filas = DIBUJOS[nombre];
    const dibujo = document.createElementNS(ESPACIO_SVG, "svg");
    dibujo.setAttribute("viewBox", `0 0 ${filas[0].length} ${filas.length}`);
    dibujo.setAttribute("shape-rendering", "crispEdges");
    dibujo.setAttribute("aria-hidden", "true");
    dibujo.setAttribute("class", "sprite");
    crearTrazados(nombre, paleta).forEach(({ color, trazado }) => {
      const trazo = document.createElementNS(ESPACIO_SVG, "path");
      trazo.setAttribute("fill", color);
      trazo.setAttribute("d", trazado);
      dibujo.append(trazo);
    });
    return dibujo;
  }

  function crearRectangulo(dibujo, posicionX, posicionY, ancho, alto, color) {
    const rectangulo = document.createElementNS(ESPACIO_SVG, "rect");
    rectangulo.setAttribute("x", posicionX); rectangulo.setAttribute("y", posicionY);
    rectangulo.setAttribute("width", ancho); rectangulo.setAttribute("height", alto);
    rectangulo.setAttribute("fill", color);
    dibujo.append(rectangulo);
  }

  function crearEscena(contenedor) {
    const ANCHO = 192, ALTO = 96;
    const dibujo = document.createElementNS(ESPACIO_SVG, "svg");
    dibujo.setAttribute("viewBox", `0 0 ${ANCHO} ${ALTO}`);
    dibujo.setAttribute("preserveAspectRatio", "xMidYMax slice");
    dibujo.setAttribute("shape-rendering", "crispEdges");
    dibujo.setAttribute("aria-hidden", "true");

    crearRectangulo(dibujo, 0, 0, ANCHO, ALTO, "#19152f");
    crearRectangulo(dibujo, 0, 0, ANCHO, 3, "#0c1226");
    crearRectangulo(dibujo, 0, 9, ANCHO, 2, "#302756");
    crearRectangulo(dibujo, 0, 11, ANCHO, 1, "#5b4b82");

    crearRectangulo(dibujo, 8, 14, 38, 30, "#251f48");
    crearRectangulo(dibujo, 11, 17, 32, 24, "#11162b");
    crearRectangulo(dibujo, 14, 20, 26, 18, "#304e79");
    crearRectangulo(dibujo, 17, 23, 20, 12, "#d9473a");
    crearRectangulo(dibujo, 20, 26, 14, 6, "#ffcf4a");
    crearRectangulo(dibujo, 23, 28, 8, 2, "#f4ecd0");

    crearRectangulo(dibujo, 51, 14, 43, 30, "#1f1a3a");
    crearRectangulo(dibujo, 54, 17, 37, 24, "#14102d");
    for (let coordenadaY = 20; coordenadaY < 38; coordenadaY += 4) {
      crearRectangulo(dibujo, 57, coordenadaY, 31, 1, "#3f3568");
      crearRectangulo(dibujo, 62, coordenadaY + 1, 21, 1, "#b8579e");
    }

    crearRectangulo(dibujo, 99, 14, 39, 30, "#251f48");
    crearRectangulo(dibujo, 102, 17, 33, 24, "#10162d");
    crearRectangulo(dibujo, 105, 20, 27, 18, "#3a6ea5");
    crearRectangulo(dibujo, 108, 23, 21, 12, "#4fbf6b");
    crearRectangulo(dibujo, 112, 26, 13, 6, "#ffcf4a");

    crearRectangulo(dibujo, 145, 14, 39, 30, "#251f48");
    crearRectangulo(dibujo, 148, 17, 33, 24, "#11162b");
    crearRectangulo(dibujo, 151, 20, 27, 18, "#6f4e91");
    crearRectangulo(dibujo, 155, 24, 19, 10, "#d9473a");
    crearRectangulo(dibujo, 158, 27, 13, 4, "#ffcf4a");

    crearRectangulo(dibujo, 0, 44, ANCHO, 52, "#1b1b2b");
    crearRectangulo(dibujo, 0, 44, ANCHO, 3, "#7a4a2a");
    crearRectangulo(dibujo, 0, 47, ANCHO, 49, "#4a3048");
    for (let coordenadaX = 0; coordenadaX < ANCHO; coordenadaX += 12) {
      crearRectangulo(dibujo, coordenadaX, 47, 1, 49, "#34283e");
      crearRectangulo(dibujo, coordenadaX + 6, 47, 1, 49, "#5a3a50");
    }

    crearRectangulo(dibujo, 3, 48, 40, 24, "#3a2a24");
    crearRectangulo(dibujo, 7, 51, 32, 17, "#7a4a2a");
    crearRectangulo(dibujo, 10, 54, 26, 11, "#d9473a");
    crearRectangulo(dibujo, 13, 57, 20, 5, "#b8579e");
    crearRectangulo(dibujo, 16, 58, 14, 3, "#ffcf4a");

    crearRectangulo(dibujo, 49, 58, 94, 5, "#0c1226");
    crearRectangulo(dibujo, 53, 63, 86, 18, "#5a3a22");
    crearRectangulo(dibujo, 57, 66, 78, 12, "#d9a441");
    crearRectangulo(dibujo, 61, 69, 70, 6, "#1b1b2b");
    for (let coordenadaX = 64; coordenadaX < 128; coordenadaX += 5) crearRectangulo(dibujo, coordenadaX, 70, 3, 4, "#ffcf4a");
    crearRectangulo(dibujo, 67, 62, 14, 2, "#b8579e");
    crearRectangulo(dibujo, 84, 62, 14, 2, "#4fbf6b");
    crearRectangulo(dibujo, 101, 62, 14, 2, "#3a6ea5");

    crearRectangulo(dibujo, 153, 49, 19, 27, "#0c1226");
    crearRectangulo(dibujo, 156, 52, 13, 18, "#3a6ea5");
    crearRectangulo(dibujo, 159, 55, 7, 12, "#1d2f7a");
    crearRectangulo(dibujo, 160, 57, 5, 7, "#ffcf4a");
    crearRectangulo(dibujo, 161, 76, 3, 12, "#1b1b2b");
    crearRectangulo(dibujo, 157, 86, 11, 3, "#1b1b2b");

    crearRectangulo(dibujo, 140, 55, 2, 31, "#1b1b2b");
    crearRectangulo(dibujo, 136, 52, 10, 3, "#1b1b2b");
    crearRectangulo(dibujo, 139, 50, 4, 5, "#cfe3ff");
    crearRectangulo(dibujo, 137, 55, 8, 2, "#8a8fa3");

    crearRectangulo(dibujo, 44, 73, 5, 17, "#1b1b2b");
    crearRectangulo(dibujo, 42, 70, 9, 5, "#d9473a");
    crearRectangulo(dibujo, 40, 68, 13, 4, "#ffcf4a");
    crearRectangulo(dibujo, 43, 64, 7, 6, "#5a3a22");

    const personaje = crearGrupo("hero", 104, 67, null, "bob");
    personaje.setAttribute("transform", "translate(104 67) scale(1.8)");
    dibujo.append(personaje);
    contenedor.append(dibujo);
  }

  function activarSprites(raiz = document) {
    raiz.querySelectorAll("[data-sprite]").forEach((elemento) => {
      if (elemento.firstElementChild) return;
      elemento.append(crearSprite(elemento.dataset.sprite));
    });
  }

  window.Pixel = { sprite: crearSprite, scene: crearEscena, hydrate: activarSprites };
})();
