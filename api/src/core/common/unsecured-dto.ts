/**
 * In production systems with field-level security, repositories return
 * `UnsecuredDto<T>` — the DTO shape with `Secured<*>` wrappers stripped,
 * before the service layer applies the per-field visibility check that
 * wraps each field into `{ value, canRead, canEdit }`.
 *
 * Secured fields are out of scope for this take-home, so this alias is a
 * no-op pass-through. We keep it to preserve the layering signal: repos
 * return UnsecuredDto<T>, services may transform, resolvers receive the
 * final T. If you ever add field-level security, this is where the type
 * boundary lives.
 */
export type UnsecuredDto<T> = T;
