// The Android app offered for download: the only place that names its version, size and checksum.
// Fill in all three with every release. The zeros are placeholders, and android-app.test.ts fails while they stand.
export const ANDROID_APP = {
	version: '1.1.1',
	sizeMb: 57,
	sha256: '9a8a2ee3d6c86b5000252953c6180082543fe9fc7f5d7d36c62844fb9157f1ee',
};

/** The web server in front of the site serves this file, not Next.js: link to it with a plain <a>. */
export const ANDROID_APK_PATH = '/download/manawg.apk';
