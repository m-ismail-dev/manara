const CODES = {
  VALIDATION_ERROR: [400, 'البيانات المدخلة غير صالحة.'],
  USERNAME_TAKEN: [409, 'اسم المستخدم مستخدم بالفعل.'],
  DEADLINE_PASSED: [400, 'انتهى موعد التسليم.'],
  UNAUTHENTICATED: [401, 'يجب تسجيل الدخول.'],
  INVALID_CREDENTIALS: [401, 'اسم المستخدم أو كلمة المرور غير صحيحة.'],
  TOKEN_EXPIRED: [401, 'انتهت صلاحية الجلسة.'],
  INVALID_REFRESH: [401, 'انتهت الجلسة، يرجى تسجيل الدخول مجددًا.'],
  FORBIDDEN: [403, 'ليس لديك صلاحية لهذا الإجراء.'],
  NOT_FOUND: [404, 'العنصر غير موجود.'],
  UNSUPPORTED_MEDIA_TYPE: [415, 'يجب إرسال البيانات بصيغة JSON.'],
  RATE_LIMITED: [429, 'محاولات كثيرة، حاول لاحقًا.'],
  INTERNAL_ERROR: [500, 'حدث خطأ في الخادم.'],
};

export class AppError extends Error {
  constructor(code, fields) {
    super(CODES[code]?.[1] ?? CODES.INTERNAL_ERROR[1]);
    this.name = 'AppError';
    this.code = CODES[code] ? code : 'INTERNAL_ERROR';
    this.status = CODES[this.code][0];
    this.fields = fields;
  }
}

// Kept temporarily so existing modules can migrate without changing their API behavior.
export const ApiError = AppError;

export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const fields = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join('.') || '_'] ??= 'قيمة غير صالحة';
  }
  throw new AppError('VALIDATION_ERROR', fields);
}
