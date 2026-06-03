import { Injectable } from '@nestjs/common';
import { SurveyRepository } from './survey.repository';
import type { Survey, CreateSurveyInput } from './dto';
import type { ID } from '../../core/common/id';

/**
 * Services orchestrate. They:
 *   - call repositories,
 *   - apply business rules,
 *   - fire hooks (see Submission for an example of where the candidate adds this),
 *   - in production systems with field-level security, also wrap the repo's
 *     UnsecuredDto<T> into the per-field { value, canRead, canEdit } shape.
 *     Secured fields are out of scope here, so the service passes
 *     UnsecuredDto<Survey> straight through.
 */
@Injectable()
export class SurveyService {
  constructor(private readonly repo: SurveyRepository) {}

  async create(input: CreateSurveyInput): Promise<Survey> {
    return await this.repo.create(input);
  }

  async readOne(id: ID): Promise<Survey> {
    return await this.repo.readOne(id);
  }

  async list(): Promise<Survey[]> {
    return await this.repo.list();
  }
}
