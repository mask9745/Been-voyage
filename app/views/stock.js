// PRESENTATION LAYER (view) - stock list with search and filters, and the bean add/edit form.
import { escapeHtml } from "../tasks/html.js";
import { BEAN_TYPES, ROAST_LEVELS, PROCESSING_METHODS } from "../tasks/validate.js";
import { dkk } from "../tasks/money.js";

const notices = {
  added: "Bean added.",
  saved: "Changes saved.",
  deleted: "Bean deleted.",
  retired: "That bean is on past orders, so it was retired instead of deleted: stock set to 0 and removed from every region.",
};

function stockBadge(bean) {
  if (bean.stockStatus === "out") return `<span class="badge badge-out">out of stock</span>`;
  if (bean.stockStatus === "low") return `<span class="badge badge-low">low</span>`;
  return `<span class="badge badge-active">in stock</span>`;
}

export function stockListView({ beans, regions, filters, notice = "", counts = { total: 0, low: 0, out: 0, pending: 0 }, total = null, pagerHtml = "" }) {
  const { q, regionID, organic, stock } = filters;
  const filtered = Boolean(q || regionID || organic || stock);
  const notification = notices[notice] ? `<p role="status" class="notice">${escapeHtml(notices[notice])}</p>` : "";

  const rows = beans.map((b) => `
    <tr>
      <td>${b.beanID}</td>
      <td>${escapeHtml(b.beanName)}</td>
      <td>${escapeHtml(b.originCountry)}</td>
      <td>${dkk(b.pricePer250g)}</td>
      <td>${b.stockQuantity} ${stockBadge(b)}</td>
      <td>${escapeHtml(b.harvestDate)}</td>
      <td>${b.isOrganic ? "Yes" : "No"}</td>
      <td>${escapeHtml(b.regions || "none (retired)")}</td>
      <td class="actions">
        <a href="/stock/beans/edit?id=${b.beanID}">Edit</a>
        <form method="POST" action="/stock/beans/delete" class="inline">
          <input type="hidden" name="id" value="${b.beanID}">
          <button type="submit" class="danger" aria-label="Delete ${escapeHtml(b.beanName)}">Delete</button>
        </form>
      </td>
    </tr>
  `).join("");

  const n = total ?? beans.length;
  const summary = filtered
    ? `${n} bean${n === 1 ? "" : "s"} match your filter`
    : `${n} bean${n === 1 ? "" : "s"} in total`;

  const body = beans.length
    ? `<div class="table-card"><table>
        <caption>${summary}</caption>
        <thead>
          <tr>
            <th scope="col">ID</th><th scope="col">Bean</th><th scope="col">Origin</th>
            <th scope="col">Price / 250g</th><th scope="col">Stock</th><th scope="col">Harvested</th>
            <th scope="col">Organic</th><th scope="col">Sold in</th><th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table></div>${pagerHtml}
      <p class="hint">Deleting a bean that is on past orders retires it instead (stock 0, no regions), so old orders stay correct.</p>`
    : `<p>${filtered ? "No beans match your filter." : "No beans yet. Add the first one."}</p>`;

  const regionOptions = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");
  const sel = (value, current) => (value === current ? " selected" : "");

  return `
    <div class="page-head">
      <div>
        <h1>Stock management</h1>
        <p>Add, edit, find and filter beans, and see which regions sell them.</p>
      </div>
      <a class="button" href="/stock/beans/new">Add bean</a>
    </div>
    <div class="stat-cards">
      <div class="stat-card"><strong>${counts.total}</strong><span>beans</span></div>
      <div class="stat-card"><strong>${counts.low}</strong><span>low stock</span></div>
      <div class="stat-card"><strong>${counts.out}</strong><span>out of stock</span></div>
      <a class="stat-card stat-link" href="/stock/orders"><strong>${counts.pending}</strong><span>order requests waiting</span></a>
    </div>
    ${notification}
    <div class="toolbar toolbar-card">
      <form method="GET" action="/stock" role="search" class="search">
        <div>
          <label for="q">Find a bean</label>
          <input type="search" id="q" name="q" value="${escapeHtml(q)}" placeholder="Name or country">
        </div>
        <div>
          <label for="region">Region</label>
          <select id="region" name="region">
            <option value="">All regions</option>
            ${regionOptions}
          </select>
        </div>
        <div>
          <label for="organic">Organic</label>
          <select id="organic" name="organic">
            <option value="">All</option>
            <option value="yes"${sel("yes", organic)}>Organic only</option>
            <option value="no"${sel("no", organic)}>Not organic</option>
          </select>
        </div>
        <div>
          <label for="stock">Stock level</label>
          <select id="stock" name="stock">
            <option value="">All</option>
            <option value="in"${sel("in", stock)}>In stock (over 10)</option>
            <option value="low"${sel("low", stock)}>Low (1 to 10)</option>
            <option value="out"${sel("out", stock)}>Out of stock</option>
          </select>
        </div>
        <button type="submit">Filter</button>
        ${filtered ? `<a href="/stock">Clear</a>` : ""}
      </form>
    </div>
    ${body}
  `;
}

