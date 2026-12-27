import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANDROID_APP } from './android-app.ts';

test('the Android app has a real version, size and checksum', () => {
	const { version, sizeMb, sha256 } = ANDROID_APP;
	assert.match(version, /^\d+\.\d+\.\d+$/);
	assert.ok(sizeMb > 0, 'sizeMb is still the placeholder');
	assert.match(sha256, /^[0-9a-f]{64}$/);
	assert.doesNotMatch(sha256, /^0+$/, 'sha256 is still the placeholder');
});
