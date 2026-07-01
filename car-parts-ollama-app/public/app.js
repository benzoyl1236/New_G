async function decodeVin() {
  const vin = document.getElementById("vinInput").value.trim();

  const response = await fetch(`/api/decode-vin/${vin}`);
  const data = await response.json();

  document.getElementById("status").innerHTML =
    `<div class="success">✅ VIN decoded successfully!</div>`;

  document.getElementById("vehicleInfo").classList.remove("hidden");
  document.getElementById("vinBreakdown").classList.remove("hidden");
  document.getElementById("partsSection").classList.remove("hidden");

  document.getElementById("vin").textContent = data.decoded.VIN;
  document.getElementById("make").textContent = data.decoded.Make;
  document.getElementById("model").textContent = data.decoded.Model;
  document.getElementById("year").textContent = data.decoded.ModelYear;
  document.getElementById("engine").textContent = data.decoded.EngineModel;
  document.getElementById("body").textContent = data.decoded.BodyClass;
  document.getElementById("transmission").textContent = data.decoded.Transmission;
  document.getElementById("region").textContent = data.region;

  const vinBoxes = document.getElementById("vinBoxes");
  vinBoxes.innerHTML = "";

  vin.split("").forEach(char => {
    vinBoxes.innerHTML += `<div class="vin-box">${char}</div>`;
  });

  const parts = [
    {
      name: "Brake Pads Set",
      oem: "34112284969",
      category: "Brake System",
      supplier: 380,
      market: 450
    },
    {
      name: "Oil Filter",
      oem: "11427854445",
      category: "Engine",
      supplier: 55,
      market: 65
    }
  ];

  const partsTable = document.getElementById("partsTable");
  partsTable.innerHTML = "";

  parts.forEach(part => {
    const profit = part.market - part.supplier;

    partsTable.innerHTML += `
      <tr>
        <td>${part.name}</td>
        <td>${part.oem}</td>
        <td>${part.category}</td>
        <td>SGD ${part.supplier}</td>
        <td>SGD ${part.market}</td>
        <td>SGD ${profit}</td>
      </tr>
    `;
  });
}