// Estructura de base de datos (IndexedDB con Dexie)
const db = new Dexie("SurveyApp");
db.version(1).stores({
  responses: "++id, name, age, gender, status, hours, satisfaction, createdAt",
});

// Elementos del DOM
const form = document.querySelector("#survey-form");
const list = document.querySelector("#responses");
const hoursInput = document.querySelector("#hours");
const hoursValue = document.querySelector("#hoursValue");

// Verificar que los elementos existen
if (!form || !list || !hoursInput || !hoursValue) {
  console.error("Error: No se encontraron todos los elementos del DOM necesarios");
}

// Mostrar el valor del range en vivo
hoursInput.addEventListener("input", () => {
  hoursValue.textContent = hoursInput.value;
});

// Submit de la encuesta
form.onsubmit = async (e) => {
  e.preventDefault();

  try {
    // Tomar valores del formulario
    const name = document.querySelector("#name").value.trim();
    const age = parseInt(document.querySelector("#age").value, 10);
    const city = document.querySelector("#city").value.trim();
    const gender = document.querySelector("#gender").value || "";
    const status = getRadioValue("status") || "";
    const satisfaction = parseInt(getRadioValue("satisfaction") || "0", 10);
    const hours = parseInt(document.querySelector("#hours").value, 10);
    const comments = document.querySelector("#comments").value.trim();
    const consent = document.querySelector("#consent").checked;

    // Checkboxes de tecnologías (array)
    const tech = Array.from(document.querySelectorAll('input[name="tech"]:checked')).map(
      (c) => c.value
    );

    if (!consent) {
      alert("Debes aceptar el consentimiento para guardar las respuestas.");
      return;
    }

    // Validación básica
    if (!name || !age || isNaN(age)) {
      alert("Por favor completa al menos el nombre y edad.");
      return;
    }

    // Guardar en IndexedDB
    const payload = {
      name,
      age,
      city,
      gender,
      status,
      tech, // array
      hours,
      satisfaction,
      comments,
      createdAt: Date.now(),
    };

    await db.responses.add(payload);
    await renderResponses();
    form.reset();
    // restaurar range value visible
    hoursValue.textContent = document.querySelector("#hours").value;
    
    // Mostrar mensaje de éxito
    alert("¡Respuesta guardada exitosamente!");
  } catch (error) {
    console.error("Error al guardar la respuesta:", error);
    alert("Error al guardar la respuesta. Por favor intenta de nuevo.");
  }
};

// Util: valor de radio seleccionado
function getRadioValue(groupName) {
  const el = document.querySelector(`input[name="${groupName}"]:checked`);
  return el ? el.value : null;
}

// Listar respuestas
async function renderResponses() {
  const all = await db.responses.reverse().toArray();
  list.innerHTML = all
    .map((r) => {
      const created = new Date(r.createdAt).toLocaleString();
      const techText = (r.tech && r.tech.length) ? r.tech.join(", ") : "—";
      return `
        <article class="card">
          <div class="card-head">
            <div>
              <h3>${escapeHTML(r.name || "Sin nombre")}</h3>
              <p class="muted">${escapeHTML(r.city || "—")} · ${r.age || "—"} años</p>
            </div>
            <button class="delete" aria-label="Eliminar respuesta" onclick="deleteResponse(${r.id})">Eliminar</button>
          </div>

          <div class="grid">
            <p><strong>Género:</strong> ${escapeHTML(r.gender || "—")}</p>
            <p><strong>Ocupación:</strong> ${escapeHTML(r.status || "—")}</p>
            <p><strong>Horas/semana:</strong> ${r.hours ?? "—"}</p>
            <p><strong>Satisfacción:</strong> ${r.satisfaction ?? "—"}/5</p>
            <p class="span-2"><strong>Tecnologías:</strong> ${escapeHTML(techText)}</p>
          </div>

          <details>
            <summary>Comentarios</summary>
            <p>${escapeHTML(r.comments || "Sin comentarios")}</p>
          </details>

          <footer class="muted small">Guardado: ${created}</footer>
        </article>
      `;
    })
    .join("");

  if (all.length === 0) {
    list.innerHTML = `<p class="empty">Aún no hay respuestas guardadas.</p>`;
  }
}

// Eliminar una respuesta
async function deleteResponse(id) {
  try {
    if (confirm("¿Estás seguro de que quieres eliminar esta respuesta?")) {
      await db.responses.delete(id);
      await renderResponses();
    }
  } catch (error) {
    console.error("Error al eliminar la respuesta:", error);
    alert("Error al eliminar la respuesta.");
  }
}

// Escapado simple para prevenir inyección en innerHTML
function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Cargar al inicio
window.onload = async () => {
  try {
    await renderResponses();
  } catch (error) {
    console.error("Error al cargar las respuestas:", error);
  }
};
