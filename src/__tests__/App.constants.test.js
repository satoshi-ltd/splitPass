it.each([
  ['58.0.0', true],
  [null, false],
])('detects Expo Go when its version is %s', (expoVersion, expected) => {
  jest.isolateModules(() => {
    jest.doMock('expo-constants', () => ({ expoVersion }));
    expect(require('../App.constants').IS_EXPO).toBe(expected);
  });
});
