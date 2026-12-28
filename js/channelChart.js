import { summarizeSales } from "./dataProcessor.js";

function makeBar(label, value, ratio, series) {
  const row = document.createElement("div");
  row.className = "chart-row";

  const name = document.createElement("span");
  name.textContent = label;
  const track = document.createElement("div");
  track.className = "chart-track";
  track.setAttribute("aria-hidden", "true");
  const bar = document.createElement("div");
  bar.classList.add("chart-bar", series);
  bar.style.width = `${ratio * 100}%`;
  track.append(bar);

  const amount = document.createElement("span");
  amount.className = "chart-amount";
  amount.textContent = value;
  row.append(name, track, amount);
  return row;
}

export function renderChannelChart(chart, rows, usd, percent) {
  const groups = new Map();
  for (const row of rows) {
    const name = row.canal_adquisicion;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
  }

  const channels = Array.from(groups, ([name, customers]) => {
    const { revenue, totalCac, churnRate } = summarizeSales(customers);
    return { name, revenue, totalCac, churnRate, balance: Math.round((revenue - totalCac) * 100) / 100 };
  });
  channels.sort((first, second) => first.balance - second.balance);
  const maxUsd = channels.reduce(
    (max, channel) => Math.max(max, channel.revenue, channel.totalCac), 1,
  );

  if (!channels.length) {
    chart.textContent = "No hay clientes para estos filtros.";
    return;
  }

  chart.replaceChildren(...channels.map(({ name, revenue, totalCac, churnRate, balance }) => {
    const card = document.createElement("article");
    card.className = "channel-card";

    const heading = document.createElement("h3");
    heading.textContent = name;
    const result = document.createElement("p");
    result.className = "channel-balance";
    result.classList.toggle("channel-loss", balance < 0);
    result.textContent = `${balance < 0 ? "Pérdida frente al CAC" : "Saldo"} · ${usd.format(balance)}`;

    card.append(
      heading, result,
      makeBar("Ingresos", usd.format(revenue), revenue / maxUsd, "revenue"),
      makeBar("CAC total", usd.format(totalCac), totalCac / maxUsd, "cac"),
      makeBar("Churn", percent.format(churnRate), churnRate, "churn"),
    );
    return card;
  }));
}
