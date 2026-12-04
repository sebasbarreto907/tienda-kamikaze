// api.js · Muestra la documentación de la API Tienda Tech y prueba cada endpoint en DummyJSON
import { API_BASE, API_PRUEBA, endpoints } from "./endpoints.js";
import { crearElemento } from "./dom.js";

const lista = document.querySelector("#endpoints");
const filtros = document.querySelector("#filtros");
const resumen = document.querySelector("#resumen");

let recursoActivo = "todos";

// 1. Cabecera: URL base y resumen recurso × operaciones
document.querySelector("#apiBase").textContent = API_BASE;
document.querySelector("#apiPrueba").textContent = API_PRUEBA;

export function contarPorRecurso(lista) {
  const conteo = {};
  for (const e of lista) conteo[e.recurso] = (conteo[e.recurso] || 0) + 1;
  return conteo;
}

function pintarFiltros() {
  const conteo = contarPorRecurso(endpoints);
  const opciones = [["todos", endpoints.length], ...Object.entries(conteo)];
  filtros.replaceChildren(
    ...opciones.map(([recurso, n]) => {
      const boton = crearElemento("button", {
        clase: `filtro${recurso === recursoActivo ? " activo" : ""}`,
        texto: `${recurso} (${n})`,
      });
      boton.dataset.recurso = recurso;
      return boton;
    })
  );
}

// 2. Una tarjeta por endpoint
function tarjeta(e) {
  const art = crearElemento("article", { clase: "endpoint" });

  const cabecera = crearElemento("div", { clase: "linea" });
  cabecera.append(
    crearElemento("span", { clase: `metodo ${e.metodo.toLowerCase()}`, texto: e.metodo }),
    crearElemento("code", { clase: "ruta", texto: e.ruta }),
    crearElemento("span", { clase: "operacion", texto: e.operacion })
  );
  art.append(cabecera, crearElemento("p", { clase: "caso", texto: `Caso: ${e.caso}` }));

  if (e.parametros.length > 0) {
    const ul = crearElemento("ul", { clase: "parametros" });
    for (const p of e.parametros) {
      const li = crearElemento("li");
      li.append(crearElemento("code", { texto: p.nombre }), ` (${p.en}): ${p.descripcion}`);
      ul.append(li);
    }
    art.append(crearElemento("h4", { texto: "Parámetros" }), ul);
  }

  if (e.cuerpo) {
    art.append(crearElemento("h4", { texto: "Cuerpo de ejemplo (JSON)" }), crearElemento("pre", { clase: "json", texto: JSON.stringify(e.cuerpo, null, 2) }));
  }

  const respuestas = crearElemento("ul", { clase: "respuestas" });
  for (const r of e.respuestas) {
    const li = crearElemento("li");
    li.append(crearElemento("span", { clase: `codigo c${String(r.codigo)[0]}xx`, texto: String(r.codigo) }), ` ${r.texto}`);
    respuestas.append(li);
  }
  art.append(crearElemento("h4", { texto: "Respuestas" }), respuestas);

  const prueba = crearElemento("div", { clase: "prueba" });
  const salida = crearElemento("pre", { clase: "resultado", texto: "" });
  const boton = crearElemento("button", { clase: "probar", texto: "▶ Probar en DummyJSON" });
  // El botón recibe directamente su endpoint, sin depender de un índice
  boton.addEventListener("click", () => probar(e, salida));
  prueba.append(
    crearElemento("p", { clase: "equivale", texto: `Equivale en DummyJSON a: ${e.prueba.metodo} ${e.prueba.ruta}` }),
    boton,
    salida
  );
  art.append(prueba);
  return art;
}

function pintarEndpoints() {
  const visibles = endpoints.filter((e) => recursoActivo === "todos" || e.recurso === recursoActivo);
  lista.replaceChildren(...visibles.map((e) => tarjeta(e)));
  resumen.textContent = `${visibles.length} endpoints · URL completa = URL base + ruta`;
}

// 3. Probar el endpoint equivalente en DummyJSON
async function probar(endpoint, salida) {
  const { prueba } = endpoint;
  const opciones = { method: prueba.metodo, headers: { Accept: "application/json" } };
  if (prueba.cuerpo) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(prueba.cuerpo);
  }
  salida.textContent = "Enviando…";
  try {
    const respuesta = await fetch(API_PRUEBA + prueba.ruta, opciones);
    const datos = await respuesta.json();
    salida.textContent = `HTTP ${respuesta.status}\n\n${JSON.stringify(datos, null, 2).slice(0, 500)}`;
    salida.className = `resultado ${respuesta.ok ? "bien" : "mal"}`;
  } catch (error) {
    salida.textContent = `Sin respuesta: ¿hay internet? ¿abriste con Live Server?\n${error}`;
    salida.className = "resultado mal";
  }
}

// 4. Eventos de los filtros (delegación)
filtros.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".filtro");
  if (!boton) return;
  recursoActivo = boton.dataset.recurso;
  pintarFiltros();
  pintarEndpoints();
});

pintarFiltros();
pintarEndpoints();