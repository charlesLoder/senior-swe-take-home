import { Injectable, SetMetadata } from '@nestjs/common';

export const HOOK_TARGET_METADATA = 'hooks:target';

export type Constructor<T = unknown> = new (...args: unknown[]) => T;

export interface HookHandler<E> {
  handle(event: E): void | Promise<void>;
}

/**
 * Marks a class as a handler for the given hook event class.
 *
 * Usage:
 *   @OnHook(LoanCreatedHook)
 *   export class WriteLoanAuditRow implements HookHandler<LoanCreatedHook> {
 *     constructor(private readonly db: DrizzleService) {}
 *     async handle(event: LoanCreatedHook) { ... }
 *   }
 *
 * Lower priority = runs first. Handlers are sequential and awaited.
 */
export const OnHook = <E>(
  event: Constructor<E>,
  priority = 0,
): ClassDecorator => {
  return (target) => {
    Injectable()(target);
    SetMetadata(HOOK_TARGET_METADATA, { event, priority })(target);
  };
};
