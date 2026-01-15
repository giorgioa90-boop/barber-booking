import { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { it } from "date-fns/locale";
import "./styles.css";

import {
  getServices,
  getAvailability,
  bookAppointment,
  getCalendarOverview
} from "./api";

/* ======================================================
   📅 Utility: formatta data ISO → gg/mm/aaaa
   ====================================================== */
function formatDateIT(isoDate) {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function App() {
  /* ======================================================
     🔹 STATE PRINCIPALI (flusso prenotazione)
     ====================================================== */
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  /* ======================================================
     📅 CALENDARIO (precaricato)
     ====================================================== */
  const [calendarData, setCalendarData] = useState({});
  const [nextAvailable, setNextAvailable] = useState(null);

  /* ======================================================
     👤 DATI CLIENTE
     ====================================================== */
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  /* ======================================================
     ❌ ERRORI FRONTEND
     ====================================================== */
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [privacyError, setPrivacyError] = useState("");
  const [bookingError, setBookingError] = useState("");

  /* ======================================================
     🔹 CARICAMENTO SERVIZI (1 sola volta)
     ====================================================== */
  useEffect(() => {
    getServices().then(setServices);
  }, []);

  /* ======================================================
     🔹 PRECARICAMENTO CALENDARIO (30 giorni)
     ====================================================== */
  useEffect(() => {
    if (!selectedService) return;

    getCalendarOverview(selectedService.id).then(data => {
      setCalendarData(data);

      // primo giorno disponibile
      const firstAvailable = Object.entries(data).find(
        ([_, value]) => value.available
      );

      setNextAvailable(
        firstAvailable
          ? { date: firstAvailable[0], slot: firstAvailable[1].firstSlot }
          : null
      );
    });
  }, [selectedService]);

  /* ======================================================
     🔹 CARICAMENTO SLOT DISPONIBILI
     ====================================================== */
  useEffect(() => {
    if (!selectedService || !selectedDate) return;

    getAvailability(selectedService.id, selectedDate).then(data => {
      setSlots(data);
      setSelectedSlot(null);
    });
  }, [selectedService, selectedDate]);

  /* ======================================================
     ✅ PAGINA DI CONFERMA (early return)
     ====================================================== */
  if (bookingConfirmed) {
    return (
      <div className="page">
        <h1>Grazie per la prenotazione! 🎉</h1>

        <p>Il tuo appuntamento è stato registrato correttamente.</p>

        <ul>
          <li><strong>Servizio:</strong> {selectedService.name}</li>
          <li><strong>Data:</strong> {formatDateIT(selectedDate)}</li>
          <li>
            <strong>Orario:</strong> {selectedSlot.start} – {selectedSlot.end}
          </li>
        </ul>

        <p style={{ marginTop: 20 }}>Ti aspettiamo! 💈</p>
      </div>
    );
  }

  /* ======================================================
     🏠 PAGINA PRINCIPALE
     ====================================================== */
  return (
    <div className="page">
      <h1>AM Barber Booking</h1>

      {/* =======================
          💈 CARD: SERVIZI
         ======================= */}
      <div className="card">
        <div className="card-title">Scegli un servizio</div>

        {services.map(service => (
          <button
            key={service.id}
            className={`button ${
              selectedService?.id === service.id ? "button--active" : ""
            }`}
            onClick={() => setSelectedService(service)}
          >
            {service.name}
          </button>
        ))}
      </div>

      {/* =======================
          📅 CARD: CALENDARIO
         ======================= */}
      {selectedService && (
        <div className="card">
          <div className="card-title">Scegli una data</div>

          <DayPicker
            mode="single"
            locale={it}
            weekStartsOn={1}
            selected={
  selectedDate
    ? new Date(
        Number(selectedDate.split("-")[0]),
        Number(selectedDate.split("-")[1]) - 1,
        Number(selectedDate.split("-")[2])
      )
    : undefined
}

onSelect={date => {
  if (!date) return;

  const localDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const iso =
    localDate.getFullYear() +
    "-" +
    String(localDate.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(localDate.getDate()).padStart(2, "0");

  setSelectedDate(iso);
}}

            disabled={date => {
              const iso = date.toISOString().split("T")[0];
              if (date.getDay() === 0) return true; // domenica
              if (calendarData[iso]?.available === false) return true;
              return false;
            }}
          />

          {nextAvailable && (
            <div className="info-box">
              ⭐ Prossimo slot disponibile:{" "}
              <strong>
                {formatDateIT(nextAvailable.date)} alle {nextAvailable.slot}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* =======================
          ⏰ CARD: ORARI
         ======================= */}
      {slots.length > 0 && (
        <div className="card">
          <div className="card-title">Scegli un orario</div>

          <div className="slots">
            {slots.map((slot, i) => (
              <button
                key={i}
                className={`slot ${
                  selectedSlot?.start === slot.start ? "slot--active" : ""
                }`}
                onClick={() => setSelectedSlot(slot)}
              >
                {slot.start} – {slot.end}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* =======================
          👤 CARD: DATI CLIENTE
         ======================= */}
      {selectedSlot && (
        <div className="card">
          <div className="card-title">Dati cliente</div>

          <input
            className="input"
            placeholder="Nome e Cognome"
            value={customerName}
            onChange={e => {
              setCustomerName(e.target.value);
              setNameError("");
            }}
          />
          {nameError && <div className="error">{nameError}</div>}

          <input
            className="input"
            placeholder="Telefono"
            value={customerPhone}
            onChange={e => {
              setCustomerPhone(e.target.value.replace(/\D/g, ""));
              setPhoneError("");
            }}
          />
          {phoneError && <div className="error">{phoneError}</div>}

          <input
            className="input"
            placeholder="Email"
            value={customerEmail}
            onChange={e => {
              setCustomerEmail(e.target.value);
              setEmailError("");
            }}
          />
          {emailError && <div className="error">{emailError}</div>}

          <label style={{ marginTop: 10, display: "block" }}>
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={e => {
                setPrivacyAccepted(e.target.checked);
                setPrivacyError("");
              }}
            />{" "}
            Accetto la privacy
          </label>
          {privacyError && <div className="error">{privacyError}</div>}

          <button
            className="button-primary"
            onClick={async () => {
              // reset errori
              setNameError("");
              setPhoneError("");
              setEmailError("");
              setPrivacyError("");
              setBookingError("");

              let error = false;

              if (!customerName.trim()) {
                setNameError("Inserisci il nome");
                error = true;
              }
              if (customerPhone.length < 8) {
                setPhoneError("Telefono non valido");
                error = true;
              }
              if (!customerEmail.includes("@")) {
                setEmailError("Email non valida");
                error = true;
              }
              if (!privacyAccepted) {
                setPrivacyError("Accetta la privacy");
                error = true;
              }

              if (error) return;

              const result = await bookAppointment(
                selectedService.id,
                selectedDate,
                selectedSlot.start,
                customerName,
                customerPhone,
                customerEmail
              );

              if (result.success) {
                setBookingConfirmed(true);
              } else {
                setBookingError(result.error || "Errore durante la prenotazione");
              }
            }}
          >
            Conferma appuntamento
          </button>

          {bookingError && (
            <div className="error" style={{ marginTop: 12 }}>
              {bookingError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
