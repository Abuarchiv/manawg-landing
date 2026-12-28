// The Android app offered for download: the only place that names its version, size and checksum.
// Fill in all three with every release. The zeros are placeholders, and android-app.test.ts fails while they stand.
export const ANDROID_APP = {
	version: '1.0.0',
	sizeMb: 57,
	sha256: '428b54aad255f3a48134c2f8acd939eead0d8b940716331bd9fab2efd8fcaa60',
};

/** The web server in front of the site serves this file, not Next.js: link to it with a plain <a>. */
export const ANDROID_APK_PATH = '/download/manawg.apk';
