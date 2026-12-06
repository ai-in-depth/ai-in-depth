const gauge = document.querySelector('.reading-gauge');
if (gauge) {
  const article = document.querySelector('.reading');
  function updateProgress() {
    const box = article.getBoundingClientRect();
    const available = Math.max(1, box.height - window.innerHeight);
    const percent = Math.round(100 * Math.min(1, Math.max(0, -box.top / available)));
    gauge.querySelector('output').value = percent + '%';
    gauge.style.setProperty('--percent', percent + '%');
  }
  gauge.hidden = false;
  updateProgress();
  window.addEventListener('scroll', updateProgress, {passive: true});
  window.addEventListener('resize', updateProgress);
  document.addEventListener('toggle', updateProgress, true);
}
const sectionMenu = document.querySelector('.sections-menu');
if (sectionMenu) {
  sectionMenu.addEventListener('click', event => {
    if (event.target.closest('a')) sectionMenu.open = false;
  });
  sectionMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      sectionMenu.open = false;
      sectionMenu.querySelector('summary').focus();
    }
  });
}
