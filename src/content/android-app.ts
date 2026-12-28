// The Android app offered for download: the only place that names its version, size and checksum.
// Fill in all three with every release. The zeros are placeholders, and android-app.test.ts fails while they stand.
export const ANDROID_APP = {
	version: '1.1.0',
	sizeMb: 57,
	sha256: '8ec59d02cd232f4e2ca98f7263241b5065e72868650b83fc503e02d0a388d9f1',
};

/** The web server in front of the site serves this file, not Next.js: link to it with a plain <a>. */
export const ANDROID_APK_PATH = '/download/manawg.apk';
