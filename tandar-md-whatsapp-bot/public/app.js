const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
$("menuBtn").addEventListener("click", () => $("nav").classList.toggle("open"));
$("nav").querySelectorAll("a").forEach(a => a.addEventListener("click", () => $("nav").classList.remove("open")));

async function refreshStatus() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();
    $("statusDot").classList.toggle("online", !!data.configured);
    $("statusText").textContent = data.configured ? "Server configured" : "Setup required";
    $("statusSub").textContent = data.configured ? "Cloud API settings detected" : "Add credentials to the server .env file";
  } catch {
    $("statusDot").classList.remove("online");
    $("statusText").textContent = "Server unavailable";
    $("statusSub").textContent = "Start the Node.js server and try again";
  }
}
$("refreshBtn").addEventListener("click", refreshStatus);
refreshStatus();

$("sendForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("sendBtn"), result = $("result");
  button.disabled = true;
  button.textContent = "Sending…";
  result.className = "form-result";
  result.textContent = "";
  try {
    const response = await fetch("/api/send", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({to:$("to").value.trim(), message:$("message").value.trim()})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Message could not be sent.");
    result.className = "form-result success";
    result.textContent = "Message accepted by WhatsApp API. Message ID: " + (data.messageId || "received");
  } catch (error) {
    result.textContent = error.message;
  } finally {
    button.disabled = false;
    button.innerHTML = 'Send Test Message <span>➜</span>';
  }
});
