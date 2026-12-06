// Progressive enhancement: close on outside click or Escape.
const widget = document.getElementById('nory-contact-widget');
if (widget) {
  const trigger = widget.querySelector('summary');
  const close = () => { widget.open = false; };
  document.addEventListener('click', event => {
    if (widget.open && !widget.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && widget.open && widget.getClientRects().length) {
      close();
      trigger.focus({preventScroll: true});
    }
  });
  window.addEventListener('pageshow', close);
}
