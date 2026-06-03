import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
import {
  HOOK_TARGET_METADATA,
  type Constructor,
  type HookHandler,
} from './on-hook.decorator';

interface Registration {
  priority: number;
  handler: HookHandler<unknown>;
}

/**
 * Internal event bus for in-process domain events.
 *
 * Key semantics:
 *   - Handlers are **sequential and awaited**.
 *   - Lower priority = runs first (default 0).
 *   - Handlers run in the **same DB transaction** as the firing mutation
 *     (because `DrizzleService.tx` is bound via AsyncLocalStorage, which
 *     traverses awaits). If any handler throws, the entire mutation rolls
 *     back.
 *   - Handlers may mutate the event object; subsequent handlers see the
 *     update.
 */
@Injectable()
export class Hooks implements OnApplicationBootstrap {
  private readonly logger = new Logger(Hooks.name);
  private readonly registrations = new Map<Constructor, Registration[]>();

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly reflector: Reflector,
  ) {}

  onApplicationBootstrap(): void {
    const providers = this.discovery.getProviders();
    for (const wrapper of providers) {
      const instance = wrapper.instance as HookHandler<unknown> | undefined;
      if (!instance || typeof instance !== 'object') continue;
      if (!wrapper.metatype) continue;

      const meta = this.reflector.get<
        { event: Constructor; priority: number } | undefined
      >(HOOK_TARGET_METADATA, wrapper.metatype);
      if (!meta) continue;
      if (typeof instance.handle !== 'function') {
        this.logger.warn(
          `${wrapper.metatype.name} is @OnHook-decorated but missing handle(event)`,
        );
        continue;
      }

      const list = this.registrations.get(meta.event) ?? [];
      list.push({ priority: meta.priority, handler: instance });
      list.sort((a, b) => a.priority - b.priority);
      this.registrations.set(meta.event, list);
      this.logger.log(
        `Registered ${wrapper.metatype.name} for ${meta.event.name}`,
      );
    }
  }

  /** Fire `event`. Awaits every handler in priority order. */
  async run<E extends object>(event: E): Promise<void> {
    const ctor = event.constructor as Constructor;
    const list = this.registrations.get(ctor);
    if (!list || list.length === 0) return;
    for (const { handler } of list) {
      await handler.handle(event);
    }
  }
}
