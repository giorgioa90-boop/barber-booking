const API_URL = "https://script.google.com/macros/s/AKfycbyquVPKFOoSWq9YQkR5-nBEAPdlkPSqROk04rV7ryXyHt88HJXGTJyXIDyo5ZFcLwbY/exec";

/**
 * Helper comune per chiamare Netlify Functions
 * Gestisce automaticamente:
 * - JSON valido
 * - HTML di errore
 * - response vuote
 */
async function callFunction(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const text = await response.text();

  // 🔹 tentativo parsing JSON
  try {
    return JSON.parse(text);
  } catch (err) {
    return {
      success: false,
      error: "Risposta non valida dal server",
      debug: true,
      rawResponse: text
    };
  }
}

export async function getServices() {
  const response = await fetch(API_URL + "?action=services");
  const data = await response.json();
  return data;
}

export async function getAvailability(serviceId, date) {
  const url =
    API_URL +
    "?action=availability" +
    "&service=" + serviceId +
    "&date=" + date;

  const response = await fetch(url);
  const data = await response.json();
  return data;
}

export async function hasAvailability(serviceId, date) {
  const url =
    API_URL +
    "?action=hasAvailability" +
    "&service=" + serviceId +
    "&date=" + date;

  const response = await fetch(url);
  return await response.json();
}

export async function getCalendarOverview(serviceId) {
  const url =
    API_URL +
    "?action=calendarOverview" +
    "&service=" + serviceId +
    "&days=30";

  const res = await fetch(url);
  return await res.json();
}
export async function bookAppointment(
  serviceId,
  date,
  start,
  name,
  phone,
  email
) {
  const response = await fetch("/.netlify/functions/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "book",
      service: serviceId,
      date,
      start,
      name,
      phone,
      email
    })
  });

  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      error: "Risposta non valida dal server",
      rawResponse: text
    };
  }
}
