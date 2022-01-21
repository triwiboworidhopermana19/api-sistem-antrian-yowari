import { randomString } from '.';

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
