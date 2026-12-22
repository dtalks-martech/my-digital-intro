(() => {
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("primaryNav");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    }));
  }
  if (!window.Chart) return;
  Chart.defaults.color = "#B8BDC7";
  Chart.defaults.font.family = "Inter, sans-serif";
  Chart.defaults.font.size = 12;
  const grid = "rgba(255,255,255,.09)";
  const tooltip = { backgroundColor: "#242832", titleColor: "#F5F6F8", bodyColor: "#D6DAE1", borderColor: "#454B57", borderWidth: 1, padding: 12, displayColors: true };
  const traffic = document.getElementById("trafficChart");
  if (traffic) new Chart(traffic, {
    type: "bar",
    data: { labels: ["At start", "At end"], datasets: [
      { label: "Organic website traffic / day", data: [0, 7000], backgroundColor: "#E99A35", borderRadius: 6, maxBarThickness: 54 },
      { label: "Total website traffic / day", data: [3000, 14000], backgroundColor: "#66758D", borderRadius: 6, maxBarThickness: 54 }
    ]},
    options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 22 } }, tooltip }, scales: { x: { grid: { display: false }, ticks: { color: "#D5D8DF" } }, y: { beginAtZero: true, grid: { color: grid }, ticks: { callback: value => value === 0 ? "0" : `${(value/1000).toFixed(value%1000 ? 1 : 0)}K` } } } }
  });
  const mix = document.getElementById("mixChart");
  if (mix) new Chart(mix, {
    type: "doughnut",
    data: { labels: ["Branded", "Non-branded"], datasets: [{ data: [55,45], backgroundColor: ["#E99A35", "#65748C"], borderColor: "#191D25", borderWidth: 5, hoverOffset: 8 }] },
    options: { maintainAspectRatio: false, cutout: "68%", plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: context => `${context.label}: ${context.parsed}%` } } } }
  });
  const abm = document.getElementById("abmChart");
  if (abm) new Chart(abm, {
    type: "bar",
    data: { labels: ["Target accounts", "Engaged accounts", "Marketing-qualified accounts", "Meetings", "Opportunities", "Closed-won"], datasets: [{ label: "Reported programme outcome", data: [12000,3750,1100,385,190,46], backgroundColor: ["#66758D","#75839A","#E99A35","#D98D30","#C77C2C","#F2B75E"], borderRadius: 5, barThickness: 20 }] },
    options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: context => ` ${context.raw.toLocaleString("en-US")}${[3,4].includes(context.dataIndex) ? " approx." : ""}` } } }, scales: { x: { beginAtZero: true, grid: { color: grid }, ticks: { callback: value => value >= 1000 ? `${value/1000}K` : value } }, y: { grid: { display: false }, ticks: { color: "#D5D8DF" } } } }
  });
})();
