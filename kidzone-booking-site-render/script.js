const form = document.getElementById("bookingForm");
const msg = document.getElementById("formMsg");
const year = document.getElementById("year");
year.textContent = new Date().getFullYear();

function setMsg(text, ok=false) {
  msg.textContent = text;
  msg.className = ok ? "ok" : "err";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg("Submitting...");
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  // Fallback if time/date inputs are empty due to browser
  if(!payload.date) payload.date = new Date().toISOString().slice(0,10);
  if(!payload.time) {
    const d = new Date(); payload.time = d.toTimeString().slice(0,5);
  }
  try {
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.ok) {
      setMsg("Thanks! Check your email — we received your request.", true);
      form.reset();
    } else {
      console.error(data);
      setMsg(data.error || "Something went wrong.");
    }
  } catch (err) {
    console.error(err);
    setMsg("Network error. Please try again.");
  }
});
