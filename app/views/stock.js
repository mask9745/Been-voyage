import { escapeHtml } from "../tasks/html.js";

const messages = {
  added: "Bean added.",
  saved: "Changes saved.",
  deleted: "Bean deleted.",
};

function stockBadge(qty, low) {
  if (qty <= 0) return `<span class="badge badge-closed">Out of stock</span>`;
  if (qty < low) return `<span class="badge badge-low">Low: ${qty}</span>`;
  return `<span class="badge badge-active">${qty}</span>`;
}

export function stockListView({ beans, regions, filters, low, message = "" }) {
  const { q, regionID, organic, level } = filters;
  const filtered = Boolean(q || regionID || organic || level);
  const notice = messages[message] ? `<p role="status" class="notice">${messages[message]}</p>` : "";

  const rows = beans.map((b) => `
    <tr>
      <td><strong>${escapeHtml(b.beanName)}</strong></td>
      <td>${escapeHtml(b.originCountry)}</td>
      <td>&pound;${Number(b.pricePer250g).toFixed(2)}</td>
      <td>${stockBadge(b.stockQuantity, low)}</td>
      <td>${escapeHtml(b.harvestDate)}</td>
      <td>${b.isOrganic ? "Yes" : "No"}</td>
      <td>${escapeHtml(b.regions || "-")}</td>
      <td class="actions">
        <a href="/stock/beans/edit?id=${b.beanID}" aria-label="Edit ${escapeHtml(b.beanName)}">Edit</a>
        <a href="/stock/beans/delete?id=${b.beanID}" class="danger-link" aria-label="Delete ${escapeHtml(b.beanName)}">Delete</a>
      </td>
    </tr>`).join("");

  const summary = filtered
    ? `${beans.length} bean${beans.length === 1 ? "" : "s"} match your filter`
    : `${beans.length} bean${beans.length === 1 ? "" : "s"} in total`;

  const body = beans.length
    ? `<table>
        <caption>${summary}</caption>
        <thead>
          <tr>
            <th scope="col">Bean</th><th scope="col">Origin</th><th scope="col">Price / 250g</th>
            <th scope="col">In stock</th><th scope="col">Harvested</th><th scope="col">Organic</th>
            <th scope="col">Sold in</th><th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`
    : `<p class="empty">${filtered ? "No beans match your filter." : "No beans yet. Add the first one."}</p>`;

  const regionOptions = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");
  const opt = (value, label, current) => `<option value="${value}"${value === current ? " selected" : ""}>${label}</option>`;

  return `
    <h1>Stock management</h1>
    ${notice}
    <div class="toolbar">
      <form method="GET" action="/stock" role="search" class="search">
        <div>
          <label for="q">Find a bean</label>
          <input type="search" id="q" name="q" value="${escapeHtml(q)}" placeholder="Name or origin">
        </div>
        <div>
          <label for="region">Sold in</label>
          <select id="region" name="region">
            <option value="">All regions</option>
            ${regionOptions}
          </select>
        </div>
        <div>
          <label for="organic">Organic</label>
          <select id="organic" name="organic">
            ${opt("", "All", organic)}${opt("yes", "Organic", organic)}${opt("no", "Not organic", organic)}
          </select>
        </div>
        <div>
          <label for="level">Stock level</label>
          <select id="level" name="level">
            ${opt("", "All", level)}${opt("in", "In stock", level)}${opt("low", `Low (under ${low})`, level)}${opt("out", "Out of stock", level)}
          </select>
        </div>
        <button type="submit">Filter</button>
        ${filtered ? `<a href="/stock">Clear</a>` : ""}
      </form>
      <a class="button" href="/stock/beans/new">Add bean</a>
    </div>
    ${body}
  `;
}

