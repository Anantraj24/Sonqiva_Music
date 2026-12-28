export const repo = 'https://github.com/Anantraj24/Sonqiva_Music'
export const links = { repo, releases: `${repo}/releases`, issues: `${repo}/issues`, manifest: `${repo}/blob/V2.0-Stable/app/src/main/AndroidManifest.xml` }
export const sections = [{ label: 'Features', href: '#features' }, { label: 'Preview', href: '#preview' }, { label: 'FAQ', href: '#faq' }]
export const app = { name: 'Sonqiva Music', developer: 'Anant Raj', android: 'Android 7.0+', icon: '/assets/sonqiva.svg' }
export const faq = [
  ['What is Sonqiva Music?', 'An offline Android music player for audio files already on your phone. It is not a streaming service.'],
  ['Does it work without internet?', 'Yes, for playback and browsing. You only need an internet connection to download the APK or check for a new version.'],
  ['Which Android versions are supported?', 'The verified v2.0 release targets devices running Android 7.0 (API 24) or later.'],
  ['Is there a cost to download it?', 'The APK is available to download from the official GitHub release without a payment step.'],
  ['Can I make my own playlists?', 'Yes. Open the Playlists tab in Your Library to create and manage playlists from songs on your device.'],
  ['Why does the app ask for music access?', 'Android requires permission to let Sonqiva find and open audio stored on your device. The exact prompt depends on your Android version.'],
  ['How do I install or update it?', 'Download the APK from GitHub Releases and open it. For an update, Android checks that the package and signing identity match your existing installation. Keep your security protections enabled and stop if Android reports a problem.'],
  ['Where can I report a problem?', 'Use GitHub Issues. Include your Android version, the Sonqiva version, and steps to reproduce the issue.'],
] as const