export function beanFormView({ bean = {}, regions, selected = [], error = "", mode = "create" }) {
  const editing = mode === "edit";
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const shown = (value) => (value === undefined || Number.isNaN(value) ? "" : value);

  const opts = (list, current) => list.map((v) => `<option${v === current ? " selected" : ""}>${v}</option>`).join("");
  const checks = regions.map((r) => `
    <label class="check">
      <input type="checkbox" name="regionIDs" value="${r.regionID}"${selected.includes(r.regionID) ? " checked" : ""}>
      ${escapeHtml(r.regionName)}
    </label>
  `).join("");

  return `
    <div class="form-card">
    <h1>${editing ? "Edit bean" : "Add bean"}</h1>
    <p class="auth-sub">${editing ? "Change the details and save." : "Fill in the details of the new bean."}</p>
    ${errorMessage}
    <form method="POST" action="${editing ? `/stock/beans/edit?id=${bean.beanID}` : "/stock/beans/new"}">
      <div>
        <label for="beanName">Bean name</label>
        <input type="text" id="beanName" name="beanName" value="${escapeHtml(bean.beanName || "")}" required maxlength="80">
      </div>
      <div>
        <label for="originCountry">Origin country</label>
        <input type="text" id="originCountry" name="originCountry" value="${escapeHtml(bean.originCountry || "")}" required maxlength="60">
      </div>
      <div>
        <label for="pricePer250g">Price per 250g (DKK)</label>
        <input type="number" id="pricePer250g" name="pricePer250g" value="${escapeHtml(shown(bean.pricePer250g))}" required min="0.01" max="1000" step="0.01">
      </div>
      <div>
        <label for="stockQuantity">Stock quantity</label>
        <input type="number" id="stockQuantity" name="stockQuantity" value="${escapeHtml(shown(bean.stockQuantity))}" required min="0" max="99999" step="1">
      </div>
      <div>
        <label for="harvestDate">Harvest date</label>
        <input type="date" id="harvestDate" name="harvestDate" value="${escapeHtml(bean.harvestDate || "")}" required>
      </div>
      <fieldset>
        <legend>Product details (optional)</legend>
        <div>
          <label for="beanType">Bean type</label>
          <select id="beanType" name="beanType"><option value="">Not set</option>${opts(BEAN_TYPES, bean.beanType)}</select>
        </div>
        <div>
          <label for="roastLevel">Roast level</label>
          <select id="roastLevel" name="roastLevel"><option value="">Not set</option>${opts(ROAST_LEVELS, bean.roastLevel)}</select>
        </div>
        <div>
          <label for="processingMethod">Processing method</label>
          <select id="processingMethod" name="processingMethod"><option value="">Not set</option>${opts(PROCESSING_METHODS, bean.processingMethod)}</select>
        </div>
        <div>
          <label for="tastingNotes">Tasting notes</label>
          <input type="text" id="tastingNotes" name="tastingNotes" value="${escapeHtml(bean.tastingNotes || "")}" maxlength="120" placeholder="Floral, citrus, honey">
        </div>
        <div>
          <label for="description">Description</label>
          <textarea id="description" name="description" rows="4" maxlength="600">${escapeHtml(bean.description || "")}</textarea>
        </div>
        <div>
          <label for="imagePath">Photo path</label>
          <input type="text" id="imagePath" name="imagePath" value="${escapeHtml(bean.imagePath || "")}" maxlength="80" placeholder="assets/coffee/ethiopia.jpg">
          <small>Put the photo in the assets/coffee folder first. With no photo, a drawn coffee bag is shown.</small>
        </div>
      </fieldset>
      <div>
        <label class="check">
          <input type="checkbox" name="isOrganic" value="1"${bean.isOrganic ? " checked" : ""}>
          Organic
        </label>
      </div>
      <fieldset>
        <legend>Sold in these regions (choose at least one)</legend>
        ${checks}
      </fieldset>
      <div class="form-buttons"><button type="submit">${editing ? "Save changes" : "Add bean"}</button>
      <a href="/stock">Cancel</a></div>
    </form>
    </div>
  `;
}
