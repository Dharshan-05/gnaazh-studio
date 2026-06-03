import { FileSignatureValidator } from '../../src/common/validators/file-signature.validator';

describe('FileSignatureValidator', () => {
  let validator: FileSignatureValidator;

  beforeEach(() => {
    validator = new FileSignatureValidator({
      allowedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    });
  });

  const createMockFile = (
    originalname: string,
    mimetype: string,
    bufferContent: string | Buffer,
  ): any => {
    return {
      originalname,
      mimetype,
      buffer: typeof bufferContent === 'string' ? Buffer.from(bufferContent, 'hex') : bufferContent,
      size: 100,
    };
  };

  it('should be defined', () => {
    expect(validator).toBeDefined();
  });

  it('should reject file if file or buffer is null/undefined', () => {
    expect(validator.isValid(null as any)).toBe(false);
    expect(validator.isValid({} as any)).toBe(false);
  });

  it('should reject file with disallowed extension', () => {
    const file = createMockFile('test.pdf', 'image/png', '89504E47');
    expect(validator.isValid(file)).toBe(false);
  });

  it('should reject file with disallowed MIME type', () => {
    const file = createMockFile('test.png', 'application/pdf', '89504E47');
    expect(validator.isValid(file)).toBe(false);
  });

  it('should reject file if buffer is too short', () => {
    const file = createMockFile('test.png', 'image/png', '8950');
    expect(validator.isValid(file)).toBe(false);
  });

  it('should accept a valid PNG file', () => {
    const file = createMockFile('test.png', 'image/png', '89504E47');
    expect(validator.isValid(file)).toBe(true);
  });

  it('should accept a valid JPEG/JPG file', () => {
    const file = createMockFile('test.jpg', 'image/jpeg', 'FFD8FFE0');
    expect(validator.isValid(file)).toBe(true);
  });

  it('should accept a valid WebP file', () => {
    const headerBuffer = Buffer.alloc(12);
    // Write RIFF header signature
    headerBuffer.write('RIFF', 0, 4, 'ascii');
    // Write size placeholder
    headerBuffer.writeInt32LE(36, 4);
    // Write WEBP signature
    headerBuffer.write('WEBP', 8, 4, 'ascii');

    const file = createMockFile('test.webp', 'image/webp', headerBuffer);
    expect(validator.isValid(file)).toBe(true);
  });

  it('should reject spoofed file extension/signature mismatch (e.g. text in PNG file)', () => {
    const file = createMockFile('spoofed.png', 'image/png', Buffer.from('this is text content not a png signature'));
    expect(validator.isValid(file)).toBe(false);
  });

  it('should build a descriptive error message', () => {
    const file = createMockFile('test.png', 'image/png', '89504E47');
    const msg = validator.buildErrorMessage(file);
    expect(msg).toContain('Invalid file format or header signature check failed');
    expect(msg).toContain('.png, .jpg, .jpeg, .webp');
  });
});
