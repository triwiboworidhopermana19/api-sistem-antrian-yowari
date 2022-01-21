import { randomString, prefixRandomString } from './random-string';

describe('randomString', () => {
  it('should generate random string based on the given length', () => {
    // arrange
    const randomStringLength = 45;

    // act
    const testResult = randomString(randomStringLength);

    // assert
    expect(testResult).toHaveLength(randomStringLength);
  });
});

describe('prefixRandomString', () => {
  it('should generate random string start with given prefix and have length with the given length', () => {
    // arrange
    const prefix = 'YWR';

    const randomStringLength = 10;

    // act
    const testResult = prefixRandomString(prefix, randomStringLength);

    // assert
    expect(testResult.startsWith(`${prefix}_`)).toEqual(true);
    expect(testResult).toHaveLength(14);
  });
});
