function pintarSala() {
  const mapa = document.querySelector("#mapa-sala");
  for (const t of mapa.querySelectorAll(".taula")) t.remove();

  for (const t of taules) {
    const div = crearTaula("div", t, 0);
    div.classList.add(ocupatPerHA ? "ocupada" : "lliure");
    mapa.appendChild(div);
  }

  const lliures = ocupatPerHA ? 0 : taules.length;
  document.querySelector("#lliures").textContent =
    lliures + " taules lliures de " + taules.length;
}

pintarSala();
