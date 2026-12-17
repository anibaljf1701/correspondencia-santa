import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { FieldValue, Timestamp } from "@google-cloud/firestore";
import {
  guardarCarta,
  obtenerCartasRecientes,
  obtenerFirestore,
} from "../src/lib/firestore";

const PROJECT_ID = "demo-correspondencia-santa";
const COLECCION = "cartas";

before(() => {
  process.env.GOOGLE_CLOUD_PROJECT = PROJECT_ID;
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "Falta FIRESTORE_EMULATOR_HOST");
});

after(async () => {
  const snapshot = await obtenerFirestore().collection(COLECCION).get();
  const eliminaciones = snapshot.docs.map((documento) => documento.ref.delete());
  await Promise.all(eliminaciones);
});

test("guarda y consulta una carta con timestamps y límite", async () => {
  const carta = await guardarCarta(
    { nombre: "Prueba", ciudad: "Polo Norte", carta: "Carta de integración" },
    "Respuesta de prueba",
    "tradicional"
  );

  assert.match(carta.id, /^[0-9a-f-]{36}$/);
  assert.equal(carta.nombre, "Prueba");
  assert.equal(carta.personalidad, "tradicional");
  assert.ok(!Number.isNaN(Date.parse(carta.creadaEn)));
  assert.ok(!Number.isNaN(Date.parse(carta.expiraEn)));

  const recientes = await obtenerCartasRecientes(1);
  assert.equal(recientes.length, 1);
  assert.equal(recientes[0]?.id, carta.id);
});

test("ignora documentos incompatibles y limita a 50 resultados", async () => {
  const coleccion = obtenerFirestore().collection(COLECCION);
  await coleccion.doc("incompatible").create({
    id: "incompatible",
    nombre: "Sin esquema",
    creadaEn: FieldValue.serverTimestamp(),
    expiraEn: Timestamp.fromDate(new Date(Date.now() + 60_000)),
  });

  const recientes = await obtenerCartasRecientes(100);
  assert.ok(recientes.length <= 50);
  assert.ok(!recientes.some((carta) => carta.id === "incompatible"));
});
