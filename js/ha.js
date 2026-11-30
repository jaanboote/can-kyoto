// Conexión con Home Assistant por WebSocket.
// Si la entidad está en "on", todas las mesas se pintan ocupadas.

if (typeof CONFIG === "undefined") {
  console.warn("HA: no hay js/config.js, la web funciona sin Home Assistant.");
} else {
  conectarHA();
}

function conectarHA() {
  const ws = new WebSocket(CONFIG.HA_URL);
  let tokenMalo = false;

  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);

    if (msg.type === "auth_required") {
      ws.send(JSON.stringify({ type: "auth", access_token: CONFIG.HA_TOKEN }));
    } else if (msg.type === "auth_ok") {
      console.log("HA: auth_ok");
      // Los ids vuelven a empezar en 1 en cada conexión nueva
      ws.send(
        JSON.stringify({
          id: 1,
          type: "subscribe_events",
          event_type: "state_changed",
        }),
      );
      ws.send(JSON.stringify({ id: 2, type: "get_states" }));
    } else if (msg.type === "auth_invalid") {
      tokenMalo = true;
      console.error("HA: token no válido, no reconecto:", msg.message);
      ws.close();
    } else if (msg.type === "result" && msg.id === 2) {
      // Estado inicial
      const entidad = msg.result.find((s) => s.entity_id === CONFIG.ENTITY_ID);
      pintarEstadoHA(entidad ? entidad.state : "unknown", "estado inicial");
    } else if (
      msg.type === "event" &&
      msg.event.data.entity_id === CONFIG.ENTITY_ID
    ) {
      // Cambio de estado
      const nuevo = msg.event.data.new_state;
      pintarEstadoHA(nuevo ? nuevo.state : "unknown", "cambio");
    }
  };

  // Tras un error siempre llega close: reconectamos solo desde aquí
  ws.onclose = () => {
    if (tokenMalo) return;
    console.warn("HA: conexión cerrada, reconecto en 3 s");
    setTimeout(conectarHA, 3000);
  };
}

function pintarEstadoHA(estado, motivo) {
  console.log("HA: " + motivo + ":", CONFIG.ENTITY_ID, "=", estado);
  if (estado === "unavailable" || estado === "unknown") {
    console.warn("HA: estado " + estado + ", dejo las mesas libres");
  }
  ocupatPerHA = estado === "on";

  // Vuelve a pintar el plano de la página donde estemos
  if (typeof pintarSala === "function") pintarSala();
  if (typeof pintarMapa === "function") pintarMapa();
}
