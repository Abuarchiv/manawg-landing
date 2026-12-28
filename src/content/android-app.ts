// The Android app offered for download: the only place that names its version, size and checksum.
// Fill in all three with every release. The zeros are placeholders, and android-app.test.ts fails while they stand.
export const ANDROID_APP = {
	version: '1.2.0',
	sizeMb: 57,
	sha256: '8de3acb7f7358cec25f127929cb0820057bfe7d5f1fbf77c983c0e1457c80a54',
};

/** The web server in front of the site serves this file, not Next.js: link to it with a plain <a>. */
export const ANDROID_APK_PATH = '/download/manawg.apk';