// mode: "create" or "edit"
export function beanFormView({ bean = {}, regions, error = "", mode = "create" }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const action = mode === "create" ? "/stock/beans/new" : `/stock/beans/edit?id=${bean.beanID}`;
  const chosen = bean.regionIDs || [];
  const price = bean.priceText ?? (bean.pricePer250g != null ? Number(bean.pricePer250g).toFixed(2) : "");
  const stock = bean.stockText ?? (bean.stockQuantity ?? "");
  const today = new Date().toISOString().slice(0, 10);

  const regionBoxes = regions.map((r) => `
    <label class="check">
      <input type="checkbox" name="regionIDs" value="${r.regionID}"${chosen.includes(r.regionID) ? " checked" : ""}>
      ${escapeHtml(r.regionName)}
    </label>`).join("");

  return `
    <h1>${mode === "create" ? "Add bean" : `Edit ${escapeHtml(bean.beanName || "bean")}`}</h1>
    ${errorMessage}
    <form method="POST" action="${action}" class="bean-form">
      <div>
        <label for="beanName">Bean name</label>
        <input type="text" id="beanName" name="beanName" value="${escapeHtml(bean.beanName || "")}" required minlength="2" maxlength="60">
      </div>
      <div>
        <label for="originCountry">Origin country</label>
        <input type="text" id="originCountry" name="originCountry" value="${escapeHtml(bean.originCountry || "")}" required minlength="2" maxlength="50">
      </div>
      <div class="form-row">
        <div>
          <label for="pricePer250g">Price per 250g (&pound;)</label>
          <input type="number" id="pricePer250g" name="pricePer250g" value="${escapeHtml(price)}" required min="0.01" max="500" step="0.01">
        </div>
        <div>
          <label for="stockQuantity">In stock (bags)</label>
          <input type="number" id="stockQuantity" name="stockQuantity" value="${escapeHtml(stock)}" required min="0" max="100000" step="1">
        </div>
      </div>
      <div>
        <label for="harvestDate">Harvest date</label>
        <input type="date" id="harvestDate" name="harvestDate" value="${escapeHtml(bean.harvestDate || "")}" required max="${today}">
      </div>
      <div>
        <label class="check">
          <input type="checkbox" name="isOrganic" value="1"${bean.isOrganic ? " checked" : ""}>
          Certified organic
        </label>
      </div>
      <fieldset>
        <legend>Sold in (choose at least one region)</legend>
        ${regionBoxes}
      </fieldset>
      <button type="submit">${mode === "create" ? "Add bean" : "Save changes"}</button>
      <a href="/stock">Cancel</a>
    </form>
  `;
}

export function beanDeleteView({ bean, orderLines }) {
  if (orderLines > 0) {
    return `
      <h1>Can't delete ${escapeHtml(bean.beanName)}</h1>
      <p class="error">This bean appears on ${orderLines} order line${orderLines === 1 ? "" : "s"}, so it must stay on record.</p>
      <p>To stop selling it, <a href="/stock/beans/edit?id=${bean.beanID}">edit the bean</a> and set its stock to 0.</p>
      <p><a href="/stock">&larr; Back to stock</a></p>
    `;
  }
  return `
    <h1>Delete ${escapeHtml(bean.beanName)}?</h1>
    <div class="confirm-card">
      <dl>
        <dt>Origin</dt><dd>${escapeHtml(bean.originCountry)}</dd>
        <dt>Price</dt><dd>&pound;${Number(bean.pricePer250g).toFixed(2)} / 250g</dd>
        <dt>In stock</dt><dd>${bean.stockQuantity}</dd>
        <dt>Sold in</dt><dd>${escapeHtml(bean.regions || "-")}</dd>
      </dl>
      <p>This permanently removes the bean and its regional availability. It can't be undone.</p>
      <form method="POST" action="/stock/beans/delete" class="inline">
        <input type="hidden" name="id" value="${bean.beanID}">
        <button type="submit" class="danger">Yes, delete bean</button>
      </form>
      <a href="/stock">Cancel</a>
    </div>
  `;
}
