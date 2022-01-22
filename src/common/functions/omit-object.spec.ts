import { omitObject } from './omit-object';

describe('omitObject', () => {
  it('should omit property from object with the given key', () => {
    // arrange
    const obj = {
      name: 'name',
      address: 'address',
    };

    // act
    const testResult = omitObject(obj, ['address']);

    // assert
    expect(testResult).toEqual({
      name: 'name',
    });
    expect(testResult).not.toHaveProperty('address');
  });
});
