import { AppError } from "../errors/appError.js";

export const validate = (schema) => (req, res, next) => {
  const hasBodySchema = schema?.shape && Object.hasOwn(schema.shape, "body");
  if (hasBodySchema && !req.is("application/json"))
    return next(new AppError("UNSUPPORTED_MEDIA_TYPE"));
  const result = schema.safeParse({
    body: req.body ?? {},
    query: req.query ?? {},
    params: req.params ?? {},
  });
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues)
      fields[issue.path.slice(1).join(".") || "_"] ??= "قيمة غير صالحة";
    return next(new AppError("VALIDATION_ERROR", fields));
  }
  req.valid = { ...(req.valid ?? {}), ...result.data };
  return next();
};
