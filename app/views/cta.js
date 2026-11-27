// PRESENTATION LAYER (view helper) - buttons that depend on who is looking.
// Visitors see "Create your account"; logged-in users see a button for their own area instead.
const areas = {
  customer: ["/shop", "Order coffee"],
  stock: ["/stock", "Go to stock"],
  admin: ["/admin", "Go to customers"],
};

export function primaryButton(user) {
  if (!user) return '<a class="button" href="/signup">Create your account</a>';
  const [href, label] = areas[user.role] || ["/", "Home"];
  return `<a class="button" href="${href}">${label}</a>`;
}
