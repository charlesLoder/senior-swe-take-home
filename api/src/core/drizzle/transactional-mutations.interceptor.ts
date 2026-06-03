import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable, from, firstValueFrom } from 'rxjs';
import { DrizzleService } from './drizzle.service';

/**
 * Wraps every GraphQL **mutation** in a single Drizzle transaction.
 *
 * Inside the tx, `DrizzleService.tx` returns the transactional client via
 * AsyncLocalStorage, so all repositories, hook handlers, and side-effects
 * fired during the mutation share one tx. Any throw rolls everything back.
 *
 * Queries and subscriptions are passed through untouched.
 */
@Injectable()
export class DrizzleTransactionalMutationsInterceptor
  implements NestInterceptor
{
  constructor(private readonly db: DrizzleService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const gql = GqlExecutionContext.create(ctx);
    if (gql.getInfo()?.operation?.operation !== 'mutation') {
      return next.handle();
    }
    return from(this.db.inTx(() => firstValueFrom(next.handle())));
  }
}
