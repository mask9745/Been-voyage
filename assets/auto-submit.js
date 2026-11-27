// Sends a filter form as soon as its drop-down changes. (Without scripts the "Show" button is used instead.)
document.querySelectorAll("select[data-autosubmit]").forEach((select) => {
  select.addEventListener("change", () => select.form.submit());
});
