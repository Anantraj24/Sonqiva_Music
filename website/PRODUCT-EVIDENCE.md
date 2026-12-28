# Sonqiva product evidence

Reviewed repository head `59ef9ef` and stable release tag `V2.0-Stable` (`af6dff7`). Source facts, not device benchmarks or installed-app testing.

| Claim safe for the website | Evidence / limits |
| --- | --- |
| Native, offline-first Android player for audio already on the device | MediaStoreAudioDataSource, MainViewModel, AndroidManifest. No network permission is declared in the app manifest; no sign-in or streaming workflow in reviewed source. Individual files/formats depend on Android codec support. |
| Browse songs, albums, artists and folders; search and sort; create playlists and favorites | LibraryScreen, SearchScreen, FoldersScreen, AlbumDetailScreen, ArtistDetailScreen, PlaylistDetailScreen, SonqivaDatabase. Device audio permission is needed for library scanning; visibility can be configured by folder. |
| Background playback, playback notifications and lock-screen controls | SonqivaMediaSessionService is a Media3 foreground media-playback service. Headphone-disconnect handling is enabled. Remote controls depend on Android/device accessory behavior. |
| Queue tracks, vary playback speed, set a sleep timer | FullPlayerScreen offers discrete speeds from 0.5× to 3×. SleepTimerBottomSheet lists 15, 30, 45 and 60 minutes. SongActionBottomSheet exposes queue actions. |
| Settings: low-memory mode, session resume, media rescan, folder visibility, system equalizer | SettingsScreen. The equalizer opens Android's system audio-effects panel, not a custom EQ; show only as device-dependent. No low-RAM performance claims were independently measured. |
| Local library and preferences | Room holds playlists/favorites/history and DataStore holds preferences. Do not repeat README's encrypted SQLite claim: no database encryption layer was established. Android-level backup may apply: manifest allows backup and extraction rules contain no explicit exclusions. Do not promise no backup ever. |
| Android 7.0 and newer; free direct APK | minSdk 24, targetSdk 36, versionName 2.0 in app/build.gradle.kts. GitHub release APK (no Play Store claim): https://github.com/Anantraj24/Sonqiva_Music/releases/download/V2.0-Stable/Sonqiva_v2.0.apk (previous direct check: HTTP 200, Android package MIME type, 22,797,154 bytes). |
| Media permissions are scoped by Android version | Manifest requests READ_MEDIA_AUDIO and legacy READ_EXTERNAL_STORAGE through API 32, plus playback service and notification permissions. |

## Visual provenance
- No native screenshots or recordings are tracked in the repository. Tracked WebP assets are Android launcher icons, including `app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp`.
- Original `web-preview/` contains HTML, CSS and JavaScript. It can support product imagery explicitly captioned **Interactive web preview** or **Browser preview**, not **Android app screenshot**.
- No adb/emulator executable was found on PATH or under /opt, /usr/local or /workspace; no software was installed. Native captures require a device/emulator or owner-provided screenshots.
