/* Progressive enhancement: retain the existing message until an Ionic toast is presented. */
window.truexCommandToast = async function(message, commandGeneration) {
  if (!customElements.get('ion-toast') || window.innerWidth > 760) return;
  const anchor = document.querySelector('#app nav');
  const banner = document.querySelector('#app .feedback');
  if (!anchor || !banner) return;
  const toast = document.createElement('ion-toast');
  toast.message = message;
  toast.duration = 3000;
  toast.position = 'bottom';
  toast.positionAnchor = anchor;
  toast.style.setProperty('--background', '#172438');
  toast.style.setProperty('--color', '#ffffff');
  toast.style.setProperty('--border-radius', '12px');
  document.body.appendChild(toast);
  try {
    await toast.present();
    if (generation !== commandGeneration || !anchor.isConnected) {
      await toast.dismiss();
      return;
    }
    if (banner.isConnected && banner.textContent === message) banner.remove();
    await toast.onDidDismiss();
  } catch (_) {
    // The in-flow status remains available if the CDN or overlay fails.
  } finally {
    toast.remove();
  }
};
