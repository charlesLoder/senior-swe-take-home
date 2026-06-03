import { Injectable, NotFoundException } from '@nestjs/common';
import { eq, desc } from 'drizzle-orm';
import { DrizzleService } from '../../core/drizzle/drizzle.service';
import { surveys } from '../../core/drizzle/schema';
import type { UnsecuredDto } from '../../core/common/unsecured-dto';
import { generateId, type ID } from '../../core/common/id';
import type { Survey } from './dto';
import type { CreateSurveyInput } from './dto';

/**
 * Repositories own persistence. They are intentionally pure:
 *   - no auth / business-rule decisions (those belong in services),
 *   - no field-level security (that's the service's job when secured
 *     fields are in play; omitted here since they're out of scope),
 *   - no hook firing (services own that),
 *   - return `UnsecuredDto<T>`.
 *
 * Always go through `this.db.tx` — that's the transaction-aware client.
 */
@Injectable()
export class SurveyRepository {
  constructor(private readonly db: DrizzleService) {}

  async create(input: CreateSurveyInput): Promise<UnsecuredDto<Survey>> {
    const [row] = await this.db.tx
      .insert(surveys)
      .values({ id: generateId(), ...input })
      .returning();
    return row;
  }

  async readOne(id: ID): Promise<UnsecuredDto<Survey>> {
    const [row] = await this.db.tx
      .select()
      .from(surveys)
      .where(eq(surveys.id, id))
      .limit(1);
    if (!row) throw new NotFoundException(`Survey ${id} not found`);
    return row;
  }

  async list(): Promise<Array<UnsecuredDto<Survey>>> {
    return await this.db.tx
      .select()
      .from(surveys)
      .orderBy(desc(surveys.createdAt));
  }
}
