import fs from 'node:fs';
import path from 'node:path';

const { expo } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'app.json'), 'utf8'));
const { dependencies } = require('../../package.json');

describe('app config', () => {
  it('keeps the existing launch image and sizing with the splash screen plugin', () => {
    expect(expo.ios.splash).toBeUndefined();
    expect(expo.android.splash).toBeUndefined();
    expect(expo.plugins).toContainEqual([
      'expo-splash-screen',
      {
        image: './assets/splash-icon-light.png',
        resizeMode: 'contain',
        backgroundColor: '#F5F1E8',
        imageWidth: 200,
        enableFullScreenImage_legacy: true,
      },
    ]);
  });

  it('declares the icon font, QR encoder and splash plugin directly', () => {
    for (const name of ['@expo/vector-icons', 'qrcode', 'expo-splash-screen']) {
      expect(dependencies[name]).toBeDefined();
    }
  });

  it('asks Android only for the camera and NFC', () => {
    expect(expo.android.permissions).toEqual(['android.permission.CAMERA', 'android.permission.NFC']);
  });

  it('blocks the photo and storage permissions expo-screen-capture declares for screenshot detection', () => {
    expect(expo.android.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
      ]),
    );
  });
});
