/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testRegex: '\\.e2e-spec\\.ts$',
  testTimeout: 30000,
  moduleFileExtensions: ['ts', 'js', 'json'],
};
