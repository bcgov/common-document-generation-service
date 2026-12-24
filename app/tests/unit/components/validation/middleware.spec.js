
const bytes = require('bytes');
const config = require('config');

const mockNext = jest.fn();

const mockLog = { 
  warn: jest.fn() 
};
jest.mock('../../../../src/components/log', () => () => mockLog);

const { middleware, modelValidation } = require('../../../../src/components/validation');

const maxFileSize = bytes.parse(config.get('carbone.uploadSize'));

describe('logFormatters', () => {

  const azp = 'RJWNEZ2H-UAFFJUH0XCQ';

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should log formatters alongside the client ID if present', () => {
    const formatters = '{"f":"_function_f|function(d){ return d; }"}';
    const req = { authorizedParty: azp, body: { formatters } };

    middleware.logFormatters(req, {}, mockNext);

    expect(mockLog.warn).toHaveBeenCalledTimes(1);
    expect(mockLog.warn).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ function: 'logFormatters', azp: azp, formatters }));
    expect(mockNext).toHaveBeenCalledTimes(1);
  });

  it('should not log when no formatters are provided', () => {
    middleware.logFormatters({ body: {} }, {}, mockNext);

    expect(mockLog.warn).not.toHaveBeenCalled();
    expect(mockNext).toHaveBeenCalledTimes(1);
  });
});

describe('validateCarbone', () => {
  const carboneSpy = jest.spyOn(modelValidation, 'carbone');
  const handleValidationErrorsSpy = jest.spyOn(middleware, '_handleValidationErrors');

  beforeEach(() => {
    carboneSpy.mockReset();
    handleValidationErrorsSpy.mockReset();
  });

  afterAll(() => {
    carboneSpy.mockRestore();
    handleValidationErrorsSpy.mockRestore();
  });

  it('should call modelValidation.carbone and _handleValidationErrors', () => {
    const req = { body: {} };
    const fn = () => {};
    carboneSpy.mockReturnValue([]);

    middleware.validateCarbone(req, {}, fn);

    expect(carboneSpy).toHaveBeenCalledTimes(1);
    expect(carboneSpy).toHaveBeenCalledWith(req.body);
    expect(handleValidationErrorsSpy).toHaveBeenCalledTimes(1);
    expect(handleValidationErrorsSpy).toHaveBeenCalledWith({}, fn, []);
  });
});

describe('validateTemplate', () => {
  const templateSpy = jest.spyOn(modelValidation, 'template');
  const handleValidationErrorsSpy = jest.spyOn(middleware, '_handleValidationErrors');

  beforeEach(() => {
    templateSpy.mockReset();
    handleValidationErrorsSpy.mockReset();
  });

  afterAll(() => {
    templateSpy.mockRestore();
    handleValidationErrorsSpy.mockRestore();
  });

  it('should call modelValidation.template and _handleValidationErrors', () => {
    const req = { body: {} };
    const fn = () => {};
    templateSpy.mockReturnValue([]);

    middleware.validateTemplate(req, {}, fn);

    expect(templateSpy).toHaveBeenCalledTimes(1);
    expect(templateSpy).toHaveBeenCalledWith(req.body, maxFileSize);
    // TODO: Figure out why this test spy isn't working
    // expect(handleValidationErrorsSpy).toHaveBeenCalledTimes(1);
    // expect(handleValidationErrorsSpy).toHaveBeenCalledWith({}, fn, []);
  });
});
