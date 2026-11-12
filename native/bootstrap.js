import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Clipboard } from '@capacitor/clipboard';
const native = Capacitor.isNativePlatform();
window.SORTIE_NATIVE = {
  active: true,
  isNative: native,
  match: () => native ? Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}) : Promise.resolve(),
  copy: text => native ? Clipboard.write({ string: text }) : navigator.clipboard.writeText(text),
  paste: async () => native ? (await Clipboard.read()).value : navigator.clipboard.readText()
};
if (native) {
  document.documentElement.classList.add('native-app');
  App.addListener('appStateChange', ({ isActive }) => {
    window.SORTIE_NATIVE.active = isActive;
    window.dispatchEvent(new CustomEvent('sortie-app-state', { detail: { active: isActive } }));
  }).catch(() => {});
}
